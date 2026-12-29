const assert=require('assert');
const {createBoothCourier,ENTRY}=require('../booth/courier');
(async()=>{
 const server=createBoothCourier({adapter:'mock',token:'test',mockDelayMs:1});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 const job={contractVersion:'0.1',jobId:'job1',capability:'song.generate',
  selection:{registryEntryId:ENTRY.id},privacy:{classification:'local-only'},
  package:{title:'T',styleInput:'folk',lyrics:'[Verse]\nHi',parameters:{seed:{value:7},durationSeconds:{value:30}},
   toolSelection:{entryId:ENTRY.id}}};
 let res=await fetch(base+'/v1/jobs',{method:'POST',headers:{Authorization:'Bearer test','Content-Type':'application/json'},body:JSON.stringify(job)});
 assert.strictEqual(res.status,202);
 await new Promise(r=>setTimeout(r,10));
 res=await fetch(base+'/v1/jobs/job1',{headers:{Authorization:'Bearer test'}});
 const body=await res.json();assert.strictEqual(body.state,'succeeded');
 assert.strictEqual(body.takes[0].kind,'audio');
 res=await fetch(base+'/v1/jobs/job1/takes/take-job1/content',{headers:{Authorization:'Bearer test'}});
 assert.strictEqual(res.headers.get('content-type'),'audio/mpeg');
 server.close();console.log('booth courier ok');
})().catch(e=>{console.error(e);process.exit(1);});
