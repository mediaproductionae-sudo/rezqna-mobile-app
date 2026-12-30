// Public read-only API. No Supabase keys, cookies or editor authentication.
export type CatalogConfig={url:string};
export function validateCatalogConfig(value?:string):CatalogConfig|null{
 const url=value?.trim().replace(/\/$/,'')??'';
 if(!/^https:\/\/(?:www\.rezqna\.ae|rezqna\.ae|rezqna\.lovable\.app|id-preview--[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.lovable\.app)\/api\/public\/v1$/i.test(url))return null;
 return {url};
}
export const catalogRequested=process.env.EXPO_PUBLIC_REZQNA_MODE==='catalog';
export const configuredCatalog=()=>validateCatalogConfig(process.env.EXPO_PUBLIC_REZQNA_API_URL);
