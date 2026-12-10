# R∞N · RAIN V6
**The Intelligent Audio Operating System — everything after creation, including distribution.**

Commercial platform under development for DISCERN-GEN. Independent Git history. Product concept by Phil Bölke, ThatGuy Productions and ARCOVEL Technologies International.

RAIN is a unified post-creation infrastructure. One canonical song session connects original assets, musical intent, emotional and groove intelligence, production, mastering, verification, release and actual distribution. Artist sovereignty and local-first processing are non-negotiable. See [product scope](docs/product.md) and [qualification ledger](docs/qualification.md).

## Run the development studio

Serve with `python3 -m http.server 8000 --directory studio` and open http://localhost:8000. Use HTTPS on phones (secure-context cryptography required). Import a mono or stereo recording, capture artist direction, save release metadata and request a local default-parameter RainDSP audition. The source hash, revision, output hash and measured sample statistics are linked in the in-memory session. Changing direction supersedes the previous audition. Development limits are 64 MiB per file and 180 seconds decoded duration; refresh or replacement discards the session.

Artist direction is recorded, not yet interpreted by a qualified model. The PCM16 audition is not a production master, export or delivery artifact. Sample peak is not true peak; RMS is not LUFS. Unavailable production and distribution capabilities are explicitly labeled. No audio upload, paid export, backend persistence, distribution or billing is enabled in this studio.

## Tests

- `node --test tests/session.test.mjs`: session state and hash tests (Node 22).
- `node tests/render.cjs`: actual pinned WASM hash and repeat-render smoke regression (Node 22).

Native sources are under rain-dsp. The browser worker verifies the original binary digest before rendering. Full engine, device, fidelity and delivery qualification remains outstanding; CI has previously failed without accessible logs.

## Reference basis

The original infrastructure and beta repositories remain untouched. The supplied beta landing page HTML/CSS archive and PDF inform the light, acid-green RAIN identity, navigation and feature inventory; their advertised claims are not implementation evidence. No testimonial or live metric has been copied into the studio. The new design is a session-first evolution, not a replica.
