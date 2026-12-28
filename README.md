# AnansiComposer

**Composer thinks, The Booth sings.**

A standalone song tool and full member of the Anansi Creation Studio
federation — not an AnansiForge expansion. Forge designs characters,
Gallery depicts them, Workbench proves their voice, Writer develops them
in prose, Composer gives them songs.

Fill in the form manually (with buttons to insert structure tags for
verse, chorus, bridge, and friends), or get the LLM to help draft lyrics
and determine the specific music style. Output is the lyrics, the song
profile, and the prompt package to send the music model — formatted for
ACE-Step 1.5 (MIT-licensed), the primary target engine.

Manual-first, AI optional. The Song Brief is the canonical object;
export/import of briefs is a first-class workflow (write on the desktop,
render later in The Booth).

## Status

Spec draft, Dec 27, 2026 — brainstorm/spec, not locked.
See [docs/SPEC.md](docs/SPEC.md) for the full basic specification,
including slices 0–6 with acceptance tests.

**Slice 1 built locally (Dec 27, 2026):** single-file `index.html` manual
editor — Song Profile form, lyrics editor with structure/vocal tag-insert
buttons and per-line syllable counter, style caption/tags with stated
precedence, negative-style folding, pronunciation dictionary, dedicated
render parameters (BPM/key/time/duration/language/instrumental), live
ACE-Step prompt-package preview with copy blocks + package JSON, Songbook
list, autosave (localStorage + IndexedDB mirror), brief import/export JSON,
typed-DELETE confirmation, density toggle, durable status log. Manual-only:
no LLM or Booth required. Tests: `node tests/slice1-editor.test.js`
(bakeoff brief fixtures in `tests/fixtures/`).
