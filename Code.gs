const ORDER_HEADERS=['ID','Date','Customer','Phone','Type','Address','Items','Note','Total','Status'];
const MENU_ROWS=[
['burger-signature','Burger signature','Burgers','Pain potato, steak haché, cheddar et sauce maison.',850,'burger','TRUE'],
['double-smash','Double smash','Burgers','Deux steaks grillés, cheddar fondant et oignons.',1150,'burger','TRUE'],
['chicken-crispy','Chicken crispy','Burgers','Poulet croustillant, salade fraîche et sauce ranch.',900,'chicken','TRUE'],
['tacos-xl','Tacos XL','Tacos','Poulet, frites dorées et sauce fromagère.',1000,'wrap','TRUE'],
['sandwich-mechoui','Sandwich méchoui','Sandwichs','Viande tendre, crudités et sauce relevée.',750,'wrap','TRUE'],
['loaded-fries','Loaded fries','Sides','Frites, cheddar fondu et oignons croustillants.',550,'fries','TRUE'],
['nuggets-six','Nuggets x6','Sides','Poulet croustillant, sauce au choix.',500,'chicken','TRUE'],
['lemonade','Citronnade maison','Boissons','Citron frais, légère et désaltérante.',300,'drink','TRUE']
];
const EXTRAS={cheese:{name:'Cheddar supplémentaire',price:100},egg:{name:'Œuf',price:100},fries:{name:'Portion de frites',price:250},sauce:{name:'Sauce supplémentaire',price:50}};
function setup(){
 const ss=SpreadsheetApp.getActive();
 let orders=ss.getSheetByName('Orders');
 if(!orders){orders=ss.insertSheet('Orders');orders.appendRow(ORDER_HEADERS);}
 let menu=ss.getSheetByName('Menu');
 if(!menu){menu=ss.insertSheet('Menu');menu.appendRow(['ID','Name','Category','Description','Price','Kind','Available']);MENU_ROWS.forEach(r=>menu.appendRow(r));}
 if(!PropertiesService.getScriptProperties().getProperty('ADMIN_KEY'))PropertiesService.getScriptProperties().setProperty('ADMIN_KEY','CHANGE-THIS-TO-A-PRIVATE-KEY');
}
function doGet(e){
 const action=(e.parameter.action||'health').toLowerCase();
 if(action==='health')return output({ok:true,service:'Atelier Street orders'});
 if(action==='menu')return output({ok:true,items:getMenu()});
 if(action==='orders'){
  if(!authorized(e.parameter.key))return jsonp({ok:false,error:'Unauthorized'},e.parameter.callback);
  const sh=SpreadsheetApp.getActive().getSheetByName('Orders');
  const rows=sh&&sh.getLastRow()>1?sh.getDataRange().getValues().slice(1):[];
  const orders=rows.map(r=>Object.fromEntries(ORDER_HEADERS.map((h,i)=>[h,r[i]])));
  return jsonp({ok:true,orders},e.parameter.callback);
 }
 return output({ok:false,error:'Unknown action'});
}
function doPost(e){
 try{
  const d=JSON.parse((e.postData&&e.postData.contents)||'{}');
  if(d.action==='placeOrder')return output(placeOrder(d));
  if(d.action==='updateStatus'){
   if(!authorized(d.key))return output({ok:false,error:'Unauthorized'});
   const sh=SpreadsheetApp.getActive().getSheetByName('Orders');
   if(!sh)return output({ok:false,error:'Orders sheet missing'});
   const values=sh.getDataRange().getValues();
   for(let i=1;i<values.length;i++)if(values[i][0]===d.id){sh.getRange(i+1,10).setValue(d.status);return output({ok:true});}
   return output({ok:false,error:'Order not found'});
  }
  return output({ok:false,error:'Unknown action'});
 }catch(err){return output({ok:false,error:String(err)});}
}
function placeOrder(d){
 const customer=String(d.customer||'').trim(),phone=String(d.phone||'').trim();
 if(customer.length<2||phone.length<8)return {ok:false,error:'Customer details are incomplete'};
 if(!Array.isArray(d.items)||!d.items.length||d.items.length>30)return {ok:false,error:'Invalid order items'};
 const menu=getMenu(),byId={};menu.forEach(p=>byId[p.ID]=p);
 let total=0,lines=[];
 d.items.forEach(item=>{
  const p=byId[String(item.id||'')],qty=Math.floor(Number(item.qty));
  if(!p||p.Available!==true||qty<1||qty>30)throw new Error('Invalid or unavailable menu item');
  let extras=[],extraTotal=0;
  (Array.isArray(item.extras)?item.extras:[]).forEach(id=>{const x=EXTRAS[id];if(!x)throw new Error('Invalid extra');extras.push(x.name);extraTotal+=x.price;});
  total+=(Number(p.Price)+extraTotal)*qty;
  lines.push({name:p.Name,qty:qty,unitPrice:Number(p.Price),extras:extras});
 });
 const sh=SpreadsheetApp.getActive().getSheetByName('Orders');
 if(!sh)throw new Error('Run setup() before receiving orders');
 const id='AS-'+Utilities.getUuid().slice(0,8).toUpperCase();
 sh.appendRow([id,new Date(),customer,phone,String(d.type||'À emporter'),String(d.address||''),JSON.stringify(lines),String(d.note||''),total,'New']);
 return {ok:true,id:id,total:total};
}
function getMenu(){
 const sh=SpreadsheetApp.getActive().getSheetByName('Menu');
 if(!sh||sh.getLastRow()<2)return [];
 return sh.getDataRange().getValues().slice(1).map(r=>({ID:String(r[0]),Name:String(r[1]),Category:String(r[2]),Description:String(r[3]),Price:Number(r[4]),Kind:String(r[5]),Available:String(r[6]).toUpperCase()==='TRUE'}));
}
function authorized(key){
 const stored=PropertiesService.getScriptProperties().getProperty('ADMIN_KEY');
 return !!key&&!!stored&&stored!=='CHANGE-THIS-TO-A-PRIVATE-KEY'&&key===stored;
}
function output(data){return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);}
function jsonp(data,callback){
 if(!callback||!/^[a-zA-Z0-9_$]+$/.test(callback))return output(data);
 return ContentService.createTextOutput(callback+'('+JSON.stringify(data)+');').setMimeType(ContentService.MimeType.JAVASCRIPT);
}