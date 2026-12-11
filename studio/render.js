/** Canonical audition adapter: interleaved stereo doubles at 48 kHz. */
function renderStereo(engine, samples) {
  if (!(samples instanceof Float64Array) || !samples.length || samples.length % 2) {
    throw new Error('Expected stereo sample pairs.')
  }
  if (samples.byteLength > 0x7fffffff || !samples.every(Number.isFinite)) {
    throw new Error('Invalid PCM input.')
  }
  const input = engine._malloc(samples.byteLength)
  if (!input) throw new Error('Insufficient render memory.')
  // An invalid allocator pointer cannot safely be passed back to free.
  if (!Number.isSafeInteger(input) || input % 8 || input < 0 || input + samples.byteLength > engine.HEAPF64.byteLength) {
    throw new Error('Invalid RainDSP input allocation.')
  }
  let result = 0
  try {
    engine.HEAPF64.set(samples, input / 8)
    result = engine._rain_process(input, samples.length / 2, 0, 48000)
    if (!Number.isSafeInteger(result) || result <= 0) {
      result = 0
      throw new Error('Invalid RainDSP result handle.')
    }
    if (engine._rain_result_output_len(result) !== samples.byteLength) {
      throw new Error('Unexpected RainDSP output length.')
    }
    const ptr = engine._rain_result_output_ptr(result)
    // WASM may grow memory during rendering; use the current heap, not a cached view.
    if (!Number.isSafeInteger(ptr) || !ptr || ptr % 8 || ptr < 0 || ptr + samples.byteLength > engine.HEAPF64.byteLength) {
      throw new Error('Invalid RainDSP output allocation.')
    }
    const output = engine.HEAPF64.slice(ptr / 8, ptr / 8 + samples.length)
    if (!output.every(Number.isFinite)) throw new Error('RAIN-E301: Non-finite render output.')
    if (output.some(value => Math.abs(value) > 1)) {
      throw new Error('RAIN-E302: Render sample peak exceeds full scale.')
    }
    return output
  } finally {
    try {
      if (result) engine._rain_free_result(result)
    } finally {
      engine._free(input)
    }
  }
}
if (typeof module !== 'undefined') module.exports = renderStereo
