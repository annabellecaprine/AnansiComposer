const assert=require('assert');
const {loadWorkflow,validateWorkflow,instantiateWorkflow}=require('../booth/ace-comfy-workflow');
assert(validateWorkflow(loadWorkflow()).ok);
const pkg={title:'Test Song',styleInput:'warm folk',lyrics:'[Verse]\nHello',parameters:{
 bpm:{value:96},durationSeconds:{value:180},timeSignature:{value:3},
 language:{value:'en'},keyScale:{value:'D major'},seed:{value:42}}};
const out=instantiateWorkflow(pkg);
assert.strictEqual(out.workflow['94'].inputs.tags,'warm folk');
assert.strictEqual(out.workflow['94'].inputs.bpm,96);
assert.strictEqual(out.workflow['98'].inputs.seconds,180);
assert.strictEqual(out.workflow['109'].inputs.value,42);
assert.strictEqual(out.outputNodeId,'111');
console.log('ace comfy workflow ok');
