import {existsSync} from 'node:fs';import {spawnSync} from 'node:child_process';import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),sdk=join(here,'.siwc'),commit='0a36fefeb913055c8c7a1a29b63d82b96b2e841a';
if(Number(process.versions.node.split('.')[0])<22||(Number(process.versions.node.split('.')[0])===22&&Number(process.versions.node.split('.')[1])<12))throw Error('Install Node.js 22.12 or later.');
function run(cmd,args,cwd=here){const r=spawnSync(cmd,args,{cwd,stdio:'inherit',shell:process.platform==='win32'&&cmd==='npm'});if(r.error||r.status!==0)throw Error(cmd+' failed. '+(r.error?.message||'Check the output above.'))}
if(!existsSync(join(sdk,'.git'))){run('git',['clone','https://github.com/openai/sign-in-with-chatgpt-devkit.git',sdk]);}
run('git',['checkout','--detach',commit],sdk);
if(!existsSync(join(sdk,'packages/local/dist/index.js'))||!existsSync(join(sdk,'node_modules/electron/cli.js'))){run('npm',['ci'],sdk);run('npm',['run','build','-w','@siwc/local'],sdk)}
run(process.execPath,[join(sdk,'node_modules/electron/cli.js'),join(here,'main.mjs')],here);
