// Only public client credentials can be used. Never pass an admin/service key here.
const base64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function decodeJwtPayload(value:string):unknown {
 try {
  const segments=value.split('.');if(segments.length!==3)return null;
  const b64=segments[1].replace(/-/g,'+').replace(/_/g,'/').replace(/=+$/,'');
  let out='',buffer=0,bits=0;
  for(const ch of b64){const n=base64.indexOf(ch);if(n<0)return null;buffer=(buffer<<6)|n;bits+=6;if(bits>=8){bits-=8;out+=String.fromCharCode((buffer>>bits)&255)}}
  return JSON.parse(out);
 } catch{return null}
}
export type CatalogConfig={url:string;key:string};
export function validateCatalogConfig(url?:string,key?:string):CatalogConfig|null {
 const cleanUrl=url?.trim().replace(/\/$/,'')??'',cleanKey=key?.trim()??'';
 if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cleanUrl))return null;
 const payload=decodeJwtPayload(cleanKey) as {role?:string;ref?:string}|null;
 if(!/^sb_publishable_[A-Za-z0-9_-]+$/.test(cleanKey)&&!(payload?.role==='anon'&&(!payload.ref||cleanUrl===`https://${payload.ref}.supabase.co`)))return null;
 return {url:cleanUrl,key:cleanKey};
}
export const catalogRequested=process.env.EXPO_PUBLIC_REZQNA_MODE==='catalog';
export const configuredCatalog=()=>validateCatalogConfig(process.env.EXPO_PUBLIC_SUPABASE_URL,process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
