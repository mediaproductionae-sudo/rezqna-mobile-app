import type {CatalogConfig} from './catalog-config.ts';
import {isCategory,isStore,isProduct,listOf,parseEnvelope,uuid,validQuery,emirateNames,type Language,type Envelope,type CatalogCategory,type CatalogStore,type CatalogProduct} from './catalog-model.ts';
type Filters={q?:string;page?:number;limit?:number;emirate?:string;category_id?:string};
export class ApiError extends Error{code:string;status:number;constructor(code:string,status=0){super(code);this.code=code;this.status=status}}
type Fetcher=typeof fetch;
export function createCatalogApi(config:CatalogConfig,fetcher:Fetcher=fetch){
 async function request<T>(path:string,lang:Language,validator:(v:unknown)=>v is T,list:boolean,filters:Filters,signal:AbortSignal):Promise<Envelope<T>>{
  const entries:[string,string][]=[['lang',lang]];
  if(list){
   const page=filters.page??1,limit=filters.limit??20;
   if(!Number.isInteger(page)||page<1||page>10000||!Number.isInteger(limit)||limit<1||limit>50)throw new ApiError('INVALID_INPUT',400);
   entries.push(['page',String(page)],['limit',String(limit)]);
   if(filters.q?.trim()){if(!validQuery(filters.q))throw new ApiError('INVALID_INPUT',400);entries.push(['q',filters.q.trim()])}
   if(filters.emirate){if(!Object.prototype.hasOwnProperty.call(emirateNames,filters.emirate))throw new ApiError('INVALID_INPUT',400);entries.push(['emirate',filters.emirate])}
   if(filters.category_id){if(!uuid(filters.category_id))throw new ApiError('INVALID_INPUT',400);entries.push(['category_id',filters.category_id])}
  }
  const url=config.url+path+'?'+entries.map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
  if(url.length>2048)throw new ApiError('INVALID_INPUT',400);
  let response:Response;
  try{response=await fetcher(url,{method:'GET',headers:{Accept:'application/json'},credentials:'omit',signal,redirect:'error'})}catch{throw new ApiError(signal.aborted?'REQUEST_TIMEOUT':'NETWORK_ERROR')}
  if(response.status===401||response.status===403)throw new ApiError('PREVIEW_AUTH_REQUIRED',response.status);
  if(!response.ok){
   throw new ApiError(response.status===404?(['/categories','/stores','/products'].includes(path)?'ENDPOINT_NOT_FOUND':'NOT_FOUND'):response.status===400?'INVALID_INPUT':response.status===405?'METHOD_NOT_ALLOWED':response.status===503?'SERVICE_UNAVAILABLE':'HTTP_ERROR',response.status);
  }
  if(!(response.headers.get('content-type')||'').toLowerCase().includes('application/json'))throw new ApiError('INVALID_RESPONSE',response.status);
  try{
   const envelope=parseEnvelope(await response.json(),validator,lang,list);
   if(list&&(envelope.meta.pagination?.page!==(filters.page??1)||envelope.meta.pagination?.limit!==(filters.limit??20)))throw new Error('INVALID_RESPONSE');
   return envelope;
  }catch{throw new ApiError('INVALID_RESPONSE',response.status)}
 }
 const checkId=(id:string)=>{if(!uuid(id))throw new ApiError('INVALID_INPUT',400);return id};
 return {
  categories:(lang:Language,filters:Pick<Filters,'page'|'limit'|'q'>,signal:AbortSignal)=>request<CatalogCategory[]>('/categories',lang,listOf(isCategory),true,{page:filters.page,limit:filters.limit,q:filters.q},signal),
  stores:(lang:Language,filters:Filters,signal:AbortSignal)=>request<CatalogStore[]>('/stores',lang,listOf(isStore),true,filters,signal),
  products:(lang:Language,filters:Filters,signal:AbortSignal)=>request<CatalogProduct[]>('/products',lang,listOf(isProduct),true,filters,signal),
  store:(lang:Language,id:string,signal:AbortSignal)=>request<CatalogStore>('/stores/'+checkId(id),lang,isStore,false,{},signal),
  product:(lang:Language,id:string,signal:AbortSignal)=>request<CatalogProduct>('/products/'+checkId(id),lang,isProduct,false,{},signal),
  storeProducts:(lang:Language,id:string,filters:Filters,signal:AbortSignal)=>request<CatalogProduct[]>('/stores/'+checkId(id)+'/products',lang,listOf(isProduct),true,filters,signal),
 };
}
