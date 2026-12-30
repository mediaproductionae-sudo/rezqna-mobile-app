export type Language='ar'|'en';
export type SignedImage={url:string;expires_at:string};
export type CatalogCategory={id:string;parent_id:string|null;slug:string;name:string;content_language:string};
export type CatalogStore={id:string;slug:string;name:string;description:string|null;content_language:string;emirate:string;area:string;category_id:string;logo:SignedImage|null;cover:SignedImage|null};
export type CatalogProduct={id:string;store_id:string;category_id:string;name:string;description:string|null;content_language:string;kind:string;price_minor:number;currency:'AED';available:boolean;main_image:SignedImage|null;images:{id:string;image:SignedImage|null;alt:string|null;sort_order:number}[]};
export type Pagination={page:number;limit:number;total:number;has_more:boolean};
export type Envelope<T>={data:T;meta:{version:'1';request_id:string;language:Language;pagination:Pagination|null;warnings:string[]};error:null};
export const emirateNames:Record<string,[string,string]>={abu_dhabi:['أبوظبي','Abu Dhabi'],dubai:['دبي','Dubai'],sharjah:['الشارقة','Sharjah'],ajman:['عجمان','Ajman'],umm_al_quwain:['أم القيوين','Umm Al Quwain'],ras_al_khaimah:['رأس الخيمة','Ras Al Khaimah'],fujairah:['الفجيرة','Fujairah']};
export const uuid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const string=(v:unknown):v is string=>typeof v==='string';
const nullableString=(v:unknown):v is string|null=>v===null||string(v);
const positiveInt=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0;
const schemaKeys=(v:Record<string,unknown>,keys:string[])=>Object.keys(v).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(v,k));
export function isImage(v:unknown):v is SignedImage|null {return v===null||object(v)&&schemaKeys(v,['url','expires_at'])&&string(v.url)&&/^https:\/\/[^\s/@]+(?:\/|$)/i.test(v.url)&&string(v.expires_at)&&Number.isFinite(Date.parse(v.expires_at))}
export const imageUri=(v:SignedImage|null|undefined,now=Date.now())=>v&&Date.parse(v.expires_at)>now+1000&&isImage(v)?v.url:undefined;
export const isCategory=(v:unknown):v is CatalogCategory=>object(v)&&schemaKeys(v,['id','parent_id','slug','name','content_language'])&&uuid(v.id)&&(v.parent_id===null||uuid(v.parent_id))&&string(v.slug)&&string(v.name)&&v.content_language==='ar';
export const isStore=(v:unknown):v is CatalogStore=>object(v)&&schemaKeys(v,['id','slug','name','description','content_language','emirate','area','category_id','logo','cover'])&&uuid(v.id)&&string(v.slug)&&string(v.name)&&nullableString(v.description)&&string(v.content_language)&&string(v.emirate)&&Object.prototype.hasOwnProperty.call(emirateNames,v.emirate)&&string(v.area)&&uuid(v.category_id)&&isImage(v.logo)&&isImage(v.cover);
const isGalleryItem=(v:unknown)=>object(v)&&schemaKeys(v,['id','image','alt','sort_order'])&&uuid(v.id)&&isImage(v.image)&&nullableString(v.alt)&&positiveInt(v.sort_order);
export const isProduct=(v:unknown):v is CatalogProduct=>object(v)&&schemaKeys(v,['id','store_id','category_id','name','description','content_language','kind','price_minor','currency','available','main_image','images'])&&uuid(v.id)&&uuid(v.store_id)&&uuid(v.category_id)&&string(v.name)&&nullableString(v.description)&&string(v.content_language)&&string(v.kind)&&positiveInt(v.price_minor)&&v.currency==='AED'&&typeof v.available==='boolean'&&isImage(v.main_image)&&Array.isArray(v.images)&&v.images.length<=8&&v.images.every(isGalleryItem);
export const isPagination=(v:unknown):v is Pagination=>object(v)&&positiveInt(v.page)&&v.page>=1&&v.page<=10000&&positiveInt(v.limit)&&v.limit>=1&&v.limit<=50&&positiveInt(v.total)&&typeof v.has_more==='boolean';
export function parseEnvelope<T>(raw:unknown,validate:(v:unknown)=>v is T,lang:Language,list:boolean):Envelope<T>{
 if(!object(raw)||raw.error!==null||!validate(raw.data)||!object(raw.meta)||raw.meta.version!=='1'||!uuid(raw.meta.request_id)||raw.meta.language!==lang||!Array.isArray(raw.meta.warnings)||!raw.meta.warnings.every(w=>w==='IMAGE_UNAVAILABLE')||(list?!isPagination(raw.meta.pagination):raw.meta.pagination!==null))throw new Error('INVALID_RESPONSE');
 return raw as Envelope<T>;
}
export const listOf=<T,>(validate:(v:unknown)=>v is T)=>(v:unknown):v is T[]=>Array.isArray(v)&&v.length<=50&&v.every(validate);
export const validQuery=(v:string)=>{const q=v.trim();return !q||([...q].length<=100&&/^[\p{L}\p{N}\p{M} '\-_]+$/u.test(q))};
