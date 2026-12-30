export type Translation={language:string;name:string|null;description:string|null;approved:boolean};
export type CategoryRef={name_ar:string|null}|null;
export type StoreRow={id:string;status:string;name_ar:string;description:string|null;emirate:string;original_language:string|null;categories:CategoryRef;store_translations:Translation[]|null;logo_path:string|null;cover_path:string|null};
export type ProductRow={id:string;store_id:string;status:string;name_ar:string;description:string|null;kind:string;price_minor:number;inventory_quantity:number|null;original_language:string|null;categories:CategoryRef;product_translations:Translation[]|null};
export type ImageRow={product_id:string;object_path:string;sort_order:number;created_at:string};
export type Content={name:string;description:string;originalLanguage:string;translations:Translation[]};
export type CatalogStore=Content&{id:string;emirate:string;category:string;logoPath:string;coverPath:string};
export type CatalogProduct=Content&{id:string;storeId:string;category:string;kind:string;priceMinor:number;stock:number;imagePaths:string[]};
export type Catalog={stores:CatalogStore[];products:CatalogProduct[];signed:Record<string,string>;limited:boolean;imageUnavailable:boolean};
export const emirateNames:Record<string,[string,string]>={abu_dhabi:['أبوظبي','Abu Dhabi'],dubai:['دبي','Dubai'],sharjah:['الشارقة','Sharjah'],ajman:['عجمان','Ajman'],umm_al_quwain:['أم القيوين','Umm Al Quwain'],ras_al_khaimah:['رأس الخيمة','Ras Al Khaimah'],fujairah:['الفجيرة','Fujairah']};
export const categoryNames:Record<string,string>={'مذاقات منزلية':'Home food','حرف وفنون':'Crafts','عطور وبخور':'Fragrance','أزياء وإكسسوارات':'Fashion','البيت والديكور':'Home decor'};
export const uuid=(s:unknown):s is string=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export const text=(s:unknown)=>typeof s==='string'?s:'';
const safePaths=(paths:unknown[])=>[...new Set(paths.filter((p):p is string=>typeof p==='string'&&p.length>0&&p.length<=1024&&!p.startsWith('/')&&!p.includes('\\')&&!p.includes(':')&&!p.split('/').some(x=>x===''||x==='.'||x==='..')))];
function content(r:{name_ar:string;description:string|null;original_language:string|null},translations:Translation[]|null):Content {
 return {name:text(r.name_ar),description:text(r.description),originalLanguage:r.original_language||'ar',translations:Array.isArray(translations)?translations.filter(t=>t?.approved===true&&['ar','en'].includes(t.language)):[]};
}
export function localized(c:Content,lang:'ar'|'en'){
 const tr=c.translations.find(t=>t.language===lang&&t.approved===true);
 return {name:text(tr?.name).trim()||c.name,description:text(tr?.description).trim()||c.description};
}
export function mapCatalog(stores:StoreRow[],products:ProductRow[],images:ImageRow[]):Pick<Catalog,'stores'|'products'> {
 const active=stores.filter(s=>uuid(s.id)&&s.status==='active'&&text(s.name_ar).trim()).map(s=>({...content(s,s.store_translations),id:s.id,emirate:text(s.emirate),category:text(s.categories?.name_ar),logoPath:safePaths([s.logo_path])[0]||'',coverPath:safePaths([s.cover_path])[0]||''}));
 const storeIds=new Set(active.map(s=>s.id));
 const ready=products.filter(p=>uuid(p.id)&&p.status==='published'&&storeIds.has(p.store_id)&&text(p.name_ar).trim()&&Number.isSafeInteger(p.price_minor)&&p.price_minor>=0&&['product','service'].includes(p.kind)).map(p=>({...content(p,p.product_translations),id:p.id,storeId:p.store_id,category:text(p.categories?.name_ar),kind:p.kind,priceMinor:p.price_minor,stock:Number.isSafeInteger(p.inventory_quantity)&&Number(p.inventory_quantity)>=0?Number(p.inventory_quantity):0,imagePaths:safePaths(images.filter(i=>i.product_id===p.id).map(i=>i.object_path)).slice(0,8)}));
 return {stores:active,products:ready};
}
export const imagePaths=(c:Pick<Catalog,'stores'|'products'>)=>safePaths([...c.stores.flatMap(s=>[s.logoPath,s.coverPath]),...c.products.flatMap(p=>p.imagePaths)]);
export function filterCatalog(c:Pick<Catalog,'stores'|'products'>,q:string,emirate:string,category:string,lang:'ar'|'en'){
 const needle=q.trim().toLowerCase(),storeMap=new Map(c.stores.map(s=>[s.id,s]));
 return c.products.filter(p=>{const s=storeMap.get(p.storeId);return !!s&&(!emirate||s.emirate===emirate)&&(!category||p.category===category)&&(!needle||[localized(p,lang).name,p.name,localized(s,lang).name,s.name,p.category].join(' ').toLowerCase().includes(needle))});
}
