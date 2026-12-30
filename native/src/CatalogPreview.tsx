import React,{useCallback,useEffect,useState} from 'react';
import {ActivityIndicator,BackHandler,Image,Pressable,ScrollView,TextInput,View,useWindowDimensions} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {StatusBar} from 'expo-status-bar';
import {colors as C,type Lang} from './model';
import {Button,Icon,Txt,logo,heritage,styles as S} from './ui';
import {configuredCatalog} from './catalog-config';
import {loadCatalog} from './catalog-api';
import {categoryNames,emirateNames,filterCatalog,localized,type Catalog,type CatalogProduct,type CatalogStore} from './catalog-model';

type Screen={kind:'home'|'browse'|'stores'}|{kind:'product'|'store';id:string};
export default function CatalogPreview({initialLang='ar'}:{initialLang?:Lang}){
 const [lang,setLang]=useState<Lang>(initialLang),[screen,setScreen]=useState<Screen>({kind:'home'}),[history,setHistory]=useState<Screen[]>([]),[catalog,setCatalog]=useState<Catalog|null>(null),[phase,setPhase]=useState<'loading'|'ready'|'error'|'config'>('loading'),[reload,setReload]=useState(0),[query,setQuery]=useState(''),[area,setArea]=useState(''),[category,setCategory]=useState(''),[photo,setPhoto]=useState(0);
 const {width}=useWindowDimensions(),ar=lang==='ar',t=(a:string,b:string)=>ar?a:b;
 const row={flexDirection:ar?'row-reverse' as const:'row' as const,alignItems:'center' as const,gap:10};
 const go=(v:Screen)=>{setHistory(h=>[...h,screen]);setScreen(v);setPhoto(0)};
 const back=useCallback(()=>{setScreen(history.at(-1)??{kind:'home'});setHistory(h=>h.slice(0,-1));setPhoto(0)},[history]);
 useEffect(()=>{const sub=BackHandler.addEventListener('hardwareBackPress',()=>{if(screen.kind==='home'&&!history.length)return false;back();return true});return()=>sub.remove()},[screen.kind,history.length,back]);
 const refresh=useCallback(()=>setReload(x=>x+1),[]);
 useEffect(()=>{
  const config=configuredCatalog();
  if(!config){setCatalog(null);setPhase('config');return}
  const controller=new AbortController();let active=true;setPhase('loading');setCatalog(null);
  const timeout=setTimeout(()=>controller.abort(),45000);
  loadCatalog(config,controller.signal).then(c=>{if(active){setCatalog(c);setPhase('ready')}}).catch(()=>{if(active)setPhase('error')}).finally(()=>clearTimeout(timeout));
  return()=>{active=false;clearTimeout(timeout);controller.abort()};
 },[reload]);
 useEffect(()=>{if(phase!=='ready')return;const timer=setTimeout(refresh,45*60*1000);return()=>clearTimeout(timer)},[phase,refresh]);
 const txt=(value:React.ReactNode,bold=false,style?:any)=><Txt lang={lang} bold={bold} style={style}>{value}</Txt>;
 const heading=(a:string,b:string)=>txt(t(a,b),true,{fontSize:23,lineHeight:36});
 const note=(a:string,b:string)=> <View style={[S.card,{backgroundColor:'#FFF7E5'}]}>{txt(t(a,b),false,{color:C.muted})}</View>;
 const title=(c:CatalogStore|CatalogProduct)=>localized(c,lang).name;
 const categoryLabel=(cat:string)=>ar?cat:categoryNames[cat]||cat;
 const location=(e:string)=>emirateNames[e]?.[ar?0:1]||e;
 const money=(p:CatalogProduct)=>(p.priceMinor/100).toFixed(2)+' '+t('د.إ','AED');
 const image=(path:string,height:number)=> <RemoteImage key={path} uri={catalog?.signed[path]} height={height} lang={lang}/>;
 const home=()=>{setHistory([]);setScreen({kind:'home'});setQuery('');setCategory('');setArea('');setPhoto(0)};
 const all=()=>{setQuery('');setCategory('');setArea('');go({kind:'browse'})};
 const search=<View style={[S.card,row,{padding:5}]}><Icon name="search" color={C.green}/><TextInput value={query} onChangeText={setQuery} onSubmitEditing={()=>screen.kind==='browse'?undefined:go({kind:'browse'})} placeholder={t('ابحث عن منتج أو متجر','Search products and stores')} placeholderTextColor={C.muted} returnKeyType="search" style={{flex:1,fontFamily:'Cairo',padding:9,color:C.ink,textAlign:ar?'right':'left'}}/></View>;
 const filtered=catalog?filterCatalog(catalog,query,area,category,lang):[];
 const chip=(id:string,label:string,active:boolean,onPress:()=>void)=><Pressable key={id} accessibilityRole="button" accessibilityState={{selected:active}} onPress={onPress} style={{paddingVertical:8,paddingHorizontal:14,borderWidth:1,borderColor:active?C.green:C.line,borderRadius:22,backgroundColor:active?'#E3F4EE':'white'}}>{txt(label,active)}</Pressable>;
 const productCard=(p:CatalogProduct)=><Pressable key={p.id} accessibilityRole="button" onPress={()=>go({kind:'product',id:p.id})} style={{width:width>=650?'31%':'48%',backgroundColor:'white',borderRadius:14,borderWidth:1,borderColor:C.line,padding:8,gap:6}}>{image(p.imagePaths[0]||'',width>=650?145:125)}{txt(title(p),true)}{txt(title(catalog!.stores.find(s=>s.id===p.storeId)!),false,S.muted)}{txt(money(p),true,{color:C.berry,fontSize:17})}</Pressable>;
 const grid=(items:CatalogProduct[])=>items.length?<View style={[row,{alignItems:'stretch',flexWrap:'wrap',justifyContent:'space-between',gap:8}]}>{items.map(productCard)}</View>:note('لا توجد منتجات مطابقة.','No matching products.');
 const storeCard=(s:CatalogStore)=><Pressable key={s.id} style={[S.card,row]} onPress={()=>go({kind:'store',id:s.id})}><View style={{width:65}}>{image(s.logoPath||s.coverPath,65)}</View><View style={{flex:1}}>{txt(title(s),true)}{txt(location(s.emirate),false,S.muted)}</View><Icon name="arrow" color={C.green}/></Pressable>;
 let body:React.ReactNode;
 if(phase==='loading')body=<View style={{padding:30,gap:15}}><ActivityIndicator color={C.green} size="large"/>{txt(t('جاري قراءة الكتالوج…','Loading catalog…'),true,{textAlign:'center'})}</View>;
 else if(phase==='config')body=note('لا يوجد إعداد Staging صالح. ضع رابط مشروع Supabase ومفتاح publishable أو anon فقط في ملف .env المحلي. لا تستخدم service_role.','No valid staging configuration. Set the Supabase URL and publishable or anon key in the local .env. Never use service_role.');
 else if(phase==='error')body=<>{note('تعذّر الاتصال أو قراءة الكتالوج. تحقق من الرابط والصلاحيات والشبكة. لم تُعرض بيانات وهمية بدلاً منها.','Catalog connection/read failed. Check the URL, permissions and network. No demo data was substituted.') }<Button label={t('إعادة المحاولة','Retry')} onPress={refresh}/></>;
 else if(catalog){
 const categories=[...new Set(catalog.products.map(p=>p.category).filter(Boolean))];
 switch(screen.kind){
 case 'home':body=<>{search}<View style={[S.card,{backgroundColor:C.paper}]}>{heading('من بيوت الإمارات،','From UAE homes,')}{txt(t('إلى قلب بيتك.','To your heart.'),true,{fontSize:28,color:C.berry})}<Image source={heritage} resizeMode="contain" style={{width:'100%',height:260}}/><View style={[S.card,row]}><Icon name="leaf" color={C.green}/><View style={{flex:1}}>{txt(t('أشياء تصنع الفرق','Things that make a difference'),true)}{txt(t('صُنعت بشغف، واختيرت بعناية','Made with passion, chosen with care'),false,S.muted)}</View></View><Button label={t('اكتشف رزقنا','Explore Rezqna')} onPress={all} color={C.berry}/></View>{heading('لكل شغف مكان','Find your passion')}<View style={[row,{flexWrap:'wrap'}]}>{categories.map(c=>chip(c,categoryLabel(c),false,()=>{setCategory(c);setArea('');setQuery('');go({kind:'browse'})}))}</View>{heading('المنتجات المنشورة','Published products')}{grid(catalog.products.slice(0,6))}<Button label={t('عرض جميع المنتجات','View all products')} onPress={all} outline/>{heading('متاجر من بلادي','Local stores')}{catalog.stores.slice(0,5).map(storeCard)}</>;break;
 case 'browse':body=<>{heading('المنتجات والخدمات','Products & services')}{search}<ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={row}>{chip('all',t('كل التصنيفات','All categories'),!category,()=>setCategory(''))}{categories.map(c=>chip(c,categoryLabel(c),category===c,()=>setCategory(c)))}</ScrollView><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={row}>{chip('all',t('كل الإمارات','All emirates'),!area,()=>setArea(''))}{Object.keys(emirateNames).map(e=>chip(e,location(e),area===e,()=>setArea(e)))}</ScrollView>{txt(t('عدد النتائج: ','Results: ')+filtered.length,false,S.muted)}{grid(filtered)}</>;break;
 case 'stores':body=<>{heading('المتاجر النشطة','Active stores')}{catalog.stores.length?catalog.stores.map(storeCard):note('لا توجد متاجر نشطة.','No active stores.')}</>;break;
 case 'store':{const s=catalog.stores.find(v=>v.id===screen.id);body=s?<>{image(s.coverPath||s.logoPath,220)}{txt(title(s),true,{fontSize:25})}{txt(location(s.emirate))}{txt(localized(s,lang).description)}{heading('منتجات المتجر','Store products')}{grid(catalog.products.filter(p=>p.storeId===s.id))}</>:note('المتجر غير متاح.','Store unavailable.');break}
 case 'product':{const p=catalog.products.find(v=>v.id===screen.id);const s=p?catalog.stores.find(x=>x.id===p.storeId):undefined;body=p?<>{image(p.imagePaths[photo]||'',275)}{p.imagePaths.length>1&&<ScrollView horizontal contentContainerStyle={row}>{p.imagePaths.map((path,i)=><Pressable key={path} onPress={()=>setPhoto(i)} accessibilityRole="button" accessibilityLabel={t('صورة ','Image ')+(i+1)} accessibilityState={{selected:photo===i}} style={{width:69,borderWidth:photo===i?2:1,borderRadius:12,borderColor:photo===i?C.green:C.line,padding:2}}>{image(path,64)}</Pressable>)}</ScrollView>}{txt(title(p),true,{fontSize:24})}{txt(money(p),true,{fontSize:25,color:C.berry})}{txt(p.kind==='service'?t('خدمة','Service'):p.stock>0?t('متوفر','In stock'):t('نفد المخزون','Out of stock'),true,{color:C.green})}{txt(localized(p,lang).description)}{s&&storeCard(s)}{note('معاينة للقراءة فقط. الشراء وتسجيل الحساب غير مفعّلين.','Read-only preview. Checkout and accounts are disabled.')}</>:note('المنتج غير متاح.','Product unavailable.');break}
 }
 }
 return <SafeAreaView style={{flex:1,backgroundColor:C.paper}}><StatusBar style="dark"/><View style={{backgroundColor:C.green,padding:4}}>{txt(t('كتالوج Staging · قراءة فقط','Staging catalog · read only'),true,{textAlign:'center',color:'white',fontSize:12})}</View><View style={[row,{justifyContent:'space-between',padding:8,backgroundColor:'white'}]}><Pressable accessibilityLabel={t('رجوع','Back')} onPress={back} style={S.iconButton}><Icon name="back"/></Pressable><Pressable onPress={home} accessibilityLabel={t('الرئيسية','Home')}><Image source={logo} style={{width:75,height:55}} resizeMode="contain"/></Pressable><Pressable onPress={()=>setLang(ar?'en':'ar')} style={S.iconButton} accessibilityLabel={t('اللغة','Language')}><Icon name="language"/></Pressable></View><ScrollView key={screen.kind+('id'in screen?screen.id:'')} style={{width:'100%',maxWidth:820,alignSelf:'center'}} keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:15,gap:12,paddingBottom:26}}>{catalog?.limited&&note('المعاينة محدودة بأول 1000 نتيجة؛ سنضيف التحميل التدريجي.','Preview limited to the first 1,000 results; pagination UI is planned.')}{catalog?.imageUnavailable&&note('تعذّر تحميل بعض الصور. يمكنك إعادة تحميل الكتالوج.','Some images could not load. Refresh the catalog to retry.')}{body}</ScrollView><View style={[row,{backgroundColor:'white',borderTopWidth:1,borderColor:C.line,justifyContent:'space-around',paddingVertical:8}]}>{([{icon:'home',a:'الرئيسية',b:'Home',fn:home},{icon:'grid',a:'المنتجات',b:'Products',fn:all},{icon:'shop',a:'المتاجر',b:'Stores',fn:()=>go({kind:'stores'})},{icon:'clock',a:'تحديث',b:'Refresh',fn:refresh}]).map(v=><Pressable key={v.icon} onPress={v.fn} style={{flex:1,alignItems:'center',gap:2}} accessibilityRole="button"><Icon name={v.icon} color={C.green}/>{txt(t(v.a,v.b),true,{fontSize:11,textAlign:'center'})}</Pressable>)}</View></SafeAreaView>
}
function RemoteImage({uri,height,lang}:{uri?:string;height:number;lang:Lang}){const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[uri]);return <View style={{height,width:'100%',borderRadius:12,backgroundColor:'#F0E9E1',overflow:'hidden',alignItems:'center',justifyContent:'center'}}>{uri&&!failed?<Image source={{uri}} style={{width:'100%',height:'100%'}} resizeMode="cover" onError={()=>setFailed(true)}/>:<><Icon name="bag" size={25} color={C.muted}/><Txt lang={lang} style={{fontSize:10,color:C.muted,textAlign:'center'}}>{lang==='ar'?'الصورة غير متاحة':'Image unavailable'}</Txt></>}</View>}
