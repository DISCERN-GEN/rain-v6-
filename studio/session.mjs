// Session lifecycle, independent of the render engine. No storage or network.
const digestPattern = /^[a-f0-9]{64}$/
const validDigest = value => typeof value === 'string' && value.length === 64 && digestPattern.test(value)
const required = (condition, message) => { if (!condition) throw new Error(message) }
export const ENGINE_DIGEST = '6a127a2770aa1330871f4f47835b4c364051ef9b2135d0e048a55badd5b6d32e'
export const CAPABILITIES = Object.freeze([
  {id:'import', label:'Import & identity', available:true},
  {id:'intent', label:'Artist direction', available:true},
  {id:'stems', label:'Stems & reconstruction', available:false},
  {id:'repair', label:'Restoration & vocals', available:false},
  {id:'mix', label:'Mix & production', available:false},
  {id:'master', label:'Mastering audition', available:true},
  {id:'spatial', label:'Spatial & immersive', available:false},
  {id:'qc', label:'Quality & translation', available:false},
  {id:'provenance', label:'Provenance & certification', available:false},
  {id:'release', label:'Release & distribution', available:false},
].map(Object.freeze))
function withEvent(session, patch, type, detail = {}) {
  return Object.freeze({...session, ...patch, history:Object.freeze([...session.history,
    Object.freeze({sequence:session.history.length+1, type, ...detail})])})
}
export function createSession({id, name, bytes, hash}) {
  required(typeof id === 'string' && id.length > 0, 'Session identifier required.')
  required(typeof name === 'string' && name.length > 0, 'Original filename required.')
  required(Number.isSafeInteger(bytes) && bytes > 0, 'Invalid original size.')
  required(validDigest(hash), 'Original SHA-256 required.')
  return withEvent({id, original:Object.freeze({name,bytes,hash}), revision:1,
    intent:'', title:'', artist:'', current:null, artifacts:Object.freeze([]),
    history:Object.freeze([])}, {}, 'import', {hash})
}
export function setDirection(session, intent) {
  required(typeof intent === 'string' && intent.length <= 4000, 'Artist direction exceeds limit.')
  if (session.intent === intent) return session
  return withEvent(session, {intent, revision:session.revision+1, current:null},
    'direction', {revision:session.revision+1})
}
export function setReleaseMetadata(session, {title, artist}) {
  required(typeof title === 'string' && typeof artist === 'string' && title.length <= 200 && artist.length <= 200, 'Invalid release metadata.')
  if (title === session.title && artist === session.artist) return session
  return withEvent(session, {title,artist}, 'metadata')
}
export function renderTicket(session) {
  return Object.freeze({sessionId:session.id, revision:session.revision, sourceHash:session.original.hash,
    engineHash:ENGINE_DIGEST})
}
export function attachAudition(session, ticket, {hash, frames, peak, rms}) {
  required(ticket.sessionId === session.id && ticket.revision === session.revision &&
    ticket.sourceHash === session.original.hash && ticket.engineHash === ENGINE_DIGEST, 'Stale or invalid render ticket.')
  required(validDigest(hash), 'Audition SHA-256 required.')
  required(Number.isSafeInteger(frames) && frames > 0, 'Invalid frame count.')
  required(Number.isFinite(peak) && Number.isFinite(rms) && rms >= 0 && rms <= peak && peak <= 1, 'Invalid sample statistics.')
  const artifact = Object.freeze({kind:'audition', hash, frames, peak, rms, sampleRate:48000,
    channels:2, encoding:'PCM16', engineHash:ticket.engineHash, sourceHash:ticket.sourceHash,
    revision:ticket.revision, intentApplied:false, qualified:false})
  return withEvent(session, {current:artifact, artifacts:Object.freeze([...session.artifacts,artifact])},
    'audition', {hash,revision:session.revision})
}
export async function sha256(buffer) {
  const hash = await globalThis.crypto.subtle.digest('SHA-256', buffer)
  return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2,'0')).join('')
}
