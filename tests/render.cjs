const assert = require('node:assert/strict')
const fs = require('node:fs')
const {createHash} = require('node:crypto')
const RainDSP = require('../studio/engine/rain_dsp.js')
const render = require('../studio/render.js')
const expectedHash = '6a127a2770aa1330871f4f47835b4c364051ef9b2135d0e048a55badd5b6d32e'
const rate = 48000
function fixture(frames, signal) {
  return Float64Array.from({length: frames * 2}, (_, i) => signal(Math.floor(i / 2), i % 2))
}
function measure(pcm) {
  let peak = 0, sum = 0
  for (const sample of pcm) {
    peak = Math.max(peak, Math.abs(sample))
    sum += sample * sample
  }
  return {peak, rms: Math.sqrt(sum / pcm.length)}
}
async function main() {
  console.log('Node:', process.version, process.platform, process.arch)
  const bytes = fs.readFileSync(require.resolve('../studio/engine/rain_dsp.wasm'))
  const hash = createHash('sha256').update(bytes).digest('hex')
  console.log('WASM bytes:', bytes.length, 'SHA-256:', hash)
  assert.equal(hash, expectedHash, 'RAIN-E304: engine digest mismatch')
  console.log('Instantiating RainDSP...')
  const engine = await RainDSP({wasmBinary: bytes})
  for (const name of ['_malloc','_free','_rain_process','_rain_result_output_len','_rain_result_output_ptr','_rain_free_result']) {
    assert.equal(typeof engine[name], 'function', name)
  }
  assert.ok(engine.HEAPF64 instanceof Float64Array)
  console.log('RainDSP ABI available')
  assert.throws(() => render(engine, new Float64Array(0)), /stereo/)
  assert.throws(() => render(engine, new Float64Array(3)), /stereo/)
  assert.throws(() => render(engine, Float64Array.of(NaN, 0)), /Invalid PCM/)
  assert.throws(() => render(engine, Float64Array.of(0, Infinity)), /Invalid PCM/)
  const fixtures = [
    ['dual-mono', fixture(rate, n => 0.1 * Math.sin(n * 0.1)), true],
    ['asymmetric stereo', fixture(rate, (n,c) => 0.08 * Math.sin(2*Math.PI*(c ? 997 : 440)*n/rate)), true],
    ['silence', fixture(rate, () => 0), false],
    ['transients', fixture(rate, (n,c) => n % 4800 === 0 ? (c ? -0.4 : 0.5) : 0), true],
  ]
  for (const [name, signal, audible] of fixtures) {
    console.log('Rendering:', name)
    const original = signal.slice()
    const a = render(engine, signal)
    assert.equal(a.length, signal.length)
    assert.ok(a.every(Number.isFinite))
    assert.deepEqual(signal, original, 'Input PCM changed')
    const stats = measure(a)
    console.log(name, stats)
    if (audible) assert.ok(stats.peak > 0.001, name + ': unexpected silence')
    else assert.ok(stats.peak <= 1e-9, name + ': unexpected generated signal')
    assert.ok(stats.peak <= 1, name + ': output sample clipping')
    assert.deepEqual(a, render(engine, signal), name + ': non-repeatable render')
  }
  console.log('Engine smoke checks passed. Not a fidelity or true-peak qualification.')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
