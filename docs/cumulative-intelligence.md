# RAIN cumulative intelligence and technological sovereignty

Product directive clarified by Phil Bölke, 2026-12-10: RAIN evolves with every session and across the participating artist ecosystem. External technologies are accelerators toward independently controlled RAIN capabilities, not permanent architectural dependencies. The canonical session is the unit of experience, evidence and feedback. This is a design requirement, not a claim that training or independence already exists.

## Three learning scopes
1. Session: infer contextual musical features, intent, constraints, uncertainty, candidate actions and perceptual outcomes. Recompute on revision changes. Learn from explicit corrections, approved A/B comparisons and the decision not to intervene.
2. Artist: with permission, update a private, versioned artist identity profile from repeated sessions (original AIE 64-dimensional profile as baseline, not a limit). Keep preferences reversible, context-sensitive and separate from authentication or voice-cloning identity. Never transfer private artist preferences into another artist's profile.
3. Collective: improve RAIN-owned feature models, decision policies and specialist models from separately authorized contributions. Aggregate learning signals only under a documented threat model and data-use basis. No automatic collection of recordings, stems, prompts, names or identifying embeddings. Derived features and gradients can leak information; assess privacy before exporting them. Local-only/free sessions remain local unless the artist explicitly opts into a separate contribution path consistent with entitlement and privacy requirements.

## Canonical learning record (proposed contract)
Version the schema and capture task family, musical context/feature schema, intent constraints, candidate action and version, chosen action, explicit acceptance/rejection/override, perceptual comparison, technical metrics, uncertainty and consent scope. Separate observed measurements from inferred emotion and user preference. Link feedback to the exact revision locally; strip or protect identifiers before an authorized contribution. A successful job, a download or silence is not automatically positive feedback. Store only the minimum necessary data with retention, revocation, deletion and access controls. Disclose limits of removing influence from previously trained models and design retraining/unlearning procedures where feasible.

## Learning loop
Session evidence -> local artist adaptation (if authorized) -> separately opted-in contribution -> validation, privacy review, deduplication and poisoning checks -> offline training / evaluation -> versioned candidate -> held-out technical and musical comparison -> controlled rollout with rollback -> subsequent sessions. Never mutate a model midway through a canonical render or silently deploy an unqualified model. Pin model, feature, parameter schema and engine versions to each artifact. Separate training, validation and artist-disjoint evaluation sets. Preserve deterministic render requirements. Track genre coverage, preference diversity, low-confidence outcomes and potential homogenization.

## Capability independence roadmap
- Bootstrap: best-fit authorized third-party adapters and independently maintained DSP; record costs, latency, quality, licensing and operational constraints. Keep replaceable interfaces, local alternatives and explicit upload consent.
- Compound: RAIN-owned context representation, intent and restraint policy, AIE and consent-aware learning pipeline; use feedback to improve decisions, not simply copy third-party outputs.
- Specialize: train or acquire rights to deploy independently controlled models for analysis, separation, restoration, vocal and instrumental reconstruction, spatial processing and other priority tasks. Use only datasets and teacher outputs permitted for the intended training use; provider access is not training permission. Evaluate native candidates against current alternatives on blind listening, preservation, reliability, cost and device requirements.
- Replace: qualify each native capability against a documented acceptance gate and fallback strategy, progressively removing mandatory vendor AI/API reliance. Demonstrate that core creative processing works when external model endpoints are unavailable.
- Sovereignty: control core models, inference runtime, orchestration, audio processing and release operations. Absolute independence from all technology is not literal: hardware, browsers, operating systems, codecs, standards and receiving stores are external; distribution still requires authorized endpoints or agreements. Target independence from indispensable proprietary AI/processing providers and avoid single-vendor lock-in.

## Release controls
No collective training or external contribution enabled by default. Establish rights, consent, deletion procedures, model registry, dataset provenance, abuse resistance, audit logs, access boundaries and reproducible evaluation before enabling. Separate individual personalization from collective contribution choices. A decline must not silently enable uploads or cross-artist access. Protect musical diversity; never optimize merely for popularity, loudness, average taste or agreement with a provider. RAIN's aim is to support artistic intention, not standardize art.

## Initial engineering sequence
1. Version the session decision/evidence schema and record local feedback.
2. Add consent-scoped private artist learning and reversible local profile updates.
3. Establish the model and adapter registry, dataset rights ledger and evaluation fixtures.
4. Qualify contribution and offline training pipeline before enabling collective learning.
5. Build native capability candidates, compare them and retire external dependencies individually.

Status: strategic architecture only. No cross-user training, vendor replacement, data transfer or model deployment has been implemented by this document.
