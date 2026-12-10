const source = document.querySelector('#source')
const original = document.querySelector('#original')
const master = document.querySelector('#master')
const render = document.querySelector('#render')
const status = document.querySelector('#status')
function clear(player) {
  player.pause()
  URL.revokeObjectURL(player.src)
  player.removeAttribute('src')
  player.load()
}
source.onchange = () => {
  clear(original)
  clear(master)
  master.hidden = true
  const file = source.files[0]
  if (file) original.src = URL.createObjectURL(file)
  render.disabled = !file
  status.textContent = 'Your recording stays on this device.'
}
function audition(samples) {
  const buffer = new ArrayBuffer(44 + samples.length * 2)
  const view = new DataView(buffer)
  const tag = (offset, text) => [...text].forEach((ch, i) => view.setUint8(offset + i, ch.charCodeAt(0)))
  tag(0, 'RIFF')
  view.setUint32(4, buffer.byteLength - 8, true)
  tag(8, 'WAVE')
  tag(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 2, true)
  view.setUint32(24, 48000, true)
  view.setUint32(28, 192000, true)
  view.setUint16(32, 4, true)
  view.setUint16(34, 16, true)
  tag(36, 'data')
  view.setUint32(40, buffer.byteLength - 44, true)
  samples.forEach((sample, i) => {
    const value = Math.min(1, Math.max(-1, sample))
    view.setInt16(44 + 2 * i, Math.round(value * (value < 0 ? 32768 : 32767)), true)
  })
  return new Blob([buffer], {type:'audio/wav'})
}
render.onclick = async () => {
  if (!source.files[0]) return
  source.disabled = render.disabled = true
  clear(master)
  master.hidden = true
  let worker
  let ctx
  try {
    status.textContent = 'Rendering on this device…'
    ctx = new AudioContext({sampleRate:48000})
    const audio = await ctx.decodeAudioData(await source.files[0].arrayBuffer())
    if (audio.sampleRate !== 48000) throw Error('This device did not supply 48 kHz PCM. Render blocked.')
    if (audio.numberOfChannels > 2) throw Error('Choose a mono or stereo recording for this audition.')
    const left = audio.getChannelData(0)
    const right = audio.getChannelData(audio.numberOfChannels - 1)
    const pcm = new Float64Array(audio.length * 2)
    for (let i = 0; i < left.length; i++) {
      pcm[2*i] = left[i]
      pcm[2*i+1] = right[i]
    }
    worker = new Worker('worker.js')
    const result = await new Promise((resolve, reject) => {
      worker.onmessage = ({data}) => data.error ? reject(Error(data.error)) : resolve(data.output)
      worker.onerror = () => reject(Error('The local render worker stopped.'))
      worker.onmessageerror = () => reject(Error('The local render result could not be decoded.'))
      worker.postMessage(pcm, [pcm.buffer])
    })
    clear(master)
    master.src = URL.createObjectURL(audition(result))
    master.hidden = false
    status.textContent = 'Local audition ready · stereo PCM at 48 kHz.'
  } catch (error) {
    status.textContent = error.message
  } finally {
    worker?.terminate()
    source.disabled = false
    render.disabled = !source.files[0]
    if (ctx) await ctx.close().catch(() => {})
  }
}
original.onplay = () => master.pause()
master.onplay = () => original.pause()
