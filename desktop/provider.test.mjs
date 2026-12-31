import assert from 'node:assert/strict';import {test} from 'node:test';import {generateDesign,regularModels} from './provider.mjs';
const models=[{slug:'gpt-test',displayName:'GPT Test'},{slug:'gpt-codex',displayName:'Codex'},{slug:'image',displayName:'Image'}];const good={getSession:async()=>({sharing:true}),listModels:async()=>models,streamResponse:async x=>({text:x.model+' '+x.input})};const arg={model:'gpt-test',request:'Design a box'};
test('only regular GPT models',()=>assert.deepEqual(regularModels(models),[models[0]]));
test('completed response returned directly',async()=>assert.equal(await generateDesign(good,arg),'gpt-test Design a box'));
test('no consent means no inference',async()=>assert.rejects(generateDesign({...good,getSession:async()=>({sharing:false})},arg),/plan usage/));
test('reject Codex',async()=>assert.rejects(generateDesign(good,{...arg,model:'gpt-codex'}),/not available/));
test('reject empty or incomplete result',async()=>assert.rejects(generateDesign({...good,streamResponse:async()=>({text:''})},arg),/No usable/));
