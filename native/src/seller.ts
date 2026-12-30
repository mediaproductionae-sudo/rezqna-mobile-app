import {categories,products,type Product} from './model.ts';
export type SellerProduct=Product & {description:string};
export type Draft={ar:string;en:string;price:string;stock:string;cat:string;description:string};
export type SellerStatus='new'|'accepted'|'preparing'|'ready'|'delivered';
export type SellerOrder={id:string;status:SellerStatus;lines:{nameAr:string;nameEn:string;price:number;qty:number}[]};
export const initialSellerCatalog=():SellerProduct[]=>products.filter(p=>p.store===0).map(p=>({...p,description:''}));
export const initialSellerOrders=():SellerOrder[]=>[
 {id:'RZQ-1047',status:'new',lines:[{nameAr:'طقم قهوة يدوي',nameEn:'Handmade coffee set',price:85,qty:2}]},
 {id:'RZQ-1046',status:'delivered',lines:[{nameAr:'سلة نخيل تراثية',nameEn:'Palm leaf basket',price:65,qty:2}]}
];
export const makeDraft=(p?:SellerProduct):Draft=>({ar:p?.ar??'',en:p?.en??'',price:p?String(p.price):'',stock:p?String(p.stock):'0',cat:p?.cat??'craft',description:p?.description??''});
export const validDraft=(d:Draft)=>!!d.ar.trim()&&!!d.en.trim()&&d.price.trim()!==''&&Number.isFinite(Number(d.price))&&Number(d.price)>0&&Number(d.price)<=100000&&Math.round(Number(d.price)*100)/100===Number(d.price)&&d.stock.trim()!==''&&Number.isInteger(Number(d.stock))&&Number(d.stock)>=0&&Number(d.stock)<=100000&&categories.some(c=>c.id===d.cat);
export function saveSellerProduct(items:SellerProduct[],id:number|undefined,d:Draft):SellerProduct[]{
 if(!validDraft(d))return items;
 const existing=items.find(p=>p.id===id);
 if(id!==undefined&&!existing)return items;
 const prod:SellerProduct={id:existing?.id??Math.max(100,...items.map(p=>p.id))+1,ar:d.ar.trim(),en:d.en.trim(),price:Number(d.price),stock:Number(d.stock),cat:d.cat,description:d.description.trim(),store:0,photo:existing?.photo??1};
 return existing?items.map(p=>p.id===id?prod:p):[...items,prod];
}
export const setStock=(items:SellerProduct[],id:number,delta:number)=>items.map(p=>p.id===id?{...p,stock:Math.min(100000,Math.max(0,p.stock+Math.trunc(delta)))}:p);
export const nextStatus=(s:SellerStatus):SellerStatus|undefined=>({new:'accepted',accepted:'preparing',preparing:'ready',ready:'delivered',delivered:undefined} as const)[s];
export const orderAmounts=(o:SellerOrder)=>{const gross=o.lines.reduce((s,l)=>s+Math.round(l.price*100)*l.qty,0);const fee=o.lines.reduce((s,l)=>s+Math.round(Math.round(l.price*100)*l.qty*5/100),0);return {gross:gross/100,fee:fee/100,net:(gross-fee)/100}};
export const earnings=(orders:SellerOrder[])=>{const completed=orders.filter(o=>o.status==='delivered').map(orderAmounts);return completed.reduce((a,o)=>({gross:Math.round((a.gross+o.gross)*100)/100,fee:Math.round((a.fee+o.fee)*100)/100,net:Math.round((a.net+o.net)*100)/100}),{gross:0,fee:0,net:0})};
