import 'react-native-url-polyfill/auto';
import {createClient} from '@supabase/supabase-js';
import {mapCatalog,imagePaths,type StoreRow,type ProductRow,type ImageRow,type Catalog} from './catalog-model';
import type {CatalogConfig} from './catalog-config';

const PAGE=100,MAX=1000,IMAGE_CHUNK=50;
const chunks=<T,>(list:T[],n:number):T[][]=>Array.from({length:Math.ceil(list.length/n)},(_,i)=>list.slice(i*n,(i+1)*n));
type Result<T>={data:T[]|null;error:unknown};
async function readPages<T>(read:(start:number,end:number)=>PromiseLike<Result<T>>){
 const rows:T[]=[];
 for(let start=0;start<=MAX;start+=PAGE){
  const {data,error}=await read(start,start+PAGE-1);
  if(error||!Array.isArray(data))throw new Error('catalog_read_failed');
  rows.push(...data);
  if(rows.length>MAX)return {rows:rows.slice(0,MAX),limited:true};
  if(data.length<PAGE)return {rows,limited:false};
 }
 return {rows,limited:true};
}
export async function loadCatalog(config:CatalogConfig,signal:AbortSignal):Promise<Catalog>{
 const client=createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(input,init)=>fetch(input,{...init,signal})}});
 const [s,p]=await Promise.all([
  readPages<StoreRow>((a,b)=>client.from('stores').select('id,status,name_ar,description,emirate,original_language,categories(name_ar),store_translations(language,name,description,approved),logo_path,cover_path').eq('status','active').eq('store_translations.approved',true).order('id').range(a,b) as unknown as PromiseLike<Result<StoreRow>>),
  readPages<ProductRow>((a,b)=>client.from('products').select('id,store_id,status,name_ar,description,kind,price_minor,inventory_quantity,original_language,categories(name_ar),product_translations(language,name,description,approved)').eq('status','published').eq('product_translations.approved',true).order('id').range(a,b) as unknown as PromiseLike<Result<ProductRow>>)
 ]);
 const visible=mapCatalog(s.rows,p.rows,[]);
 const ids=visible.products.map(p=>p.id);
 const images:ImageRow[]=[];let imageUnavailable=false;
 for(const group of chunks(ids,IMAGE_CHUNK)){
  if(signal.aborted)throw new Error('aborted');
  const {data,error}=await client.from('product_images').select('product_id,object_path,sort_order,created_at').in('product_id',group).order('sort_order').order('created_at',{ascending:false}).order('id').limit(400);
  if(error)imageUnavailable=true;else if(data)images.push(...data as ImageRow[]);
 }
 const catalog=mapCatalog(s.rows,p.rows,images);
 const signed:Record<string,string>=Object.create(null);
 for(const group of chunks(imagePaths(catalog),IMAGE_CHUNK)){
  if(signal.aborted)throw new Error('aborted');
  // Read access to this private bucket only. Signing is not an upload or database mutation.
  const {data,error}=await client.storage.from('catalog-media').createSignedUrls(group,3600);
  if(error){imageUnavailable=true;continue}
  for(const v of data??[]){if(v.path&&group.includes(v.path)&&v.signedUrl?.startsWith(config.url+'/storage/v1/')&&!v.error)signed[v.path]=v.signedUrl;else imageUnavailable=true}
 }
 return {...catalog,signed,limited:s.limited||p.limited,imageUnavailable};
}
