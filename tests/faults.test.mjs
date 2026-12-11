import test from 'node:test'
import assert from 'node:assert/strict'
import render from '../studio/render.js'
import {createSession, setDirection, attachAudition, renderTicket, setReleaseMetadata, sha256} from '../studio/session.mjs'
const original = {id:'session',name:'original.wav',bytes:44,hash:'a'.repeat(64)}
const make = () => createSession(original)
const stats = {hash:'b'.repeat(64),frames:1,peak:.5,rms:.25}
const pcm = Float64Array.of(.1,-.2)
// Fault-injection double for the ABI, not a simulation of DSP quality.
function engine(overrides = {}) {
  const calls = []
  const e = {HEAPF64:new Float64Array(32), _malloc:()=>8,
    _rain_process(input,frames,params,rate) {
      assert.equal(input,8); assert.equal(frames,1); assert.equal(params,0); assert.equal(rate,48000)
      this.HEAPF64 = new Float64Array(64) // simulate a replaced WASM heap
      this.HEAPF64.set(pcm,4); return 1
    },
    _rain_result_output_len:()=>16, _rain_result_output_ptr:()=>32,
    _rain_free_result:r=>calls.push(['result',r]), _free:p=>calls.push(['input',p]), ...overrides}
  return {e,calls}
}
test('strict immutable source and output digest types',()=>{
  const s = make()
  for (const hash of [[original.hash],new String(original.hash),original.hash+'\n',null,undefined,{}]) {
    assert.throws(()=>createSession({...original,hash}),/SHA-256/)
    assert.throws(()=>attachAudition(s,renderTicket(s),{...stats,hash}),/SHA-256/)
  }
  assert.ok(Object.isFrozen(s.original))
})
test('revision churn rejects every stale ticket and preserves history',()=>{
  let s = make()
  for (let i=0;i<1000;i++) {
    const t = renderTicket(s)
    s = attachAudition(s,t,stats)
    const previous = s
    s = setDirection(s,'Direction '+i)
    assert.equal(s.current,null)
    assert.equal(previous.current.revision,i+1)
    assert.throws(()=>attachAudition(s,t,stats),/Stale/)
    assert.equal(s.original.hash,original.hash)
  }
  assert.equal(s.artifacts.length,1000)
  assert.equal(s.history.length,2001)
  assert.ok(s.history.every((event,i)=>event.sequence===i+1))
  assert.ok(Object.isFrozen(s.artifacts))
})
test('metadata preserves audio revision and SHA-256 is real',async()=>{
  const s = make(), a = attachAudition(s,renderTicket(s),stats)
  const b = setReleaseMetadata(a,{title:'Song',artist:'Artist'})
  assert.equal(b.current,a.current); assert.equal(b.revision,a.revision)
  assert.equal(await sha256(new TextEncoder().encode('abc')),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
})
test('adapter reads current heap, copies output and frees both allocations',()=>{
  const {e,calls}=engine()
  const out=render(e,pcm)
  assert.deepEqual(out,pcm); e.HEAPF64.fill(0); assert.deepEqual(out,pcm)
  assert.deepEqual(calls,[['result',1],['input',8]])
})
test('invalid PCM is rejected before allocation',()=>{
  for(const bad of [[],new Float32Array(2),new Float64Array(0),new Float64Array(3),Float64Array.of(NaN,0),Float64Array.of(Infinity,0)]) {
    const {e}=engine({_malloc:()=>assert.fail('must not allocate')})
    assert.throws(()=>render(e,bad),/stereo|Invalid PCM/)
  }
})
test('allocation failures never free an invalid pointer',()=>{
  for(const pointer of [0,-8,7,8.5,Infinity,256]) {
    const {e,calls}=engine({_malloc:()=>pointer})
    assert.throws(()=>render(e,pcm),/memory|allocation/)
    assert.deepEqual(calls,[])
  }
})
test('invalid result handles release input without freeing bogus result',()=>{
  for(const handle of [0,-1,1.5,Infinity,NaN,'1']) {
    const {e,calls}=engine({_rain_process:()=>handle})
    assert.throws(()=>render(e,pcm),/handle/)
    assert.deepEqual(calls,[['input',8]])
  }
})
test('invalid output length or pointer releases valid allocations',()=>{
  for(const overrides of [{_rain_result_output_len:()=>8},...([0,-8,33,32.5,512].map(p=>({_rain_result_output_ptr:()=>p})))]) {
    const {e,calls}=engine(overrides)
    assert.throws(()=>render(e,pcm),/length|allocation/)
    assert.deepEqual(calls,[['result',1],['input',8]])
  }
})
test('non-finite and clipped output fails closed',()=>{
  for(const bad of [NaN,Infinity,1.01,-1.01]) {
    const {e,calls}=engine({_rain_process(){this.HEAPF64[4]=bad;return 1}})
    assert.throws(()=>render(e,pcm),/RAIN-E30[12]/)
    assert.deepEqual(calls,[['result',1],['input',8]])
  }
})
test('input released even if engine execution or result cleanup throws',()=>{
  for(const overrides of [{_rain_process:()=>{throw Error('injected')}},{_rain_free_result:()=>{throw Error('injected')}}]) {
    const {e,calls}=engine(overrides)
    assert.throws(()=>render(e,pcm),/injected/)
    assert.deepEqual(calls,[['input',8]])
  }
})
