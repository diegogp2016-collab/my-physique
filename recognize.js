// Runs in a module worker. The only requests are for the runtime and model.
// Input: RGB, NCHW, torchvision evaluation transform, 224 px.
const cdn='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/';
const weights='https://huggingface.co/AlexKoff88/mobilenet_v2_food101/resolve/main/mobilenet_v2_food101.onnx';
const digest='af237923fd4636f5c6156059e372871a2b63e4a851f377f1b92ae8c71d018890';
async function model(){
  let cache;try{cache=await self.caches.open('mp-food101-v1')}catch{}
  const old=await cache?.match(weights).catch(()=>null);
  const res=old||await fetch(weights,{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!res.ok) throw Error('download');
  const bytes=await res.arrayBuffer();
  const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(sha!==digest){await cache?.delete(weights);throw Error('version')}
  if(!old&&cache)await cache.put(weights,new Response(bytes)).catch(()=>{});
  return bytes
}
let engine,ort;
self.onmessage=async({data:{pixels,id}})=>{
 try{
  if(!engine){
    self.postMessage({id,msg:'Preparando el reconocimiento local…'});
    const [lib,bytes]=await Promise.all([import(cdn+'ort.wasm.min.mjs'),model()]);
    ort=lib;ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=cdn;
    engine=await ort.InferenceSession.create(bytes,{executionProviders:['wasm']})
  }
  self.postMessage({id,msg:'Comparando el plato con 101 categorías…'});
  const N=224*224, x=new Float32Array(3*N);
  for(let c=0;c<3;c++)for(let i=0;i<N;i++)x[c*N+i]=(pixels[i*4+c]/255-[.485,.456,.406][c])/[.229,.224,.225][c];
  const result=await engine.run({[engine.inputNames[0]]:new ort.Tensor('float32',x,[1,3,224,224])});
  const scores=Array.from(result[engine.outputNames[0]].data);
  if(scores.length!==101||!scores.every(Number.isFinite))throw Error('output');
  const best=scores.map((s,i)=>i).sort((a,b)=>scores[b]-scores[a]).slice(0,3);
  const low=scores.reduce((a,s)=>a+Math.exp(s-scores[best[0]]),0)>2;
  self.postMessage({id,best,low})
 }catch(e){self.postMessage({id,failed:true})}
}
