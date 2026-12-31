import {app,BrowserWindow,ipcMain,protocol,net,safeStorage,shell} from 'electron';
import {join,resolve,dirname} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createChatGPT,CHATGPT_USAGE_URL} from './.siwc/packages/local/dist/index.js';
import {generateDesign,regularModels} from './provider.mjs';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'..');
app.setName('FORGE 3D');app.setPath('userData',join(app.getPath('appData'),'Forge3D'));
protocol.registerSchemesAsPrivileged([{scheme:'forge',privileges:{standard:true,secure:true,supportFetchAPI:true,codeCache:true}}]);
const paths=new Set(['index.html','app.mjs','core.mjs','renderer.mjs','style.css','icon.svg','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest','sw.js','examples/24-Part-Assembly.forge.json','examples/Vented-enclosure.forge.json','examples/Lower-enclosure.stl','examples/Removable-lid.stl']);
let win,client,busy=false,controller;
const trusted=url=>{try{const u=new URL(url);return u.protocol==='forge:'&&u.hostname==='app'&&u.pathname==='/index.html'}catch{return false}};
function secureStorage(){return app.isReady()&&safeStorage.isEncryptionAvailable()&&(process.platform!=='linux'||['gnome_libsecret','kwallet','kwallet5','kwallet6'].includes(safeStorage.getSelectedStorageBackend()))}
function requireEncryption(){if(!secureStorage())throw Error('OS credential encryption unavailable. Unlock your system keyring; plaintext storage is not allowed.')}
function handle(name,fn){ipcMain.handle('forge:'+name,async(e,arg)=>{if(e.sender!==win?.webContents||!trusted(e.senderFrame?.url))throw Error('Untrusted renderer');return fn(arg)})}
async function state(){const s=await client.getSession();return {sharing:s.sharing===true,models:s.sharing?regularModels(await client.listModels()):[]}}
async function exclusive(fn){if(busy)throw Error('Another AI operation is running');busy=true;try{return await fn()}finally{busy=false}}
await app.whenReady();
client=createChatGPT({appName:'FORGE 3D',appId:'forge-3d-nate858242',sendHostId:true,redirectPort:0,storageDir:join(app.getPath('userData'),'chatgpt'),credentialEncryption:{id:'forge-electron-safe-storage-v1',isAvailable:secureStorage,encrypt(s){requireEncryption();return safeStorage.encryptString(s)},decrypt(b){requireEncryption();return safeStorage.decryptString(Buffer.from(b))}},openBrowser:async url=>{if(new URL(url).origin!=='https://auth.openai.com')throw Error('Unexpected sign-in destination');await shell.openExternal(url)}});
protocol.handle('forge',req=>{const u=new URL(req.url),path=u.pathname==='/'?'index.html':u.pathname.slice(1);if(u.hostname!=='app'||!paths.has(path))return new Response('Not found',{status:404});return net.fetch(pathToFileURL(join(root,path)).href)});
handle('status',()=>exclusive(state));
handle('connect',()=>exclusive(async()=>{requireEncryption();await client.signIn({reconsent:true});return state()}));
handle('disconnect',()=>exclusive(async()=>{await client.disconnect();return true}));
handle('usage',()=>shell.openExternal(CHATGPT_USAGE_URL));
handle('cancel',()=>{controller?.abort();client.cancelSignIn();return true});
handle('generate',arg=>exclusive(async()=>{controller=new AbortController();const timeout=setTimeout(()=>controller?.abort(),180000);try{return await generateDesign(client,arg,controller.signal)}finally{clearTimeout(timeout);controller=undefined}}));
win=new BrowserWindow({width:1440,height:900,minWidth:360,minHeight:520,title:'FORGE 3D',webPreferences:{preload:join(here,'preload.cjs'),nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true}});
win.webContents.setWindowOpenHandler(({url})=>{try{const u=new URL(url);if(['https://chatgpt.com','https://github.com'].includes(u.origin))void shell.openExternal(u.href)}catch{}return {action:'deny'}});
win.webContents.on('will-navigate',(e,url)=>{if(!trusted(url))e.preventDefault()});
win.webContents.on('will-attach-webview',e=>e.preventDefault());win.on('closed',()=>{controller?.abort();client.cancelSignIn();app.quit()});
await win.loadURL('forge://app/index.html');
