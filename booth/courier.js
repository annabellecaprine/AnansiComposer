/* Composer Booth courier: song.generate via ACE-Step ComfyUI.
   Courier, not owner: transient jobs only, never logs lyrics/tokens. */
'use strict';
const http=require('http'),crypto=require('crypto');
const {instantiateWorkflow,WORKFLOW_ID,MODELS}=require('./ace-comfy-workflow');
const ENTRY={id:'ace-step-1.5-comfyui',displayName:'ACE-Step 1.5 XL Turbo — Local ComfyUI',
 provider:'local',engine:'comfyui',model:'ace-step-1.5-xl-turbo',
 modelVersion:MODELS.unet,workflowId:WORKFLOW_ID,capabilities:['song.generate'],privacy:'local-only'};
const MOCK_MP3=Buffer.from('SUQzAwAAAAAA','base64');
function sendJson(res,status,body){const t=JSON.stringify(body);
 res.writeHead(status,{'Content-Type':'application/json','Content-Length':Buffer.byteLength(t),'Cache-Control':'no-store','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET, POST, OPTIONS'});res.end(t);}
function readJson(req){return new Promise((resolve,reject)=>{let n=0;const c=[];
 req.on('data',x=>{n+=x.length;if(n>1048576)reject(new Error('too large'));else c.push(x);});
 req.on('end',()=>{try{resolve(JSON.parse(Buffer.concat(c).toString()||'{}'));}catch(e){reject(e);}});
 req.on('error',reject);});}
function validateJob(job){const e=[];
 if(!job||typeof job!=='object')return['job envelope is not an object'];
 if(job.contractVersion!=='0.1')e.push('unsupported contractVersion');
 if(!job.jobId)e.push('jobId is required');
 if(job.capability!=='song.generate')e.push('capability must be song.generate');
 if(!job.selection||job.selection.registryEntryId!==ENTRY.id)e.push('unknown registryEntryId');
 if(!job.privacy||job.privacy.classification!=='local-only')e.push('local-only packages only');
 const pkg=job.package||{};
 if(!pkg.styleInput&&!pkg.lyrics)e.push('package styleInput or lyrics required');
 if(pkg.toolSelection&&pkg.toolSelection.entryId&&pkg.toolSelection.entryId!==ENTRY.id)e.push('toolSelection entry mismatch');
 return e;}
function createBoothCourier(options){
 const o=options||{},adapter=o.adapter||process.env.ANANSI_BOOTH_ADAPTER||'mock';
 const token=o.token||process.env.ANANSI_COURIER_TOKEN||'mock-local';
 const comfyUrl=(o.comfyUrl||process.env.ANANSI_COMFY_URL||'http://127.0.0.1:8188').replace(/\/$/,'');
 const fetchFn=o.fetch||globalThis.fetch,jobs=new Map(),mockDelayMs=o.mockDelayMs==null?250:o.mockDelayMs;
 async function refresh(record){
  if(adapter==='mock'){
   if(record.state==='running'&&Date.now()-record.startedMs>=mockDelayMs){
    record.state='succeeded';record.finishedAt=new Date().toISOString();
    record.durationMs=Date.now()-record.startedMs;record.content=MOCK_MP3;
    record.take={takeId:record.takeId,kind:'audio',mimeType:'audio/mpeg',fileSize:MOCK_MP3.length,
     contentHash:crypto.createHash('sha256').update(MOCK_MP3).digest('hex'),
     warnings:['Mock adapter output — not a real ACE generation.']};}
   return record;}
  if(record.state!=='running'||!record.promptId)return record;
  const res=await fetchFn(comfyUrl+'/history/'+encodeURIComponent(record.promptId));
  if(!res.ok)return record;
  const hist=await res.json(),entry=hist[record.promptId];
  if(!entry||!entry.outputs)return record;
  const out=entry.outputs['111'];
  const audio=out&&(out.audio||out.audios||[])[0];
  if(!audio)return record;
  const q=new URLSearchParams({filename:audio.filename,subfolder:audio.subfolder||'',type:audio.type||'output'});
  const fileRes=await fetchFn(comfyUrl+'/view?'+q);
  if(!fileRes.ok)throw new Error('ComfyUI audio fetch failed '+fileRes.status);
  record.content=Buffer.from(await fileRes.arrayBuffer());
  record.state='succeeded';record.finishedAt=new Date().toISOString();
  record.durationMs=Date.now()-record.startedMs;
  record.take={takeId:record.takeId,kind:'audio',mimeType:'audio/mpeg',fileSize:record.content.length,
   filename:audio.filename,contentHash:crypto.createHash('sha256').update(record.content).digest('hex'),warnings:[]};
  return record;}
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://localhost');
   if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Allow-Methods':'GET, POST, OPTIONS'});return res.end();}
   if(req.headers.authorization!=='Bearer '+token&&url.pathname!=='/v1/health')
    return sendJson(res,401,{error:{code:'unauthorized',message:'pairing token required'}});
   if(req.method==='GET'&&url.pathname==='/v1/health')
    return sendJson(res,200,{ok:true,adapter,registryEntry:ENTRY,workflow:{id:WORKFLOW_ID}});
   if(req.method==='POST'&&url.pathname==='/v1/jobs'){
    const job=await readJson(req),errors=validateJob(job);
    if(errors.length)return sendJson(res,400,{error:{code:'invalid-job',message:errors.join('; ')}});
    if(jobs.has(job.jobId))return sendJson(res,200,publicJob(jobs.get(job.jobId)));
    const built=instantiateWorkflow(job.package,{seed:job.package.parameters&&job.package.parameters.seed&&job.package.parameters.seed.value});
    const record={jobId:job.jobId,attemptId:'attempt-'+job.jobId,takeId:'take-'+job.jobId,
     state:'running',startedAt:new Date().toISOString(),startedMs:Date.now(),finishedAt:null,
     durationMs:null,content:null,take:null,promptId:null,warnings:adapter==='mock'?['Mock adapter: ComfyUI was not called.']:[],
     provenance:Object.assign({},built.provenance,{registryEntryId:ENTRY.id,adapter,mock:adapter==='mock'}),error:null};
    jobs.set(job.jobId,record);
    if(adapter==='comfy'){
     const submit=await fetchFn(comfyUrl+'/prompt',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({prompt:built.workflow,client_id:'anansi-composer-booth'})});
     if(!submit.ok){const detail=await submit.text();record.state='failed';record.error={code:'engine-error',message:'ComfyUI submit failed '+submit.status+': '+detail.slice(0,1000),retryable:true};}
     else{const body=await submit.json();record.promptId=body.prompt_id;record.adapterJobRef=body.prompt_id;}}
    return sendJson(res,202,publicJob(record));}
   const m=url.pathname.match(/^\/v1\/jobs\/([^/]+)(?:\/takes\/([^/]+)\/content)?$/);
   if(req.method==='GET'&&m){
    const record=jobs.get(decodeURIComponent(m[1]));
    if(!record)return sendJson(res,404,{error:{code:'not-found',message:'job not found'}});
    await refresh(record);
    if(m[2]){
     if(record.state!=='succeeded'||!record.content)return sendJson(res,409,{error:{code:'not-ready',message:'take not ready'}});
     res.writeHead(200,{'Content-Type':'audio/mpeg','Content-Length':record.content.length,'Cache-Control':'no-store','Access-Control-Allow-Origin':'*'});
     return res.end(record.content);}
    return sendJson(res,200,publicJob(record));}
   return sendJson(res,404,{error:{code:'not-found',message:'unknown route'}});
  }catch(err){return sendJson(res,500,{error:{code:'courier-error',message:String(err&&err.message||err)}});}});
 function publicJob(r){return{contractVersion:'0.1',jobId:r.jobId,attemptId:r.attemptId,state:r.state,
  adapterJobRef:r.promptId||null,startedAt:r.startedAt,finishedAt:r.finishedAt,durationMs:r.durationMs,
  takes:r.state==='succeeded'&&r.take?[r.take]:[],provenance:r.provenance,warnings:r.warnings,error:r.error};}
 server.anansiEntry=ENTRY;return server;}
if(require.main===module){
 const port=Number(process.env.ANANSI_BOOTH_PORT||8766);
 const host=process.env.ANANSI_COURIER_HOST||'127.0.0.1';
 createBoothCourier().listen(port,host,()=>console.log('Composer Booth courier '+host+':'+port+' adapter '+(process.env.ANANSI_BOOTH_ADAPTER||'mock')));}
module.exports={createBoothCourier,validateJob,ENTRY};
