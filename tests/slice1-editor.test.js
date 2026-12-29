"use strict";
/* AnansiComposer slice 1 tests (Bradley Dec 27, 2026).
   Brief schema + manual editor core + ACE-Step compile.
   Run: node tests/slice1-editor.test.js */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
const sandbox = { console, setTimeout, clearTimeout, URL, Blob,
  document: { getElementById: () => null, addEventListener() {} },
  navigator: {}, localStorage: { getItem: () => null, setItem() {} } };
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(script, sandbox);
const AC = sandbox.AnansiComposer;
assert(AC, "AnansiComposer handle exposed");
const plain = x => JSON.parse(JSON.stringify(x));
const fixture = name => JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8"));

let passed = 0;
function test(name, fn) { fn(); passed++; console.log("ok - " + name); }

test("bakeoff briefs load, normalize, round-trip identically", () => {
  for (const name of ["ellori.songbrief.json", "storm-daughter.songbrief.json"]) {
    const b1 = AC.normalizeBrief(fixture(name));
    assert.strictEqual(b1.schema, "anansi-composer/song-brief");
    assert(b1.title.length > 0);
    assert(b1.lyricsSung.includes("[Chorus]"), name + " keeps tagged sung lyrics");
    assert(b1.structure.includes("Chorus"), name + " structure derived");
    const b2 = AC.normalizeBrief(plain(b1));
    assert.deepStrictEqual(plain(b2), plain(b1), name + " save/reload identical");
  }
});

test("Ellori compile: tags fallback, negative intent preserved, dedicated params", () => {
  const b = AC.normalizeBrief(fixture("ellori.songbrief.json"));
  const pkg = AC.compilePackage(b);
  assert.strictEqual(pkg.styleSource, "tags"); /* no caption in bakeoff brief */
  assert(pkg.styleInput.includes("Christmas synth-pop"));
  assert(pkg.styleInput.includes("not EDM club"), "negative intent from aceTags preserved");
  assert(pkg.lyrics.includes("at Elf Girl Elori"), "pronunciation respelling in sung lyrics");
  assert.strictEqual(pkg.parameters.bpm.value, 124);
  assert.strictEqual(pkg.parameters.bpm.source, "brief");
  assert.strictEqual(pkg.parameters.durationSeconds.value, 180);
  assert.strictEqual(pkg.parameters.language.value, "en");
  assert(AC.parameterLines(pkg).includes("bpm: 124"));
});

test("caption wins over tags and says so; negative folded, never dropped", () => {
  const b = AC.normalizeBrief({ title: "T", style: { caption: "Warm folk ballad, fingerpicked guitar",
    tags: "metal, shred", negative: "no drums" }, vocalDirection: "soft female vocal",
    lyricsDisplay: "[Verse]\nSoftly now the river bends" });
  const pkg = AC.compilePackage(b);
  assert.strictEqual(pkg.styleSource, "caption");
  assert(pkg.styleInput.startsWith("Warm folk ballad"));
  assert(!pkg.styleInput.includes("shred"), "tags do not leak into caption compile");
  assert(pkg.styleInput.includes("Avoid: no drums"), "negative folded in");
  assert(pkg.styleInput.includes("soft female vocal"), "vocal direction reflected");
  assert(pkg.warnings.some(w => w.includes("caption wins")), "precedence stated, not silent");
});

test("tag-insert inserts at cursor on its own line", () => {
  const r1 = AC.insertTag("line one\nline two", 8, "Chorus");
  assert.strictEqual(r1.text, "line one\n[Chorus]\n\nline two");
  const r2 = AC.insertTag("", 0, "Intro");
  assert.strictEqual(r2.text, "[Intro]\n");
  assert.strictEqual(r2.cursor, r2.text.length);
});

test("syllable counter matches fixture lines", () => {
  assert.strictEqual(AC.countSyllables("Twinkle lights and peppermint breeze"), 8);
  assert.strictEqual(AC.countSyllables("Hey, it's at Elf Girl Elori"), 8);
  assert.strictEqual(AC.countSyllables("Bright like a star in your inventory"), 10);
  assert.strictEqual(AC.countSyllables("[Chorus]"), 0);
  assert.strictEqual(AC.countSyllables(""), 0);
});

test("instrumental compile strips sung words and reports it", () => {
  const b = AC.normalizeBrief({ title: "I", instrumental: true,
    style: { caption: "Solo piano" },
    lyricsDisplay: "[Intro]\nWords that must not be sung\n[Verse]\nMore words here\n[Outro]" });
  const pkg = AC.compilePackage(b);
  assert.strictEqual(pkg.lyrics, "[Intro]\n[Verse]\n[Outro]");
  assert(pkg.warnings.some(w => w.includes("stripped 2")), "strip reported");
  const bare = AC.compilePackage(AC.normalizeBrief({ title: "I2", instrumental: true, style: { caption: "Piano" } }));
  assert.strictEqual(bare.lyrics, "[Instrumental]");
});

test("locked lyrics refused by every automated path", () => {
  const b = AC.normalizeBrief({ title: "L", lyricsLock: "locked",
    lyricsDisplay: "[Verse]\n@ElfGirlEllori sings", lyricsSung: "original sung",
    pronunciations: { "@ElfGirlEllori": "at Elf Girl Elori" } });
  const r = AC.regenerateSung(b);
  assert.strictEqual(r.ok, false);
  assert.strictEqual(b.lyricsSung, "original sung", "locked sung text untouched");
  assert.strictEqual(AC.automatedLyricsEdit(b, "hacked").ok, false);
  b.lyricsLock = "assisted";
  assert.strictEqual(AC.regenerateSung(b).ok, true);
  assert(b.lyricsSung.includes("at Elf Girl Elori"), "pronunciation applied on regen");
  assert(b.lyricsDisplay.includes("@ElfGirlEllori"), "display canon untouched");
});

test("version bumps only on content change; Gold Key staleness flags", () => {
  const b = AC.newBrief("Versioned");
  const v = b.briefVersion;
  AC.touchBrief(b);
  assert.strictEqual(b.briefVersion, v, "no change, no bump");
  b.title = "Versioned II";
  AC.touchBrief(b);
  assert.strictEqual(b.briefVersion, v + 1);
  b.goldKey = { certifiedBy: "Bradley", contentHash: b.contentHash };
  assert.strictEqual(AC.modifiedSinceCertified(b), false);
  b.purpose = "changed after certifying";
  assert.strictEqual(AC.modifiedSinceCertified(b), true);
});

test("duration outside ACE-Step range is a flagged loss, clamped", () => {
  const pkg = AC.compilePackage(AC.normalizeBrief({ title: "D", durationSeconds: 900,
    style: { caption: "Drone" }, lyricsDisplay: "[Intro]" }));
  assert.strictEqual(pkg.parameters.durationSeconds.value, 600);
  assert(pkg.losses.some(l => l.includes("outside ACE-Step range")));
});

test("manual-only: full compile with no LLM, no Booth, empty brief warns", () => {
  const pkg = AC.compilePackage(AC.newBrief("Empty"));
  assert.strictEqual(pkg.engine, "ace-step-1.5");
  assert(pkg.warnings.length >= 2, "missing style/lyrics/BPM flagged, not silent");
  assert.strictEqual(pkg.parameters.bpm.source, "engine decides");
});

console.log("\n" + passed + " tests passed");

test("ACE tool selection exact entry, precedence, seed, endpoint local-only in package", () => {
  const b = AC.normalizeBrief({title:"T", toolSelection:{entryId:"ace-step-1.5-comfyui",modelTier:"turbo",seed:42,endpoint:"http://127.0.0.1:8188"}});
  const pkg = AC.compilePackage(b);
  assert.strictEqual(pkg.toolSelection.entryId,"ace-step-1.5-comfyui");
  assert.strictEqual(pkg.toolSelection.source,"brief pin");
  assert.strictEqual(pkg.parameters.seed.value,42);
  assert(!JSON.stringify(pkg).includes("127.0.0.1"),"endpoint not in package");
  assert.strictEqual(AC.resolveToolSelection(b,{jobEntryId:"ace-step-1.5-manual-package"}).source,"job");
  assert(AC.resolveToolSelection({toolSelection:{entryId:"nope"}}).error.includes("no substitution"));
});
console.log("tool selection ok");
