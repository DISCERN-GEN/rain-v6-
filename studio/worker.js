importScripts('engine/rain_dsp.js', 'render.js')
const digest = '6a127a2770aa1330871f4f47835b4c364051ef9b2135d0e048a55badd5b6d32e'
async function loadEngine() {
  const response = await fetch('engine/rain_dsp.wasm')
  if (!response.ok) throw new Error('Engine unavailable.')
  const bytes = await response.arrayBuffer()
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  if (Array.from(hash, n => n.toString(16).padStart(2, '0')).join('') !== digest) {
    throw new Error('RAIN-E304. Engine integrity check failed.')
  }
  return RainDSP({ wasmBinary: bytes })
}
let engine
onmessage = async ({data}) => {
  try {
    engine ??= await loadEngine()
    const output = renderStereo(engine, data)
    postMessage({output}, [output.buffer])
  } catch (error) {
    postMessage({error: error.message})
  }
}
