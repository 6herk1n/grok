/* ================= Build FK (2026-12-15, Claude): AO-style bags =================
   Backpacks are real items now, like AO's: a backpack (kind 'bag') holds BAG_CAP (21) items and takes ONE slot wherever it is,
   in your pack or in the bank (per character since Build FQ; use ✉️ Mail to pass items to alts). That is how the bank holds far more
   than its 400 slots: store whole bags. Bags can't go inside bags.
   - Open a bag from your pack (Inventory → tap the bag → 🎒 Open, or ⋯ menu › 🎒 Backpacks): your pack and the bag side by side,
     tap an item to move it across. A bag in the bank can't be opened (AO), but its detail lists what's inside and the bank search
     finds a bag by what it holds; take it out to use it.
   - ✏️ Rename any bag (shown everywhere as its name); new bags are "Backpack", bought for BAG_COST¢ in the Backpacks window.
   - A bag with items in it can't be scrapped or equipped.
   - Old saves: game104's backpacks (P.bpk, up to 3 lists of 20) become bag items named "Backpack 1-3" with the same items, put in
     your pack (it may go over 24 for a moment: move a bag to the bank). P.bpk is emptied, so it happens once.
   Item shape: {id, kind:'bag', slot:'bag', name, cap, items:[], r:0, lvl:0 (no QL), value}. Contents go through migrateItem on load. */
const BAG_CAP=21,BAG_COST=1500;
const isBag=it=>!!(it&&it.kind==='bag');
function genBag(name,items){return {id:uid(),kind:'bag',slot:'bag',name:String(name||'Backpack').slice(0,24),cap:BAG_CAP,items:Array.isArray(items)?items:[],r:0,lvl:0,req:[],bonus:[],value:Math.round(BAG_COST/4)};}
{const _mi=migrateItem;migrateItem=function(it){if(it&&it.kind==='bag'){it.cap=BAG_CAP;it.slot='bag';it.req=[];it.bonus=[];it.r=0;it.lvl=0;delete it.ql;
  it.name=String(it.name||'Backpack').slice(0,24);it.items=(Array.isArray(it.items)?it.items:[]).map(x=>x&&x.kind==='bag'?null:migrateItem(x)).filter(Boolean).slice(0,BAG_CAP);return it;}return _mi.apply(this,arguments);};}
// old game104 backpacks -> bag items (once, when the character is normalised)
{const _nc=normalizeChar;normalizeChar=function(s){const r=_nc.apply(this,arguments);try{const old=r&&Array.isArray(r.bpk)?r.bpk:[];
  if(old.length){r.inv=r.inv||[];old.forEach((L,i)=>r.inv.push(genBag('Backpack '+(i+1),(L||[]).slice(0,BAG_CAP))));r.bpk=[];r._bagMig=old.length;}}catch(e){}return r;};}
const BAGS={id:null};
const packBags=()=>P.inv.filter(isBag);
function bagOf(id){return P.inv.find(x=>isBag(x)&&x.id===id)||null;}
function bagPutIn(bid,id){const B=bagOf(bid);if(!B)return false;const it=P.inv.find(x=>x.id===id);if(!it)return false;
  if(isBag(it)){warn('Bags can\'t go inside bags');return false;}if(isEquipped(it))return false;if(B.items.length>=B.cap){warn(B.name+' is full ('+B.cap+')');return false;}
  P.inv.splice(P.inv.indexOf(it),1);B.items.push(it);save();return true;}
function bagTakeOut(bid,id){const B=bagOf(bid);if(!B)return false;const i=B.items.findIndex(x=>x.id===id);if(i<0)return false;
  if(P.inv.length>=24){warn('Your pack is full');return false;}P.inv.push(B.items.splice(i,1)[0]);save();return true;}
function bagBuy(){if(P.credits<BAG_COST){warn('A backpack costs '+BAG_COST.toLocaleString()+'¢');return false;}if(P.inv.length>=24){warn('Your pack is full: make room for the backpack');return false;}
  P.credits-=BAG_COST;const B=genBag('Backpack',[]);P.inv.push(B);BAGS.id=B.id;SFX.coin();toast('🎒 New backpack (holds '+BAG_CAP+')');save();return true;}
function bagRename(bid){const B=bagOf(bid);if(!B){warn('Take the bag out of the bank to rename it');return false;}
  let n=null;try{n=prompt('Name this bag (e.g. Implants, Twink gear, QL 200 armour)',B.name);}catch(e){}if(n===null)return false;n=String(n).trim().slice(0,24);if(!n)n='Backpack';B.name=n;save();toast('🎒 Renamed: '+n);return true;}
function bagSortItems(bid){const B=bagOf(bid);if(!B)return;B.items.sort((a,b)=>String(itemType(a)).localeCompare(String(itemType(b)))||(b.ql||b.lvl||0)-(a.ql||a.lvl||0)||String(a.name).localeCompare(String(b.name)));save();}
// item text
{const _ic=icoOf;icoOf=function(it){return isBag(it)?'🎒':_ic.apply(this,arguments);};}
{const _it=itemType;itemType=function(it){return isBag(it)?'🎒 Backpack · '+(it.items||[]).length+'/'+(it.cap||BAG_CAP)+' items':_it.apply(this,arguments);};}
{const _il=itemLines;itemLines=function(it){if(!isBag(it))return _il.apply(this,arguments);const L=['Holds '+(it.cap||BAG_CAP)+' items · takes one slot in your pack or the bank'];
  const n=(it.items||[]).length;L.push(n?'Contains '+n+': '+it.items.slice(0,8).map(x=>x.name).join(', ')+(n>8?' …':''):'Empty');return L;};}
{const _tl=invcTile;invcTile=function(it,o){const h=_tl.apply(this,arguments);return isBag(it)?h.replace('</button>','<span class="iq">'+(it.items||[]).length+'/'+(it.cap||BAG_CAP)+'</span></button>'):h;};}
const bagTile=(it,act)=>invcTile(it,{}).replace('data-act="sel"','data-act="'+act+'"');
// inventory detail: Open / Rename for a bag in your pack; contents for any bag (also in the bank)
{const _cd=invcDetail;invcDetail=function(sel,base){let h=_cd.apply(this,arguments);try{if(isBag(sel)){const inPack=!!bagOf(sel.id);
  const b=inPack?`<button class="sbtn" data-act="bgopen" data-id="${esc(sel.id)}">🎒 Open</button><button class="sbtn alt" data-act="bgren" data-id="${esc(sel.id)}">✏️ Rename</button>`:'';
  const list=bagPeekHtml(sel);
  h=h.replace('<div class="btns">','<div class="ivcap">'+(inPack?'Inside ('+sel.items.length+'/'+sel.cap+'):':'Inside ('+sel.items.length+'/'+sel.cap+') · take it out of the bank to open it:')+'</div>'+list+'<div class="btns">'+b);}}catch(e){}return h;};}
// bank: a bag's detail lists what's inside; the bank search also finds a bag when something inside it matches
const bagPeekHtml=it=>(it.items||[]).length?`<div class="bgpeek">${it.items.map(x=>`<span style="color:${RAR[x.r]?RAR[x.r].c:'#ccc'}">${icoOf(x)} ${esc(x.name)}${stackN(x)>1?' ×'+stackN(x):''}</span>`).join('')}</div>`:'<div class="st" style="opacity:.7">Empty</div>';
{const _bd=bkDetail;bkDetail=function(B,base){let h=_bd.apply(this,arguments);try{const it=BKX.sel&&(B.items.find(x=>x.id===BKX.sel)||P.inv.find(x=>x.id===BKX.sel));
  if(isBag(it))h=h.replace('<div class="btns">','<div class="ivcap">Inside ('+it.items.length+'/'+(it.cap||BAG_CAP)+')'+(B.items.includes(it)?' · take it to your pack to open it':'')+':</div>'+bagPeekHtml(it)+'<div class="btns">');}catch(e){}return h;};}
{const _aq=bankApplyQ;bankApplyQ=function(){_aq.apply(this,arguments);const s=BK.q.trim().toLowerCase();if(!s)return;const B=loadBank();const all=[...P.inv,...B.items];
  pbody.querySelectorAll('.ivt[data-act="bksel"],.item[data-act="bdep"],.item[data-act="bwd"]').forEach(el=>{const it=all.find(x=>String(x.id)===el.dataset.id);
    if(isBag(it)&&(it.items||[]).some(x=>String(x.name).toLowerCase().includes(s)))el.style.display='';});};}
// guards
{const _eq=equip;equip=function(id){const it=P.inv.find(x=>x.id===id);if(isBag(it)){BAGS.id=it.id;openBags();return false;}return _eq.apply(this,arguments);};}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-act="junk"]');if(!b)return;const it=P&&P.inv&&P.inv.find(x=>String(x.id)===String(invSel));
  if(isBag(it)&&(it.items||[]).length){e.stopImmediatePropagation();e.preventDefault();warn('Empty the bag before scrapping it');}},true);
// the Backpacks window
function openBags(){const L=packBags();if(!L.find(x=>x.id===BAGS.id))BAGS.id=L[0]?L[0].id:null;const B=BAGS.id&&bagOf(BAGS.id);
  let h=`<div class="stats">Backpacks work like AO's: each holds <b>${BAG_CAP}</b> items and takes one slot in your pack or the bank. Open them from your pack; store whole bags in the bank to keep far more there (a bag in the bank can't be opened, but its details list what's inside).</div>`;
  h+=`<div class="btns" style="margin:6px 0"><button class="sbtn" data-act="bgbuy">🎒 Buy a backpack · ${BAG_COST.toLocaleString()}¢</button>${B?`<button class="sbtn alt" data-act="bgren" data-id="${esc(B.id)}">✏️ Rename</button><button class="sbtn alt" data-act="bgsort" data-id="${esc(B.id)}">↕ Sort</button>`:''}</div>`;
  if(!L.length){h+='<div class="stats" style="opacity:.8">No bags in your pack. Buy one above, or take one out of the bank.</div>';openPanel('🎒 BACKPACKS',h,'bags');return;}
  h+=`<div class="tabs" style="margin-top:4px;flex-wrap:wrap">${L.map(b=>`<button data-act="bgtab" data-id="${esc(b.id)}" class="${b.id===BAGS.id?'on':''}">🎒 ${esc(b.name)} (${b.items.length}/${b.cap})</button>`).join('')}</div>`;
  const pack=P.inv.filter(it=>!isBag(it)&&!isEquipped(it));
  h+=`<div class="cols"><div><div class="h4">Your pack (${P.inv.length}/24) · tap to put in</div><div class="bggrid">${pack.map(it=>bagTile(it,'bgin')).join('')||'<div style="opacity:.6">Nothing to put in</div>'}</div></div>`+
    `<div><div class="h4">${esc(B.name)} (${B.items.length}/${B.cap}) · tap to take out</div><div class="bggrid">${B.items.map(it=>bagTile(it,'bgout')).join('')||'<div style="opacity:.6">Empty</div>'}</div></div></div>`;
  openPanel('🎒 BACKPACKS',h,'bags');}
openBackpacks=openBags;
{const _s3=stage3Act;stage3Act=function(a,b){const D=b.dataset;
  if(a==='bgopen'){BAGS.id=D.id;openBags();return true;}if(a==='bgtab'){BAGS.id=D.id;openBags();return true;}if(a==='bgbuy'){bagBuy();openBags();return true;}
  if(a==='bgren'){const r=bagRename(D.id);if(panelOpen==='bags')openBags();else if(r)openInventory();return true;}if(a==='bgsort'){bagSortItems(D.id);openBags();return true;}
  if(a==='bgin'){bagPutIn(BAGS.id,D.id);openBags();return true;}if(a==='bgout'){bagTakeOut(BAGS.id,D.id);openBags();return true;}return _s3(a,b);};}
// one-time note after the old backpacks were turned into bags
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{if(P._bagMig){const n=P._bagMig;delete P._bagMig;setTimeout(()=>{try{
  log('🎒 <b>Backpacks are items now (AO style):</b> your '+n+' backpack'+(n>1?'s are':' is')+' in your pack with everything inside. Each holds '+BAG_CAP+' items and can go in the bank. Tap one → ✏️ Rename to name it.');
  toast('🎒 Your backpacks are now bag items in your pack');if(P.inv.length>24)warn('Your pack is over 24: put a bag in the bank');}catch(e){}},2500);save();}}catch(e){}return r;};}
(function(){const st=document.createElement('style');st.id='bagcss';st.textContent='.bgpeek{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:12px;margin:4px 0 6px;max-height:120px;overflow:auto}.bggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(54px,1fr));gap:6px}';document.head.appendChild(st);})();
function bagExports(){return {BAG_CAP,BAG_COST,isBag,genBag,packBags,bagOf,bagPutIn,bagTakeOut,bagBuy,bagRename,bagSortItems,openBags,BAGS};}
