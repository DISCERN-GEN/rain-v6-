# Suno v6 integration candidate — 2026-12-10

## Verified public capability
Suno's [stem technology announcement](https://suno.com/blog/stem-separation-updates) describes regenerating isolated musical parts rather than recovering exact original source signals. Its [stem guide](https://help.suno.com/en/articles/13925185) lists Auto Split (up to 12 stems; Pro/Premier, 50 credits), Split from Mix (10 credits per stem; Pro/Premier), and Advanced Split (nearly 100 instrument choices; Premier, 10 credits per stem). These are provider claims and plan details, not independent quality evidence.

The [official MCP capability guide](https://help.suno.com/en/articles/14551361) lists splitting stems, MIDI conversion, song analysis, editing and library operations. [Official MCP setup](https://suno.com/mcp) uses https://api.suno.com/mcp and account authorization; features and credits depend on plan. The [developer portal](https://platform.suno.com) is distinct from MCP. [October 30 reporting](https://www.musicbusinessworldwide.com/sunos-new-mcp-tool-lets-users-make-songs-inside-chatgpt-claude-and-gemini-as-its-developer-api-gets-a-sign-in-portal-but-remains-in-beta/) describes a limited partner beta. Public self-serve commercial stem API access, exact MCP tool schemas, availability of each stem mode via MCP, integration authorization and pricing for RAIN are unverified.

## Proposed canonical session extension
Keep imported originals immutable. Offer two distinct capabilities: source separation (estimate original components) and generative reconstruction (create new matching components). Use the artist's intent and preservation constraints to recommend a method; never substitute generated vocals or instrumentation silently. Preserve exact supplied stems when available. A regenerated stem can be cleaner but need not be the original performance, phase-aligned, or additive with other stems.

A provider adapter must discover actual capabilities and authorization, obtain explicit scoped consent before uploading or spending credits, show costs and expected transformation, track job IDs and outcomes, and import results as derived assets within the existing RAIN session. Record input/output hashes, provider/model version if available, stem role, transformation type, AI disclosure, timing and approval. Do not expose account tokens or use unofficial cookie-based wrappers. No automatic transfer on the free local path. No invented API endpoints or provider responses.

## Qualification before enablement
- Obtain Suno-approved commercial integration access and applicable data/rights terms.
- Inspect authenticated MCP tool schemas and approved API docs; prove each requested operation in a sandbox.
- Compare original stems, conventional separation and regeneration on authorized human/AI recordings. Test bleed, timing, transient identity, harmony, timbre, vocal identity, additive reconstruction, drift and blind listening at matched levels.
- Test consent refusal, credit limits, timeout, retry/idempotency, partial results and account isolation.
- Keep original-vocal preservation and local/offline alternatives. Route approved reconstructed stems through RAIN's own downstream production, mastering, provenance and distribution workflow.

Status: research and architectural candidate only; no provider connected or implemented.
