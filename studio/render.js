/** Input is interleaved stereo at 48 kHz. RainDSP returns interleaved doubles. */
function renderStereo(engine, samples) {
  if (!(samples instanceof Float64Array) || !samples.length || samples.length % 2) {
    throw new Error('Expected stereo sample pairs.')
  }
  const input = engine._malloc(samples.byteLength)
  if (!input) throw new Error('Insufficient render memory.')
  let result = 0
  try {
    engine.HEAPF64.set(samples, input / 8)
    result = engine._rain_process(input, samples.length / 2, 0, 48000)
    if (!result || engine._rain_result_output_len(result) !== samples.byteLength) {
      throw new Error('Unexpected RainDSP output length.')
    }
    const offset = engine._rain_result_output_ptr(result) / 8
    return engine.HEAPF64.slice(offset, offset + samples.length)
  } finally {
    if (result) engine._rain_free_result(result)
    engine._free(input)
  }
}
if (typeof module !== 'undefined') module.exports = renderStereo
