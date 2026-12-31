export function regularModels(models){return models.filter(m=>typeof m.slug==='string'&&typeof m.displayName==='string'&&/gpt/i.test(m.slug+' '+m.displayName)&&!/codex|realtime|audio|image|embedding/i.test(m.slug+' '+m.displayName)).map(({slug,displayName})=>({slug,displayName}))}
export async function generateDesign(client,arg,signal){
 if(!arg||typeof arg.request!=='string'||!arg.request.trim()||arg.request.length>180000||typeof arg.model!=='string')throw Error('Invalid design request.');
 const session=await client.getSession();if(!session.sharing)throw Error('Enable ChatGPT plan usage first.');
 const models=regularModels(await client.listModels({signal}));if(!models.some(m=>m.slug===arg.model))throw Error('Selected non-Codex GPT model is not available.');
 const response=await client.streamResponse({model:arg.model,input:arg.request,instructions:'You are a CAD design assistant for ordinary household and hobby engineering. Return a compatible bounded JSON model or ask for missing measurements. Never generate weapon or hazardous device designs. Do not output executable code. Do not invent critical dimensions.',signal});
 if(typeof response.text!=='string'||!response.text.trim()||response.text.length>180000)throw Error('No usable completed design response.');return response.text;
}
