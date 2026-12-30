export type Lang = 'ar' | 'en';
export type Page = 'home'|'categories'|'stores'|'store'|'product'|'favorites'|'cart'|'account'|'accountType'|'register'|'login'|'verify'|'address'|'delivery'|'checkout'|'success'|'orders'|'track'|'apply'|'pending'|'seller'|'settings'|'support'|'terms'|'privacy'|'notifications'|'profile'|'welcome'|'reset'|'review'|'return'|'docs'|'products'|'edit'|'inventory'|'sellerorders'|'sellerorder'|'finance'|'payouts';
export type Product = {id:number; ar:string; en:string; price:number; photo:number; cat:string; store:number; stock:number};
export const colors={ink:'#372031',berry:'#B73049',teal:'#00BDA5',green:'#00786B',gold:'#FFD336',muted:'#655E63',paper:'#FAF7F2',line:'#E8DFDF',white:'#FFFFFF',seller:'#008655'};
export const categories = [
 {id:'food',ar:'مذاقات منزلية',en:'Home food',icon:'food',bg:'#FFF0DA',fg:'#A96516'},
 {id:'craft',ar:'حرف وفنون',en:'Crafts',icon:'sparkles',bg:'#E3F6EF',fg:'#00786B'},
 {id:'perfume',ar:'عطور وبخور',en:'Fragrance',icon:'perfume',bg:'#F1E7EE',fg:'#783F65'},
 {id:'fashion',ar:'أزياء وإكسسوارات',en:'Fashion',icon:'shirt',bg:'#FDE7EC',fg:'#B73049'},
 {id:'home',ar:'البيت والديكور',en:'Home decor',icon:'lamp',bg:'#FFF4CF',fg:'#886210'}
] as const;
export const products:Product[]=[
 {id:1,ar:'طقم قهوة يدوي',en:'Handmade coffee set',price:85,cat:'craft',photo:1,stock:12,store:0},
 {id:2,ar:'لقيمات إماراتية',en:'Emirati luqaimat',price:45,cat:'food',photo:2,stock:20,store:1},
 {id:3,ar:'سلة نخيل تراثية',en:'Palm leaf basket',price:65,cat:'home',photo:3,stock:8,store:0},
 {id:4,ar:'مبخرة نحاسية',en:'Brass incense burner',price:110,cat:'perfume',photo:4,stock:10,store:2},
 {id:5,ar:'أقراط يدوية',en:'Handmade earrings',price:95,cat:'fashion',photo:5,stock:7,store:2}
];
export const stores=[{ar:'دار الحرف',en:'Dar Al Hiraf',areaAr:'أبوظبي',areaEn:'Abu Dhabi',photo:3},{ar:'مذاقات البيت',en:'Home Flavours',areaAr:'دبي',areaEn:'Dubai',photo:2},{ar:'عبق الدار',en:'Home Fragrance',areaAr:'الشارقة',areaEn:'Sharjah',photo:4}];
export const emirates=[['أبوظبي','Abu Dhabi'],['دبي','Dubai'],['الشارقة','Sharjah'],['عجمان','Ajman'],['أم القيوين','Umm Al Quwain'],['رأس الخيمة','Ras Al Khaimah'],['الفجيرة','Fujairah']] as const;
export type Cart=Record<number,number>;
export type Order={id:string; items:Cart; total:number};
export const quantity=(cart:Cart,id:number,delta:number):Cart=>{const p=products.find(x=>x.id===id);if(!p)return cart;const n=Math.min(p.stock,Math.max(0,(cart[id]||0)+delta));const result={...cart};if(n)result[id]=n;else delete result[id];return result};
export const subtotal=(cart:Cart)=>products.reduce((sum,p)=>sum+p.price*(cart[p.id]||0),0);
export const units=(cart:Cart)=>Object.values(cart).reduce((a,b)=>a+b,0);
export const commission=(price:number,units:number)=>Math.round(price*units*5)/100;
