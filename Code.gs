const SHEET_ORDERS = 'Orders';
const SHEET_MENU = 'Menu';
function doGet(e){
  const action=(e.parameter.action||'health').toLowerCase();
  if(action==='health') return out({ok:true,service:'Ordering backend',version:1});
  const ss=SpreadsheetApp.getActive();
  if(action==='menu') return out({ok:true,items:readRows(ss.getSheetByName(SHEET_MENU))});
  if(action==='orders'){
    if(!authorized(e.parameter.key)) return out({ok:false,error:'Unauthorized'});
    return out({ok:true,orders:readRows(ss.getSheetByName(SHEET_ORDERS))});
  }
  return out({ok:false,error:'Unknown action'});
}
function doPost(e){
  const data=JSON.parse(e.postData.contents||'{}');
  const ss=SpreadsheetApp.getActive();
  if(data.action==='placeOrder'){
    const sh=ss.getSheetByName(SHEET_ORDERS)||ss.insertSheet(SHEET_ORDERS);
    if(sh.getLastRow()===0) sh.appendRow(['ID','Date','Customer','Phone','Type','Address','Items','Note','Total','Status']);
    const id='ORD-'+Utilities.getUuid().slice(0,8).toUpperCase();
    sh.appendRow([id,new Date(),data.customer||'',data.phone||'',data.type||'Pickup',data.address||'',JSON.stringify(data.items||[]),data.note||'',Number(data.total)||0,'New']);
    return out({ok:true,id});
  }
  if(data.action==='updateStatus'){
    if(!authorized(data.key)) return out({ok:false,error:'Unauthorized'});
    const sh=ss.getSheetByName(SHEET_ORDERS);
    const rows=sh.getDataRange().getValues();
    for(let i=1;i<rows.length;i++) if(rows[i][0]===data.id){sh.getRange(i+1,10).setValue(data.status);return out({ok:true});}
    return out({ok:false,error:'Order not found'});
  }
  return out({ok:false,error:'Unknown action'});
}
function setup(){
  const ss=SpreadsheetApp.getActive();
  if(!ss.getSheetByName(SHEET_ORDERS)){const s=ss.insertSheet(SHEET_ORDERS);s.appendRow(['ID','Date','Customer','Phone','Type','Address','Items','Note','Total','Status']);}
  if(!ss.getSheetByName(SHEET_MENU)){const s=ss.insertSheet(SHEET_MENU);s.appendRow(['Name','Category','Description','Price','Emoji','Available']);}
  PropertiesService.getScriptProperties().setProperty('ADMIN_KEY','CHANGE-THIS-TO-A-LONG-PRIVATE-PIN');
}
function authorized(key){return !!key && key===PropertiesService.getScriptProperties().getProperty('ADMIN_KEY') && key!=='CHANGE-THIS-TO-A-LONG-PRIVATE-PIN';}
function readRows(sh){if(!sh)return [];const v=sh.getDataRange().getValues();if(v.length<2)return [];const h=v.shift();return v.map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]])));}
function out(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
