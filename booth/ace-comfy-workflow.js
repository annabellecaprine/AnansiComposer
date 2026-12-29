/* ACE-Step 1.5 XL Turbo ComfyUI workflow v1 mapping.
   Source: Bradley export audio_ace_step1_5_xl_turbo.json, Dec 29 2026.
   Changed export = workflow v2, never silent remap. */
'use strict';
const fs=require('fs'),path=require('path');
const WORKFLOW_ID='composer-ace-step1.5-xl-turbo-v1';
const EXPECTED={
 '3':'KSampler','18':'VAEDecodeAudio','47':'ConditioningZeroOut',
 '78':'ModelSamplingAuraFlow','94':'TextEncodeAceStepAudio1.5',
 '98':'EmptyAceStep1.5LatentAudio','104':'UNETLoader',
 '105':'DualCLIPLoader','106':'VAELoader','109':'PrimitiveInt',
 '111':'SaveAudioAdvanced'};
const MODELS={
 unet:'acestep_v1.5_xl_turbo_bf16.safetensors',
 clip1:'qwen_0.6b_ace15.safetensors',clip2:'qwen_4b_ace15.safetensors',
 vae:'ace_1.5_vae.safetensors'};
function loadWorkflow(file){
 const target=file||path.join(__dirname,'ace-step1.5-xl-turbo-workflow-v1.json');
 return JSON.parse(fs.readFileSync(target,'utf8'));}
function validateWorkflow(wf){
 const errors=[];
 for(const [id,cls] of Object.entries(EXPECTED)){
  if(!wf[id])errors.push('missing node '+id);
  else if(wf[id].class_type!==cls)errors.push('node '+id+' expected '+cls+' got '+wf[id].class_type);}
 if(wf['104']&&wf['104'].inputs.unet_name!==MODELS.unet)errors.push('unexpected UNET '+wf['104'].inputs.unet_name);
 if(wf['105']&&(wf['105'].inputs.clip_name1!==MODELS.clip1||wf['105'].inputs.clip_name2!==MODELS.clip2))errors.push('unexpected ACE CLIP pair');
 if(wf['106']&&wf['106'].inputs.vae_name!==MODELS.vae)errors.push('unexpected VAE '+wf['106'].inputs.vae_name);
 return {ok:!errors.length,errors};}
function instantiateWorkflow(pkg,options){
 const o=options||{},wf=JSON.parse(JSON.stringify(o.workflow||loadWorkflow(o.file)));
 const check=validateWorkflow(wf);
 if(!check.ok)throw new Error('ACE workflow v1 invalid: '+check.errors.join('; '));
 const p=pkg.parameters||{};
 const val=(k,d)=>p[k]&&p[k].value!=null?p[k].value:d;
 const duration=Math.max(5,Math.min(600,val('durationSeconds',120)));
 const seed=val('seed',o.seed!=null?o.seed:Math.floor(Math.random()*2**31));
 const enc=wf['94'].inputs;
 enc.tags=pkg.styleInput||'';
 enc.lyrics=pkg.lyrics||'[Instrumental]';
 enc.bpm=val('bpm',120);
 enc.duration=duration;
 enc.timesignature=String(val('timeSignature',4));
 enc.language=val('language','en');
 enc.keyscale=val('keyScale','C major')==='auto'?'C major':val('keyScale','C major');
 wf['98'].inputs.seconds=duration;
 wf['98'].inputs.batch_size=1;
 wf['109'].inputs.value=seed;
 wf['111'].inputs.filename_prefix='audio/AnansiComposer/'+String(pkg.title||'song').replace(/[^\w-]+/g,'-');
 return {workflowId:WORKFLOW_ID,workflow:wf,seed,durationSeconds:duration,
  outputNodeId:'111',provenance:{workflowId:WORKFLOW_ID,models:MODELS,
   seed,durationSeconds:duration,bpm:enc.bpm,keyScale:enc.keyscale,
   timeSignature:enc.timesignature,language:enc.language,
   toolSelection:pkg.toolSelection||null}};}
module.exports={WORKFLOW_ID,EXPECTED,MODELS,loadWorkflow,validateWorkflow,instantiateWorkflow};
