import {CAPABILITIES, createSession, setDirection, setReleaseMetadata, renderTicket, attachAudition, sha256} from './session.mjs'
const $ = id => document.getElementById(id)
const source = $('source'), original = $('original'), master = $('master-audio'), render = $('render'), status = $('status')
let session = null, selectedFile = null, busy = false
const controls = ['direction','save-direction','title','artist','save-metadata','render']
function setBusy(value) {
  busy = value
  source.disabled = value
  for (const id of controls) $(id).disabled = value || !session
}
function clear(player) {
  player.pause()
  if (player.src.startsWith('blob:')) URL.revokeObjectURL(player.src)
  player.removeAttribute('src')
  player.load()
  player.hidden = true
}
function clearAudition() {
  clear(master)
  $('measurements').hidden = true
}
function refresh() {
  $('identity').textContent = session ? session.original.name + ' · revision ' + session.revision + ' · SHA-256 ' + session.original.hash : 'No session yet.'
  $('history').replaceChildren()
  for (const event of session?.history ?? []) {
    const li = document.createElement('li')
    li.textContent = event.sequence + ' · ' + ({import:'Original fingerprinted',direction:'Direction saved; previous audition superseded',metadata:'Release metadata saved',audition:'Local audition created'}[event.type])
    $('history').append(li)
  }
}
for (const [index, stage] of CAPABILITIES.entries()) {
  const li = document.createElement('li')
  const target = document.createElement(stage.available || stage.id === 'release' ? 'a' : 'span')
  target.textContent = String(index+1).padStart(2,'0') + ' · ' + stage.label
  if (stage.available || stage.id === 'release') target.href = '#' + stage.id
  else target.className = 'unavailable'
  const state = document.createElement('small')
  state.textContent = stage.id === 'release' ? 'Metadata only · delivery unavailable' : stage.available ? 'Development capability' : 'Not integrated'
  li.append(target,state)
  $('workflow').append(li)
}
source.onchange = async () => {
  if (busy) return
  setBusy(true)
  session = null
  selectedFile = null
  clear(original)
  clearAudition()
  for (const id of ['direction','title','artist']) $(id).value = ''
  $('direction-state').textContent = $('metadata-state').textContent = ''
  refresh()
  try {
    const file = source.files[0]
    if (!file) {status.textContent = 'Choose a recording to begin.'; return}
    if (!file.size || file.size > 64 * 1024 * 1024) throw Error('Choose a non-empty recording under 64 MiB.')
    status.textContent = 'Fingerprinting original locally…'
    const hash = await sha256(await file.arrayBuffer())
    session = createSession({id:crypto.randomUUID(),name:file.name,bytes:file.size,hash})
    selectedFile = file
    original.src = URL.createObjectURL(file)
    original.hidden = false
    status.textContent = 'Original ready. Your recording stays on this device.'
  } catch(error) {
    source.value = ''
    status.textContent = error.message
  } finally {
    refresh()
    setBusy(false)
  }
}
$('save-direction').onclick = () => {
  if (!session || busy) return
  const next = setDirection(session,$('direction').value)
  if (next !== session) {
    session = next
    clearAudition()
    status.textContent = 'Direction changed; previous audition superseded. Default audition does not apply intent yet.'
  }
  $('direction-state').textContent = 'Direction saved to revision ' + session.revision + '. Interpretation not connected.'
  refresh()
}
$('save-metadata').onclick = () => {
  if (!session || busy) return
  session = setReleaseMetadata(session,{title:$('title').value,artist:$('artist').value})
  $('metadata-state').textContent = 'Metadata saved locally. No release submitted.'
  refresh()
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
  if (!session || !selectedFile || busy) return
  setBusy(true)
  clearAudition()
  const ticket = renderTicket(session)
  let worker, ctx, timeout
  try {
    status.textContent = 'Rendering on this device…'
    ctx = new AudioContext({sampleRate:48000})
    const audio = await ctx.decodeAudioData(await selectedFile.arrayBuffer())
    if (audio.sampleRate !== 48000) throw Error('This device did not supply 48 kHz PCM. Render blocked.')
    if (audio.numberOfChannels > 2) throw Error('Choose a mono or stereo recording.')
    if (!audio.length || audio.duration > 180) throw Error('Development audition limit is 180 seconds.')
    const left = audio.getChannelData(0), right = audio.getChannelData(audio.numberOfChannels - 1)
    const pcm = new Float64Array(audio.length * 2)
    for (let i = 0; i < left.length; i++) {pcm[2*i] = left[i]; pcm[2*i+1] = right[i]}
    worker = new Worker('worker.js')
    const result = await new Promise((resolve,reject) => {
      timeout = setTimeout(() => reject(Error('Local render exceeded the development time limit.')),120000)
      worker.onmessage = ({data}) => data.error ? reject(Error(data.error)) : resolve(data.output)
      worker.onerror = () => reject(Error('The local render worker stopped.'))
      worker.onmessageerror = () => reject(Error('The local render result could not be decoded.'))
      worker.postMessage(pcm,[pcm.buffer])
    })
    if (!(result instanceof Float64Array) || result.length !== audio.length * 2) throw Error('Unexpected render output.')
    let peak = 0, sum = 0
    for (const sample of result) {if (!Number.isFinite(sample)) throw Error('Invalid output PCM.'); peak = Math.max(peak,Math.abs(sample)); sum += sample*sample}
    const rms = Math.min(peak,Math.sqrt(sum/result.length))
    const blob = audition(result)
    const hash = await sha256(await blob.arrayBuffer())
    session = attachAudition(session,ticket,{hash,frames:result.length/2,peak,rms})
    master.src = URL.createObjectURL(blob)
    master.hidden = false
    $('peak').textContent = peak.toFixed(5) + ' (linear; not true peak)'
    $('rms').textContent = rms.toFixed(5) + ' (linear; not LUFS)'
    $('output-hash').textContent = hash
    $('measurements').hidden = false
    status.textContent = 'Default-parameter local audition ready. Not a qualified master.'
  } catch(error) {
    status.textContent = error.message
  } finally {
    clearTimeout(timeout)
    worker?.terminate()
    if (ctx) await ctx.close().catch(() => {})
    setBusy(false)
    refresh()
  }
}
original.onplay = () => master.pause()
master.onplay = () => original.pause()
refresh()
