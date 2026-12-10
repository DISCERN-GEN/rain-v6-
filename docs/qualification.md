# Commercial release qualification ledger — 2026-12-10

Status: DEVELOPMENT. No release qualification or commercial launch is implied by a README, imported source, or a successful smoke test.

## Source baseline

- Infrastructure: [pinned source snapshot](https://github.com/ThatGuy-Productions/RAIN-V6-AI-AUDIO-TRANSFORMATION-MASTERING-AND-DISTRIBUTION-INFRUSTRUCTURE/tree/086199fb3cbb1fbd7913a1b7f68a72529eb01b7a). Read RAIN_MASTER_DOSSIER.md, RAIN-BLUEPRINT.md, BLUEPRINT-INDEX.md, CLAUDE.md, docs/ARCHITECTURE-PIPELINE.md and docs/OSMEF-v1.0.md.
- Web beta: [release-candidate README](https://github.com/ThatGuy-Productions/RAINV6.COM/blob/release-candidate/README.md). The README lists audit documents that were not retrievable at their stated paths on this ref. Recover actual branch/file inventory before drawing implementation conclusions.
- New repo baseline: 0339a9005b143848d5f5cd577ff9d2cfd9404e12.
- This is a source-document crosswalk, not an exhaustive line-by-line audit of both legacy histories. Keep both unchanged.

## Immutable product commitments

Artist sovereignty, groove and emotional arc, artist intent and restraint, local-first mastering, explicit transfer consent, authoritative RainDSP double-precision render separate from Web Audio preview, per-user storage and row-level security, provenance before commercial release, no fake provider results. Free listening must not write audio to server storage or persist a session. Do not infer or advertise scientific emotional measurement, rights clearance or AI origin from a heuristic alone.

## Recovered build map

| Blueprint part | New repo evidence | Next qualification gate |
|---|---|---|
| 1 Foundation | Minimal static studio and CI | Reproducible builds, deployment configuration, database migration tests, secrets inventory |
| 2 DSP | Native source, WASM artifact, adapter, smoke fixture | Native reference vectors, ABI, true peak/LUFS, crossover, K-weighting, RIAA, M/S, reproducibility |
| 3 Backend | Not present in initial new repo | Auth, entitlements, RLS, tenant isolation, explicitly authorized object storage |
| 4 RainNet | Product scope only | Recover canonical parameters and model metadata, prove normalization, validate model before enabling inference |
| 5 Studio | Local mono/stereo audition | Responsive accessible studio, mobile browser tests, preview/render distinction, A/B controls and session lifecycle |
| 6 Mastering pipeline | Basic DSP audition only | Full stage trace, restraint/QC, repeatability, reference matching, safe fallback, stems/repair and spatial qualification |
| 7 AIE | Product scope only | 64-dimensional artist profile, opt-in learning, cold start, five-session update test |
| 8 Verification/provenance | Engine hash only | Input/output hashes, signing, verification, C2PA interoperability, watermark/fingerprint and independent rights-service checks |
| 9 Distribution | Product scope only | DDEX schema, OSMEF, ISRC/UPC, metadata and provider sandbox receipt/retry reconciliation |
| 10 Score/Suno | Product scope only | Transparent RAIN Score components, vocal identity protection, stem import, AI disclosure |
| 11 Desktop/DAW | Product scope only | Tauri offline workflow, RAIN Connect, JUCE/OSC interoperability, CLAP/ARA2 status |
| 12 Launch | Not qualified | Browser/device E2E, accessibility, security, backups, incident response, monitoring and cost limits |

Additional beta inventory: 17 genre profiles including Amapiano/Gqom/Gospel, SA metadata and rights society fields, ZAR and PayFast/Ozow/Stripe paths, eight repair modules, spatial ADM/BWF, album/EP packaging, admin, feedback and analytics. Treat as claimed scope until individual implementations and provider authorizations are verified.

## Engine checkpoint

- Independently decoded the committed WASM artifact: 75,440 bytes; SHA-256 6a127a2770aa1330871f4f47835b4c364051ef9b2135d0e048a55badd5b6d32e matches pin.
- Initial CI run 48461787802 failed twice; job logs returned BlobNotFound and step summaries were empty. Root cause unknown. Do not claim the new branch fixes that failure before a green run.
- Branch adds finite PCM checks, bounds/alignment checks, sample clipping guard, diagnostic fixtures and a retained CI transcript. Sample peak is not oversampled true peak. Browser sample-rate check fails closed rather than processing unexpected PCM as 48 kHz.
- Adapter default render passes a null JSON parameter pointer. Explicit parameter control requires validated canonical schema and ABI tests. Native parser currently initializes the EQ frequency array to defaults then calls a helper that overwrites absent entries with zero; review and fix with a test before exposing explicit parameters. Rebuild and pin a new artifact only after verification.
- Native build uses fast-math and relaxed SIMD flags; assess compatibility with determinism and non-finite handling across target browsers. Do not claim bit parity across hardware until measured.
- PCM16 audition is not the paid archive/export path. Independently qualify dither, 24-bit WAV, MP3, DDP, ADM/BWF and loudness/true-peak measurements.
- Synthetic fixtures are software tests, not representative musical listening or EBU reference evidence.

## Open decisions and discrepancies

1. Normalization gate: CLAUDE.md records prior sign-off, BLUEPRINT-INDEX requires false until approval. New product must keep learned inference disabled until exact model/data/version evidence and approval are confirmed.
2. Pricing: legacy infrastructure USD tiers and beta ZAR tiers disagree; no billing activation without an approved commercial entitlement matrix.
3. Separation: original BS-RoFormer plan, later model/rights decisions and spectral fallback differ. Verify actual checkpoint, license, performance and consent before selection.
4. Error registry and LLM configuration conflict across documents. Reconcile versioned contracts; do not silently reuse ambiguous codes or send recordings to advisory services.
5. No raw audio transfers except explicit scoped consent; cloud-heavy jobs need a separate, accurately disclosed opt-in and verified eligibility. Preserve local/offline alternatives.
6. Public repository is intended for agent access; proprietary source attribution remains, no credentials, recordings, private checkpoints or signing keys should be committed.

## Gate before merging

- [ ] Obtain actual CI result and diagnostics for branch head.
- [ ] Run native reference tests and confirm build provenance.
- [ ] Verify real browser/mobile audition with supported formats, interruption, memory pressure, and privacy/network inspection.
- [ ] Record reproducible outputs and musical listening evidence before marking DSP qualified.
- [ ] Complete legacy branch/commit inventory, then map each feature to code and tests.
