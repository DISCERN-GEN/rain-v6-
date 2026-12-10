import test from 'node:test'
import assert from 'node:assert/strict'
import {createSession,setDirection,setReleaseMetadata,renderTicket,attachAudition,sha256,ENGINE_DIGEST} from '../studio/session.mjs'
const make = () => createSession({id:'session-1',name:'original.wav',bytes:44,hash:'a'.repeat(64)})
const stats = {hash:'b'.repeat(64),frames:48000,peak:.5,rms:.1}
test('import identity is immutable and cannot use an invalid digest',()=>{
  const s = make()
  assert.ok(Object.isFrozen(s.original))
  assert.throws(()=>{s.original.name='changed'})
  assert.throws(()=>createSession({id:'s',name:'x',bytes:1,hash:'invalid'}))
})
test('direction changes supersede auditions but preserve source and history',()=>{
  const s = make(), a = attachAudition(s,renderTicket(s),stats)
  const b = setDirection(a,'Keep the swing')
  assert.equal(b.id,s.id)
  assert.equal(b.original,s.original)
  assert.equal(b.revision,2)
  assert.equal(b.current,null)
  assert.equal(b.artifacts.length,1)
  assert.equal(b.artifacts[0].intentApplied,false)
  assert.equal(b.artifacts[0].qualified,false)
  assert.throws(()=>attachAudition(b,renderTicket(s),stats),/Stale/)
  assert.equal(setDirection(b,b.intent),b)
})
test('cross-session and mismatched engine render tickets are rejected',()=>{
  const s = make(), t = renderTicket(s)
  assert.equal(t.engineHash,ENGINE_DIGEST)
  assert.throws(()=>attachAudition(s,{...t,sessionId:'other'},stats),/Stale/)
  assert.throws(()=>attachAudition(s,{...t,engineHash:'c'.repeat(64)},stats),/Stale/)
  assert.throws(()=>attachAudition(s,t,{...stats,peak:1.2}),/statistics/)
})
test('release metadata does not silently change audio revision',()=>{
  const s = attachAudition(make(),renderTicket(make()),stats)
  const m = setReleaseMetadata(s,{title:'Song',artist:'Artist'})
  assert.equal(m.current,s.current)
  assert.equal(m.revision,s.revision)
  assert.equal(m.title,'Song')
  assert.equal(m.history.at(-1).type,'metadata')
})
test('SHA-256 uses actual input bytes',async()=>{
  assert.equal(await sha256(new TextEncoder().encode('abc')),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
})
