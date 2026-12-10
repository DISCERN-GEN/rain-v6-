# R∞N · RAIN V6
Commercial platform under development for DISCERN-GEN. Independent Git history. Product concept by Phil Bölke, ThatGuy Productions and ARCOVEL Technologies International.

RAIN accompanies the artist from a recorded performance to a traceable release. The artist can ask for punch or intimacy, compare what changed, keep a human vocal over a reconstructed arrangement, and decide when to deliver the result. Mastering decisions should preserve groove, transients and the emotional arc. The artist controls disclosure and transfer of recordings.

## Run the first implementation

Serve the studio with `python3 -m http.server 8000 --directory studio` and open localhost:8000. Use HTTPS when testing on a phone. Select a mono or stereo recording, audition the original and run RainDSP locally for a stereo listening copy. This initial listening copy uses PCM16. The commercial archive, codec and spatial deliverables are tracked separately.

Run `node tests/render.cjs` to check the actual WebAssembly binary against its pinned digest and render a stereo fixture twice. The native engine sources are under rain-dsp. The browser adapter passes stereo frame count, interleaved doubles and sample rate to the engine. The worker verifies the binary before loading it.

The browser UI is a development listening room. The test covers the bundled engine under Node. Device, fidelity, full mastering and delivery qualification are pending. See [product scope](docs/product.md).
