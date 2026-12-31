const API='https://openrouter.ai/api/v1',FREE='openrouter/free',PKCE='forge-pkce-v15';
const jsonHeaders={'Content-Type':'application/json'};
const opts={credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error'};
function requireKey(key){if(typeof key!=='string'||!key.trim()||key.length>512||/\s/.test(key))throw Error('Enter a valid OpenRouter API key.')}
function headers(key){requireKey(key);return {...jsonHeaders,Authorization:'Bearer '+key}}
function errorFor(status){return status===401?'API key rejected. Reconnect your account.':status===429?'Free AI rate limit reached. No paid fallback was used.':status===402?'Provider requires payment or credits. FORGE will not switch to paid models.':status===403?'Free AI access denied. Check your OpenRouter account settings.':'Free AI request failed (HTTP '+status+'). Try again.'}
export async function checkFreeKey(key,fetcher=fetch){const r=await fetcher(API+'/key',{...opts,headers:headers(key),signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error(errorFor(r.status));return true}
export async function generateFreeDesign(key,request,signal,fetcher=fetch){
 if(typeof request!=='string'||!request.trim()||request.length>180000)throw Error('Invalid design request.');
 const r=await fetcher(API+'/chat/completions',{...opts,method:'POST',headers:headers(key),signal,body:JSON.stringify({model:FREE,messages:[{role:'system',content:'You are a CAD design engineer for ordinary household and hobby objects. Return a bounded FORGE JSON design directly for ordinary objects. Choose reasonable noncritical defaults and list assumptions. Ask only if essential safety-critical or exact-fit information is missing. Do not generate weapons or hazardous devices or executable code.'},{role:'user',content:request}],response_format:{type:'json_object'},reasoning:{enabled:false},max_tokens:8192,temperature:0.2,stream:false})});
 if(!r.ok)throw Error(errorFor(r.status));const data=await r.json();if(data.error)throw Error('Free provider could not complete the request. '+(typeof data.error.code==='number'?'Provider code '+data.error.code+'.':''));const choice=data.choices?.[0],text=choice?.message?.content;const label=typeof data.model==='string'?data.model.slice(0,150):FREE;const reason=choice?.finish_reason;if(reason==='content_filter'||choice?.message?.refusal)throw Error('AI declined this request. No model created.');if(reason==='length')throw Error('AI response incomplete: output limit reached ('+label+').');if(typeof text!=='string'||!text.trim()||text.length>180000||reason==='error'||reason==='tool_calls')throw Error('AI returned no usable design ('+label+'; finish: '+String(reason||'missing').slice(0,40)+').');
 if(typeof data.usage?.cost==='number'&&data.usage.cost>0)throw Error('Unexpected provider cost reported. Disconnect and review your OpenRouter activity.');
 return {text,model:typeof data.model==='string'?data.model:FREE}
}
const base64url=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export async function startFreeConnection(loc,storage,crypt){
 if(loc.protocol!=='https:')throw Error('Open the HTTPS FORGE website.');
 const verifier=base64url(crypt.getRandomValues(new Uint8Array(48))),state=base64url(crypt.getRandomValues(new Uint8Array(24))),challenge=base64url(new Uint8Array(await crypt.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
 const callback=new URL(loc.href);callback.search='';callback.hash='';callback.searchParams.set('forge_state',state);
 storage.setItem(PKCE,JSON.stringify({verifier,state,created:Date.now()}));
 const auth=new URL('https://openrouter.ai/auth');auth.searchParams.set('callback_url',callback.href);auth.searchParams.set('code_challenge',challenge);auth.searchParams.set('code_challenge_method','S256');auth.searchParams.set('key_label','FORGE free AI');loc.assign(auth.href)
}
export async function finishFreeConnection(loc,storage,browserHistory,fetcher=fetch){
 const callback=new URL(loc.href),code=callback.searchParams.get('code'),state=callback.searchParams.get('forge_state');let saved;try{saved=JSON.parse(storage.getItem(PKCE)||'null')}finally{storage.removeItem(PKCE);callback.searchParams.delete('code');callback.searchParams.delete('forge_state');browserHistory.replaceState(null,'',callback.href)}
 if(!saved||!code||code.length>2048||state!==saved.state||Date.now()-saved.created>600000)throw Error('Sign-in session expired or browser context changed.');
 const r=await fetcher(API+'/auth/keys',{...opts,method:'POST',headers:jsonHeaders,body:JSON.stringify({code,code_verifier:saved.verifier,code_challenge_method:'S256'}),signal:AbortSignal.timeout(20000)});
 if(!r.ok)throw Error(errorFor(r.status));const data=await r.json();requireKey(data.key);return data.key
}

// Session persistence survives a refresh in the same browser context. Persistent storage is opt-in only.
const KEY='forge-openrouter-key-v17';
export function restoreConnection(session,local){const key=session.getItem(KEY)||local.getItem(KEY)||'';if(key)requireKey(key);return key}
export function saveConnection(key,session,local,remember=false){requireKey(key);let ok=false;try{session.setItem(KEY,key);ok=true}catch{}try{if(remember){local.setItem(KEY,key);ok=true}else local.removeItem(KEY)}catch{}return ok}
export function forgetConnection(session,local){try{session.removeItem(KEY)}finally{local.removeItem(KEY)}}
