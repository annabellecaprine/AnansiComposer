# AnansiComposer — Basic Specification

**Status:** Spec draft, 2026-12-27. **Brainstorm/spec — not locked.**
Nothing here is a ruling until Bradley says "lock it," "decided," or
"ruling:", or confirms it when asked. This document exists so the build,
when it happens, is deliberate rather than a speed run.

**Inputs:** Dec 13, 2026 brainstorm capture
(`anansi-composer-design-capture.md`), the bakeoff kit
(`anansi-composer-bakeoff/`), Dec 27, 2026 direction (manual form or LLM
assist; outputs are lyrics, song profile, and prompt package; produce the
format ideal for the MIT model), and the Anansi Creation Studio federation
spec (`anansi-creation-studio-spec.md`).

**Primary target engine:** ACE-Step 1.5 (MIT-licensed weights and code;
commercial use of generated music permitted). The brief format is designed
to compile cleanly into ACE-Step's ideal input, while remaining
engine-agnostic enough to compile for other engines later (§10).

---

## 1. Vision

**Composer thinks, The Booth sings.**

AnansiComposer is a standalone song tool and a full member of the Anansi
Creation Studio federation — not an AnansiForge expansion. Forge designs
characters, Gallery depicts them, Workbench proves their voice, Writer
develops them in prose, **Composer gives them songs.**

Primary use: songs for bots/characters. Secondary uses (poems, stories,
games, freeform) follow the same pipeline. Primary goal is non-commercial
hobby use; commercial usability (e.g. game music) is a plus, never a gate.
ACE-Step's MIT license makes that plus real by default, and per-take
provenance (§9) keeps hobby and commercially-usable output distinguishable
if a non-commercial engine is ever used.

### Product thesis

> Composer's job is to find everything the music model would otherwise
> have to guess, and make the author decide it explicitly before spending
> a generation.

Commercial generators present a prompt box and profit from rerolls through
their inferences. Composer spends a cheap LLM call up front — or the
author's own explicit choices in the manual form — so the slow generation
has as little left to guess as possible. This is Delphi's philosophy
applied to song briefs: flags are prompts to check, not verdicts; the human
decides; deliberate choices are never silently "fixed."

### The two halves

- **The Composer** — the writing room. A manual form first, with optional
  LLM assist (§7). Feels like a songwriting session: lyric sheet, style
  profile, margin-note audit.
- **The Booth** — the listening room. No chat, no creativity. It runs
  iterations of a finished brief and lets Bradley listen and compare takes
  (§9). Basic in v1; depth later.

Between them sits the **Song Brief** (§4): the canonical, human-editable,
versioned object everything produces and everything consumes. Manual entry
and LLM assist are not two pipelines — they are two ways of filling in the
same brief. Everything downstream is identical.

### Federation fit

- Composer is the **single writer** of the song domain: Lyrics, Song
  Briefs, and eventually audio files are its asset class, separated like
  Gallery's image classes. No other app writes song data; cross-domain
  influence arrives as suggestions, Composer (and Bradley) decide.
- Shared artifacts carry the work, not the workshop: a shared song package
  contains lyrics/brief/audio as Bradley chooses to include — never API
  keys, local paths, audit internals, or session scratch by default.
- **Manual-first, AI optional.** Every field can be filled by hand. The
  tool is fully useful with no LLM configured and no Booth reachable
  (Composer-only mode, §11).
- **Side A / key privacy pattern:** when an LLM assists, it receives only
  what the task needs (Side A) plus keys/placeholders; anything sensitive
  or local (real file paths, URLs, keys, unrelated library data) is
  plugged in locally afterward (Side B) and never leaves the machine.
- **Gold Key candidate:** a song phase certification — brief audited,
  keeper take chosen, pronunciation verified — is a candidate Gold Key
  phase in the Studio pipeline (Develop phase). Edit after certifying →
  "modified since certified" flag; Freshness Timer optional, off by
  default, flag-or-revoke as configured. Human certifies; tools advise.
- **Test-first slices** (§13): each slice ships with acceptance tests and
  is independently valuable; Bradley's browser click-through is UI
  verification, as with Gallery.

### Ease-of-implementation gate

The Studio lesson stands: the first milestone must produce a real song
end-to-end with the thinnest possible slice before any grand system is
built on top. The bakeoff (§13, Slice 0) precedes even that, because the
concept depends on local generation quality clearing Bradley's bar. If the
thin slice is painful, stop and reassess rather than building
infrastructure around pain.

---

## 2. Dictionary

Defined once, used consistently in UI, schema, and docs (Studio dictionary
discipline). Guide philosophy: clean documentation, manual-first,
AI-optional.

| Term | Meaning |
|---|---|
| **Song Brief** | The canonical object: everything needed to render or re-render a song — profile, lyrics, style, parameters, audit decisions, provenance. Analogous to Forge's character card. |
| **Song Profile** | The brief's descriptive half: title, subject, purpose, singer POV, emotional arc, must-include / must-avoid. What the song is *about and for*. |
| **Display Lyrics** | The author's original lyrics, canon, never overwritten. May contain emojis, handles, editorial labels, elongated words. |
| **Sung Lyrics** | The compiled render version: standardized section tags, pronunciation respellings applied, repeats explicit. Disposable and regenerable; diff shown before use. |
| **Style Caption** | Free-text description of the music (genre, instruments, mood, vocal type, energy) — ACE-Step's primary style input. |
| **Style Tags** | Comma-separated tag form of the same intent (genre / mood / instrument / vocal / timbre). Caption and tags are two projections of one style intent; filled caption wins (§5). |
| **Recipe** | A named, tested style bundle (caption/tags, instrumentation, vocal direction, BPM range, negative style) — e.g. "Early YouTube Jingle," "Viking Chant." |
| **Negative Style** | What the song must not become ("not EDM club," "not metal"). Stored explicitly; compiled per engine. |
| **Pronunciation Dictionary** | Per-brief (and reusable per-character) respellings: `@ElfGirlEllori` → "at Elf Girl Elori," Hrafnsvík → "Hravnsveek." |
| **Inference Audit** | Preflight check of what the renderer would have to guess; flags with citations, human decides (§8). |
| **Prompt Package** | The compiled output for a specific engine: caption/tags + sung lyrics + dedicated parameters, ready to paste or send (§5). One of the three headline outputs. |
| **The Booth** | The generation half: engine adapters, queue, take auditioning. |
| **Take** | One generated rendition of a brief version by one engine/seed. Records brief version, engine, model, exact payload, seed. |
| **Keeper** | The take Bradley promotes as *the* song. Only keepers earn top-level library placement and lossless formats. |
| **Songbook** | The library view of briefs/songs (name tentative). |
| **Gold Key (song)** | Human certification that a brief/keeper is trusted as-is; bypasses warning gates where applicable. |

---

## 3. Workflows

### Version B — manual brief (author-led; build first)

1. Bradley fills the form himself: profile, lyrics (with tag-insert
   buttons, §6), style, parameters.
2. Optional deterministic checks and, if configured, LLM assists that
   never touch locked text.
3. Outputs: lyrics, song profile, ACE-Step prompt package — copy, export,
   or send to The Booth.

### Version A — card/source to song (Composer-led; build second)

1. Upload a character card (PNG with embedded JSON, card JSON) or other
   text (poem, story excerpt, scene notes).
2. The Composer extracts song-relevant essence only — personality, voice,
   motifs, relationships, catchphrases — not a dump of the whole card.
3. Concept discussion: 2–3 directions proposed (jingle vs. ballad vs.
   anthem), Bradley picks, they iterate.
4. Lyrics drafted with a singability pass; style determined from the
   subject; extraction into a Song Brief via templates.
5. The brief lands in the same editor Version B uses, fully editable
   before rendering.

**Build order B first, A second.** B proves the format, the editor, and
the render loop; building A first makes every bad song ambiguous — bad
brief, bad lyrics, or bad music model?

### Composer-only mode (first-class)

Somebody who cannot run The Booth — no GPU, no local model, no cloud key —
can still compose a complete brief and pass it to somebody who can render
it. Bradley's own expected workflow is the same shape across his own
machines: writing on the desktop, brief files sent to the Booth machine
for a dedicated recording session, possibly days apart and several briefs
at a time. Consequences are specified in §11 (export/import, batch inbox,
self-contained briefs, results exportable back). **Composer must never
require a working Booth connection to be useful.**

---

## 4. Song Brief schema

Canonical JSON, schema-versioned, human-editable. The bakeoff briefs
(`ellori.songbrief.json`, `storm-daughter.songbrief.json`, schema
`anansi-composer/song-brief` `0.1-draft`) are the seed fixtures; this spec
formalizes and extends them. Field groups:

### 4.1 Identity & versioning

- `schema`: `"anansi-composer/song-brief"`, `schemaVersion` (semver-ish;
  backwards compatibility guarded, break only for a damn good reason —
  Studio versioning rule).
- `briefId` (stable), `briefVersion` (increments on content edit),
  `createdAt`, `modifiedAt`, `contentHash`.
- Certification state: `goldKey` (certified-by/at, certified content hash;
  mismatch → modified-since-certified flag).

### 4.2 Song Profile

- `title`
- `subject`: `{ type: character | poem | scene | ensemble | freeform,
  name, ref? }` — `ref` is a Studio identity reference when the subject is
  a known character (canonical identity + variant, per federation rules);
  free text otherwise. Composer references; Forge owns the character.
- `purpose` (channel-intro jingle, character theme, ballad, chant,
  soundtrack…)
- `singerPov` (character first-person / narrator about them / chorus or
  chant about them / duet / call-and-response)
- `emotionalArc`
- `mustInclude[]`, `mustAvoid[]` (facts, names, motifs; forbidden content
  or directions)

### 4.3 Lyrics

- `lyricsDisplay` — author's original, canon, never overwritten by tools.
- `lyricsSung` — compiled render version (§5.2). Editable; regeneration
  shows a diff and requires confirmation.
- `lyricsLock`: `open | assisted | locked` — locked text is never touched
  by LLM assist; assisted allows proposals only.
- `pronunciations`: map of written form → sung respelling. Reusable
  per-character dictionaries can seed this.
- `structure`: ordered section list derived from sung-lyric tags
  (intro/verse/pre-chorus/chorus/bridge/outro/instrumental…), with repeat
  intent. Derived, but stored so audit and duration estimation don't
  re-parse prose.

### 4.4 Style

- `style.recipe` (named recipe reference, optional)
- `style.caption` — free-text style description (primary ACE-Step input)
- `style.tags` — comma-separated tags (genre, mood, instruments, vocal,
  timbre)
- `style.negative` — negative style, explicit
- `vocalDirection` (who sings, tone, energy, accent, solo/group/
  call-and-response) — also reflected into caption/tags at compile time
- `instrumentation[]`

Caption and tags are kept in sync by the editor where practical, but
either may be hand-authored; compile rule in §5.1.

### 4.5 Render parameters (dedicated fields)

These are **fields, not caption prose** — ACE-Step reads BPM, key, and
time signature from dedicated inputs; writing them only into the caption
is not enough.

- `bpm` (number or null = engine decides, flagged by audit)
- `keyScale` (e.g. `"C major"`, or `auto`)
- `timeSignature` (e.g. 4, 3, 6)
- `durationSeconds` (target; ACE-Step range 5–600)
- `language` (vocal language code; must match lyrics language)
- `instrumental` (bool; true → lyrics compiled to tags only)
- `preferredEngine` (adapter id or null), `takesWanted`, render notes /
  pass-fail criteria for whoever renders it (Composer-only handoff, §11)

### 4.6 Audit & provenance

- `auditDecisions[]` — each flag: id, field/line citation, decision
  (accepted / edited / dismissed-intentional), resulting value, timestamp.
  Decisions persist; the same flag is never asked twice for the same
  content hash.
- `provenance`: source (card/file/manual/session), template versions,
  author, license note. Travels with exports so credit and terms are
  never separated from the brief.
- Session scratch (rejected hooks, discussion) is **not** part of the
  brief and never exports by default.

### 4.7 What never enters a brief

API keys, local file paths, take audio, other apps' private data. A brief
is safe to share as-is.

---

## 5. ACE-Step output contract (prompt package)

The headline output alongside lyrics and profile: a compiled package in
the format ACE-Step 1.5 works best with. Compilation is deterministic
(no LLM required) and previewable before copy/send.

### 5.1 Style input

- **Caption primary:** descriptive sentence(s) — genre, lead instruments,
  vocal type and energy, mood. Written like a brief for a session player.
  Sparse captions give the model more freedom; detailed captions
  constrain it — the editor shows character count and the audit notes
  extremes, but length is the author's choice.
- **Tags fallback:** if caption is empty, compile from `style.tags`
  (genre / instrument / mood / vocal / timbre). If both are filled,
  caption wins and tags are ignored by the engine — the package preview
  says so explicitly rather than letting tags silently do nothing.
- **Negative style** is folded into caption/tags as explicit exclusions
  ("not metal, no electric guitars, not orchestral trailer") — ACE-Step
  has no separate negative field in the basic contract; the compiler must
  never drop `style.negative` silently.
- Vocal gender/type is stated in the caption **and** reinforced with
  vocal tags in the lyrics (§5.2); the combination is what holds.

### 5.2 Lyrics input

Sung lyrics with structure tags, one section per tag:

```
[Intro]
[Verse 1]
...
[Pre-Chorus]
...
[Chorus]
...
[Bridge]
...
[Outro]
```

- **Structure tags:** `[Intro] [Verse] [Pre-Chorus] [Chorus] [Bridge]
  [Outro] [Instrumental] [Guitar Solo] [Build] [Drop] [Breakdown]
  [Break]`. Numbered verses (`[Verse 1]`) and qualified choruses
  (`[Chorus - anthemic]`) allowed; keep tags short — long stacked tags and
  stray words outside brackets may be sung.
- **Vocal tags** prefix sections or lines: `[female vocal] [male vocal]
  [raspy vocal] [whispered] [falsetto] [powerful belting] [harmonies]
  [ad-lib]`.
- **Energy:** UPPERCASE lines = high intensity; parentheses =
  background vocals.
- **Meter:** 6–10 syllables per line within sections for natural rhythm;
  consistent meter across parallel sections. The editor counts syllables
  (§6); the audit flags wild variance (§8).
- **Pronunciation:** respellings from the dictionary are applied in sung
  lyrics only; display lyrics keep the true spelling.
- **Instrumental:** lyrics compile to tags only (`[Instrumental]`, or a
  layout like `[Intro] [Verse] [Break] [Outro]`) or empty — plain words
  in the lyrics field may be sung, so the compiler strips them and says
  it did.
- Empty sections (`[Intro]` with no lines) are intentional structure
  (drum/drone entrance, closing space). The compiler preserves them; if
  the engine fills them with invented vocals, that's a scored take
  failure, not a prompt error.

### 5.3 Dedicated parameters

Emitted as fields alongside caption/lyrics, never buried in prose:
`bpm`, `keyScale`, `timeSignature`, `durationSeconds`, `language`,
`instrumental`, plus `seed` at render time. Package preview lists each
parameter and its source (brief field vs. engine default) so nothing is
guessed invisibly.

### 5.4 Package forms

1. **Copy blocks** — caption, lyrics, and parameter list as separate
   copyable blocks (paste into ComfyUI nodes, ACE-Step UI, or anywhere).
2. **Package JSON** — machine-readable compile result for adapters and
   handoff.
3. **Direct send** — to a configured Booth adapter (§9), when available.

All three are the same compile; the preview is the contract.

### 5.5 Lossy-compile rule

If a target engine can't express something in the brief (duration cap,
no negative style, lyric limit), compilation flags the loss explicitly.
Nothing is silently dropped — for ACE-Step or any later adapter.

---

## 6. Manual editor

The form is the product. LLM assist is garnish; this section must stand
alone.

- **Profile panel:** title, subject, purpose, singer POV (select +
  freeform), emotional arc, must-include / must-avoid lists.
- **Lyrics editor:** display-lyrics pane and sung-lyrics pane, diff view
  between them. **Tag-insert buttons** at cursor: Intro, Verse,
  Pre-Chorus, Chorus, Bridge, Outro, Instrumental, Solo, Build, Drop,
  Break — plus vocal-tag inserts. Keyboard shortcuts for the common tags.
- **Syllable counter** per line (6–10 guidance band shown, never enforced),
  section outline derived live from tags, line/section counts, estimated
  duration from lyric length vs. target.
- **Style panel:** recipe picker, caption editor, tags editor (chip-style
  entry, comma-joined), negative style, vocal direction, instrumentation.
  Caption-vs-tags precedence shown in place (§5.1).
- **Parameters panel:** BPM, key/scale, time signature, duration,
  language, instrumental toggle — dedicated fields with sensible ranges
  and "engine decides" as an explicit choice, not a blank.
- **Pronunciation panel:** dictionary rows (written → sung), apply-to-sung
  preview.
- **Package preview:** live compile (§5) with copy buttons; updates as
  fields change; lossy-compile flags inline.
- **Density & accessibility:** icon + text labels, never color alone
  (Bradley is partially colorblind); hover text on controls; density
  toggle remembered per surface (Studio Shared conventions).
- **Autosave** of brief drafts; content edits bump `briefVersion` and
  set modified-since-certified where applicable. Sweeping/destructive
  actions (delete brief, purge takes) use typed confirmation.
- **No silent failure:** every save, compile, export, and assist action
  leaves a durable status record, not a vanishing toast.

---

## 7. LLM assist modes

Optional, manual-first, all-or-nothing accept per proposal. Model access
follows the Forge multi-model standard: a registry of configured models
(usually Chutes; Ollama local or other OpenAI-compatible endpoints),
active model selectable, keys stored locally only, never in briefs or
exports. Unconfigured = assist buttons explain themselves and the manual
path is unaffected.

### Modes

1. **Concept proposals** (Version A): from subject/source essence, 2–3
   song directions with rationale; Bradley picks or redirects.
2. **Lyrics drafting:** from profile + concept; structure-tagged,
   singability-aware (syllables, rhyme, hook repetition, name placement).
   Lands as a proposal diff against current lyrics, never an overwrite.
3. **Lyrics polish:** tighten meter/rhyme/hook on selected sections.
   Locked lyrics (`lyricsLock: locked`) are refused in code, not by
   prompt politeness.
4. **Style determination:** from subject, purpose, and any reference
   description → caption + tags + negative style + vocal direction +
   suggested BPM/key/duration, each field proposed separately so Bradley
   can accept the caption and reject the BPM.
5. **Style translation:** prose style description ↔ tags; recipe
   enrichment (sparse flags → full recipe, the Ellori literal-vs-recipe
   distinction).
6. **Brief extraction:** session/source material → structured brief fields
   via templates; custom templates added as needs are identified (a
   "Viking chant audit" wants different checks than a "YouTube jingle
   audit"). Template principle: full checklist as reminder; author edits
   out what they don't need; don't pre-trim.
7. **Pronunciation proposals:** detect names/handles/invented words,
   propose respellings; accepted entries persist to the dictionary.
8. **Inference audit** (§8).

### Assist discipline

- **Side A / key:** the model receives only the material the mode needs
  (e.g. profile + selected lyric sections for polish; subject essence, not
  the whole card, for concepts). No file paths, URLs, keys, or unrelated
  library data ever enter a prompt. Placeholders are plugged back locally.
- **Proposals, not edits:** every assist returns a before/after diff;
  accept is all-or-nothing per field/section; stale proposals (field
  edited since) are refused; reject leaves text exact.
- **Positive specification:** assist prompts specify what to do, carrying
  constraints implicitly (Bradley's Dec 23 prompt principle), rather than
  prohibition lists.
- **Cheap-but-smart tier:** this is GLM-shaped work — reading a card,
  spotting what a downstream model will mangle, citing the line. An
  over-flagging assistant is Qwen-as-Delphi-judge all over again;
  calibration fixtures (§8) guard this.
- **Durable status:** busy / proposal ready / unchanged / validation /
  provider error with detail / timeout / malformed proposal — field
  unchanged on every failure.

---

## 8. Inference audit

Preflight before a brief is rendered or handed off: what will the music
model have to guess?

### Deterministic validation (no AI)

- Nonstandard or editorial section tags; empty sections (flagged as
  *intentional?*, not as errors); missing chorus where purpose implies
  one.
- Emojis, handles, CamelCase, elongated words in sung lyrics.
- Lyric length vs. target duration; syllable variance within sections;
  lines outside the 6–10 band.
- Missing/explicit-default parameters (BPM, key, vocal direction,
  language vs. lyrics language mismatch).
- Caption/tags both filled (precedence notice); negative style present
  but caption empty; provider limits for the chosen engine.

### Inference risks (LLM, when configured)

- **Pronunciation** — names, handles, invented words, foreign lines.
- **POV and singer** — who sings, to whom, solo vs. group vs.
  call-and-response; duet parts unassigned.
- **Genre drift** — "Viking chant" without negative style wanders toward
  metal/orchestral; "synth-pop Christmas" toward EDM or traditional
  carol.
- **Unspecified vocal** — "female" alone leaves age, tone, energy, accent
  to chance.
- **Structure intent** — optional bridge? looping outro? instrumental
  intro?
- **Coverage** — must-include facts missing from lyrics; lyrics
  contradicting the subject/source.

### Flag discipline (Delphi rules)

- Each flag cites the exact line/field, states what the renderer will
  probably infer, and proposes an explicit value.
- Bradley accepts, edits, or dismisses as intentional. Decisions save
  into the brief (§4.6); never asked twice for unchanged content.
- Only material flags surface, grouped, with recipe defaults. One click
  accepts low-risk normalizations; the audit only *asks* about genuine
  creative ambiguities. It must not become an interrogation — the full
  checklist exists underneath; only what's missing or risky in this brief
  is shown.
- **Calibration fixtures:** Ellori's raw lyrics are the known-good-ish
  fixture — audit should flag the handle, editorial tags, and unlabelled
  outro without flagging intentional choices. A deliberately flawed brief
  is the known-bad counterpart (Delphi's Malcolm/Kaelith pattern).
  Rerun both on prompt/model changes.
- Audit is advisory end-to-end: Bradley can render with open flags.
  "That's nice, audit. I'm rendering it anyway" is a supported outcome;
  Gold Key certification (§1) is his call, not the audit's.

### Post-generation loop (later)

Booth returns takes; transcription (e.g. Whisper) compares against the
**sung** lyrics — never display lyrics, or every correct take flags for
"changing" the handle — checking lyric adherence, name pronunciation,
missing sections. Composer proposes brief revisions rather than blind
rerolls. It cannot hear whether a chorus is a brainworm; that judgment
stays Bradley's.

---

## 9. The Booth — takes and library (basic now, depth later)

### Basic (v1)

- **One adapter first:** ACE-Step 1.5 local (REST API on localhost, or
  ComfyUI route per bakeoff outcome). Adapter declares capabilities: max
  duration, lyric limits, caption/tags support, seed support, batch size,
  instrumental mode, cost per take (zero local; metered if cloud).
- **Queue:** render N takes from a brief version, one variable changed at
  a time (seed default); never silently edit the brief to make a take
  work.
- **Take records:** brief id + version + content hash, engine, model,
  adapter version, exact payload sent, seed, parameters, timestamp,
  license terms of the engine. "What made this song, and could I make it
  again?" stays answerable even if the engine disappears.
- **Audition:** player with take list, star/reject, notes per take,
  promote keeper. Keyboard basics (space, arrows, rating keys).
- **Batch inbox:** import several briefs into a session queue (§11);
  render in order; results (takes + ratings + notes) exportable back to
  the writing machine.

### Later (explicitly not v1)

Waveform section markers, loop-the-chorus, blind A/B, reference-audio /
cover / repaint modes, stem separation, additional engines (YuE2,
MiniMax, cloud BYO-key), custom-endpoint adapter builder, transcription
diff (§8), singer-identity consistency experiments. Each is its own
slice with its own acceptance tests, gated on the core loop proving
itself.

### Generic hooks

Both sides independently swappable, Forge registry pattern: Composer LLM
registry (§7) and Booth engine registry. The brief stays rich and
canonical; each adapter compiles it into that engine's dialect (§5.5).
If Chutes or anyone ships an amazing song model in six months, switching
is a dropdown, not a rewrite.

---

## 10. Storage

Audio breaks the suite's browser-storage model: a 4-minute MP3 ≈ 5.8 MB,
WAV ≈ 42 MB; twenty takes ≈ 115 MB–800+ MB; fifty songs is gigabytes.
Split by weight:

- **IndexedDB (light):** briefs, recipes, pronunciation dictionaries,
  sessions, take metadata, ratings, notes, waveform peaks. All text;
  exports like the rest of the suite. Composer's own database; no
  collision with Forge/Gallery/Writer stores on the shared origin.
- **Dedicated folder on disk (heavy):** audio files + JSON sidecars
  (provenance). Via Chrome's File System Access API — user picks the
  folder, handles persist, permission re-confirmed on reuse. Backup =
  copy the folder. Songs are just files, playable anywhere. Fallback
  where pickers are unavailable: download-on-keep. Bradley is on Chrome;
  folder route is primary.
- **Folder layout:** sorted by title by default, stable-ID guardrail —
  `storm-daughter-of-hrafnsvik-a3f9/` containing `brief.json`,
  `lyrics.md`, `takes/`, keeper promoted to top level with a clean name.
  Retitling or duplicate titles don't break metadata↔file links.
- **Take lifecycle:** auditioning takes compressed only (MP3/Opus, never
  WAV); rejected takes to trash with retention window, then auto-purge
  (typed confirmation for manual purge); only keepers earn FLAC/WAV if
  the engine offers it; unrated takes from old sessions flagged for
  cleanup; storage meter always visible. Rejecting nineteen takes must
  be free — in money and in disk — or the local-generation advantage
  dies.
- **Catalogue discipline** (Studio rules): single writer (Composer),
  atomic writes, revision counter, rollback copy, advisory lock,
  typed confirmation for sweeping writes.
- **Optional sidecar (later, only if needed):** a small local helper to
  serve the page from localhost, proxy the engine, and manage the
  library folder — built only if browser CORS/mixed-content/file
  permissions make the pure static route painful. Test the simple route
  first.

---

## 11. Export / import

A workflow requirement, not a nice-to-have (Bradley, Dec 13).

- **Export brief:** single self-contained file, canonical JSON
  (`<slug>.songbrief.json`), optional human-readable Markdown rendering
  alongside (profile + display lyrics + style summary).
- **Import brief:** file picker, drag-and-drop, or paste; lands in the
  editor ready to render, edit, or re-audit. Batch import into the Booth
  session queue.
- **Self-contained:** schema version, id/version/hash, profile, display +
  sung lyrics, pronunciations, structure, style (caption/tags/negative/
  recipe), vocal direction, instrumentation, dedicated parameters,
  preferred engine, takes wanted, pass/fail notes, audit decisions,
  provenance. Nothing from the writing session needs to be remembered at
  render time.
- **Never exports:** API keys, local paths, session scratch. Take audio
  does not travel inside a brief; a separate song package (brief + keeper
  audio + sidecars, zipped) may come later.
- **Import safety:** schema validation, older versions migrated forward,
  never silently overwrite — importing an existing brief id creates a new
  version or a copy, Bradley's choice. Malformed input fails loudly with
  the field cited, brief unchanged.
- **Round-trip test mandatory:** export → import → export produces an
  equivalent brief. (The AnansiWriter codex lesson: an exporter whose
  output the importer cannot read is a trap, discovered late.) Bakeoff
  briefs are the first fixtures.
- **Results export:** takes metadata, ratings, notes, and keeper choice
  export back so a Booth session's outcomes return to the writing
  machine; brief versioning makes "which draft did this take come from?"
  unambiguous.

---

## 12. Non-goals

- Not a DAW: no timeline editing, no stem mixing in v1. Generate,
  audition, keep, export.
- Not a Forge expansion; no vault schema changes. Character reference is
  by identity link/suggestion, never by writing Forge data.
- No self-judging auto-loop: Composer proposes and flags, Bradley
  decides (Workbench stance).
- No subscription dependency as the primary path.
- Commercial licensing clearance is not a victory condition; provenance
  per take handles the hobby/commercial boundary.
- No account, sync service, or shared storage assumed — files move
  however Bradley moves files.

---

## 13. Slices and acceptance tests

Test-first: each slice is independently valuable, ships with tests, and
waits for Bradley's click-through/push approval before main (Gallery
pattern). Solo mode is the isolation test: Composer works with no
siblings present; federation hooks degrade gracefully.

### Slice 0 — Bakeoff (no Composer code)

Downloads and listening only, per `anansi-composer-bakeoff/README.md`:
Ellori (literal vs. recipe) and Viking chant briefs into ACE-Step 1.5
(and YuE2 for comparison), four takes per cell, scored blind where
possible.

*Acceptance:* pass/fail gates judged by Bradley — Ellori username
intelligible on first listen in first chorus; Viking stays chant, does
not drift metal/orchestral. Ease of implementation scored as an axis.
Outcome decides the primary Booth adapter and how much style translation
Composer must do. **No build decision is taken before this.**

### Slice 1 — Brief schema + manual editor + package compile (Version B core)

Schema (§4), editor (§6), deterministic ACE-Step compile with preview and
copy blocks (§5), IndexedDB persistence, autosave/versioning.

*Acceptance tests:*
- Bakeoff briefs load, edit, save, reload identically.
- Compile of Ellori recipe brief produces caption, tagged sung lyrics, and
  dedicated parameters matching the bakeoff files' intent; caption/tags
  precedence and negative-style folding verified.
- Tag-insert buttons insert at cursor; syllable counter matches fixture
  lines; instrumental compile strips sung words and reports it.
- Locked lyrics cannot be modified by any automated path.
- Manual-only: full flow with no LLM and no Booth configured.

### Slice 2 — Export/import + round-trip

Brief export (JSON + Markdown), import (picker/drag/paste), batch import,
schema migration stub, conflict choice (new version vs. copy).

*Acceptance tests:*
- Export → import → export equivalence on both bakeoff briefs and a
  maximal synthetic brief (every field populated).
- Malformed/old-version imports fail or migrate as specified, never
  silently overwrite; no keys/paths in any export (seeded-secret test).

### Slice 3 — Deterministic audit

§8 deterministic validation, flag UI with citations, accept/edit/dismiss,
decisions persisted in brief.

*Acceptance tests:*
- Ellori raw fixture produces the expected flag set (handle, editorial
  tags, unlabelled outro, sparse style) and not flags on intentional
  choices.
- Dismissed flags do not reappear for unchanged content; editing the
  cited line re-arms the relevant flag.

### Slice 4 — Booth basic (one ACE-Step adapter)

Adapter, queue, take records with full provenance, folder storage,
audition/star/reject/keeper, storage meter, trash lifecycle.

*Acceptance tests:*
- Thin slice end-to-end: manual brief → N takes → keeper file in library
  folder with sidecar; take payload recorded exactly.
- Reject/purge frees disk; keeper promotion survives retitle; permission
  loss degrades to download-on-keep with durable status, no silent loss.
- **Ease-of-implementation gate judged here:** if this slice is painful,
  stop and reassess before Slice 5.

### Slice 5 — LLM assist (Composer modes)

Model registry (Chutes/Ollama), concept/lyrics/style/extraction/
pronunciation modes (§7), proposal diffs, Side A discipline.

*Acceptance tests:*
- Mock-provider tests only; no live calls in suite.
- Seeded secrets (paths, URLs, keys, unrelated names) never appear in
  outbound prompts; locked lyrics refused; stale proposals refused;
  reject leaves text exact; every failure leaves field unchanged with
  durable status.

### Slice 6 — Inference audit (LLM) + recipes

§8 inference risks, calibration fixtures, recipe library (create from
brief, apply to brief), custom audit templates.

*Acceptance tests:*
- Calibration pair rerun: Ellori fixture flags material risks only;
  flawed fixture flags its planted risks; over-flagging is a test
  failure, not a tuning note.
- Recipe apply is a proposal diff per field, never a silent overwrite.

### Later slices (unscheduled, each gated)

Version A card/source import depth, additional Booth engines,
custom-endpoint adapter, transcription diff, waveform/A-B auditioning,
reference-audio/cover/repaint, song package zip, sidecar, Gold Key song
certification wiring into the Studio dashboard, Transport identity
suggestions (character → song stub, song → bio exhibit).

---

## 14. Open questions

1. **Bakeoff outcome** — ACE-Step tier (2B turbo vs. XL) on the Titan,
   ComfyUI vs. ACE-Step REST API route, and whether quality clears the
   Mureka bar. Decides Slice 4's adapter shape. Recheck engine landscape
   and licenses before deciding; Dec 13 snapshot will age.
2. **Caption vs. tags primacy in practice** — spec says caption primary,
   tags fallback; bakeoff literal-vs-recipe runs are the evidence. How
   much style translation must Composer do for reliable genre obedience?
3. **Singer identity consistency** across songs for the same character —
   no model guarantees it; reference-audio/cover modes are a test, not a
   promise. Does a character get a "voice recipe" and how is drift
   flagged?
4. **Browser-to-localhost friction** — CORS/mixed-content for ACE-Step's
   API and Chrome file-permission persistence in daily use; sidecar
   necessity (§10) is empirical.
5. **Schema final shape** — field-level details in §4 vs. bakeoff
   `0.1-draft` fixtures; per-direction compat behavior when Composer and
   a brief file disagree on schema version.
6. **Audit calibration boundary** — material vs. nagging; which flags are
   one-click normalizations vs. genuine creative questions; false-positive
   tolerance on intentional choices.
7. **Gold Key song phase** — what exactly certifies (brief? keeper?
   pronunciation verified by transcript?), and dashboard presentation.
   Candidate only; not designed yet.
8. **Scope weight** — character-first with other uses incidental (current
   lean) vs. equal weight for poems/stories/games; ensemble/duet songs
   from multiple cards.
9. **Names** — "AnansiComposer," halves "The Composer" / "The Booth,"
   library "Songbook": working names, not locked.
10. **Sequencing** — against Gallery Prompt Builder completion, ComfyUI
    pipeline sprint (songs + art model), and federation phases. Bradley's
    time is the scarcest resource; bakeoff first because it is cheap
    information.

---

*Brainstorm/spec draft. Nothing in this document is locked until Bradley
locks it.*

## Future feature (parked 2026-12-29, not priority)

**Manual Composer tab** — sheet-music writer that maps notation to lyrics,
for musicians like Bradley's dad who write by hand/staff rather than brief.
Saved for thought later; no design locked. Likely: staff entry, lyric
underlay per note/syllable, export MusicXML/MIDI, optional bridge to Song
Brief (melody as reference for ACE) without requiring it.
