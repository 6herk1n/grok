/* ================= Build DB2 (2026-12-05): multi-select in the inventory and the bank =================
   A ☑ Select button over the pack grid (Character window) and over the bank grids turns on select mode: taps toggle a tick on tiles
   instead of opening them, and an action bar shows what you can do with the ticked items, all at once:
   - Inventory: 🗑 Scrap, 🏷 Mark junk, 🔒 Lock, 🔓 Unlock, plus All / None.
   - Bank: 🏦 Store (ticked pack items), ⬅ Take (ticked bank items, until the pack is full), 🗑 Scrap (ticked pack items), All / None.
     With bank tabs, a "to [tab]" picker (MSEL.tab, 0 = Unsorted) chooses where Store puts items, and 📁 Move re-files ticked bank items.
   Scrap never touches locked or equipped items, asks first (with the credit total and how many are Rare or better) and pays the
   normal scrap value. Equipped items and empty slots can't be ticked. A capture-phase click listener on #pbody takes the tile taps
   (the inventory's data-act="sel" and the bank's "bksel") while select mode is on; everything else works as before. Runtime only. */
const MSEL={on:false,sel:new Set(),where:null,tab:0};
function msReset(){MSEL.sel.clear();}
function msItems(){const B=loadBank();const out=[];for(const id of MSEL.sel){const p=P.inv.find(x=>String(x.id)===id);if(p){out.push({it:p,w:'pack'});continue;}const b=B.items.find(x=>String(x.id)===id);if(b)out.push({it:b,w:'bank'});}return out;}
function msBar(kind){const L=msItems(),np=L.filter(x=>x.w==='pack').length,nb=L.filter(x=>x.w==='bank').length,n=L.length;
  const btn=(act,label,dis,cls)=>`<button class="sbtn${cls?' '+cls:''}" data-act="${act}"${dis?' disabled':''}>${label}</button>`;
  let h=`<div class="msbar"><button class="sbtn ${MSEL.on?'':'alt '}mstog" data-act="mstog">☑ ${MSEL.on?'Done selecting':'Select'}</button>`;
  if(MSEL.on){h+=`<span class="mscount">${n} selected</span>`+btn('msall','All')+btn('msnone','None',!n,'alt');
    if(kind==='inv')h+=btn('msscrap','🗑 Scrap',!np,'alt')+btn('msjunk','🏷 Mark junk',!np,'alt')+btn('mslock','🔒 Lock',!np,'alt')+btn('msunlock','🔓 Unlock',!np,'alt');
    else{const B=loadBank();const tabs=B.tabs||[];if(tabs.length){if(MSEL.tab!==0&&!tabs.some(t=>t.id===MSEL.tab))MSEL.tab=0;
        h+=`<label class="mstab">to <select id="msTab"><option value="0"${!MSEL.tab?' selected':''}>Unsorted</option>${tabs.map(t=>`<option value="${t.id}"${MSEL.tab===t.id?' selected':''}>${esc(t.n)}</option>`).join('')}</select></label>`;}
      h+=btn('msstore','🏦 Store '+(np||''),!np)+(tabs.length?btn('msmove','📁 Move '+(nb||''),!nb,'alt'):'')+btn('mstake','⬅ Take '+(nb||''),!nb)+btn('msscrap','🗑 Scrap '+(np||''),!np,'alt');}}
  return h+'</div>';}
function msMark(){pbody.querySelectorAll('.ivt[data-id]').forEach(el=>el.classList.toggle('msel',MSEL.on&&MSEL.sel.has(el.dataset.id)));}
function msInject(kind){if(MSEL.where!==kind){MSEL.where=kind;MSEL.on=false;msReset();}
  const old=pbody.querySelector('.msbar');if(old)old.remove();
  const anchor=kind==='inv'?pbody.querySelector('.ichips'):pbody.querySelector('.bkg')||pbody.querySelector('.bkgrid');if(!anchor)return;
  anchor.insertAdjacentHTML(kind==='inv'?'afterend':'beforebegin',msBar(kind));msMark();msTabHook();}
function msTabHook(){const sel=pbody.querySelector('#msTab');if(sel)sel.addEventListener('change',()=>{MSEL.tab=+sel.value||0;});}
function msRefresh(){if(panelOpen==='inv')openInventory();else if(panelOpen==='locker')openBank();}
{const _oi=openInventory;openInventory=function(){_oi.apply(this,arguments);try{if(pbody.querySelector('.pack'))msInject('inv');}catch(e){}};}
{const _ob=openBank;openBank=function(){_ob.apply(this,arguments);try{if(BK.tab==='items')msInject('bank');}catch(e){}};}
// tile taps while selecting
pbody.addEventListener('click',e=>{if(!MSEL.on)return;const t=e.target.closest('.ivt[data-act="sel"],.ivt[data-act="bksel"]');if(!t)return;
  const id=t.dataset.id;if(!id)return;const inPackGrid=t.dataset.act==='bksel'||!!t.closest('.pack');if(!inPackGrid)return;
  const it=findItem(id);if(it&&isEquipped(it))return;e.stopImmediatePropagation();e.preventDefault();
  if(MSEL.sel.has(id))MSEL.sel.delete(id);else MSEL.sel.add(id);const bar=pbody.querySelector('.msbar');if(bar)bar.outerHTML=msBar(MSEL.where);msMark();msTabHook();},true);
function msScrap(){const L=msItems().filter(x=>x.w==='pack').map(x=>x.it);const ok=L.filter(it=>!isLocked(it)&&!isEquipped(it));const skip=L.length-ok.length;
  if(!ok.length){warn(skip?'🔒 All the selected items are locked':'Nothing to scrap');return;}
  const cr=ok.reduce((a,it)=>a+Math.ceil((it.value||0)/2)*stackN(it),0),rare=ok.filter(it=>rRank(it.r|0)>=2).length;
  if(!confirm('Scrap '+ok.length+' item'+(ok.length>1?'s':'')+' for '+cr+'¢?'+(rare?' '+rare+' of them are Rare or better.':'')+(skip?' '+skip+' locked item'+(skip>1?'s':'')+' will be kept.':'')+' This can\'t be undone.'))return;
  P.inv=P.inv.filter(it=>!ok.includes(it));P.credits+=cr;for(const it of ok)MSEL.sel.delete(String(it.id));if(invSel&&!findItem(invSel))invSel=null;SFX.coin();toast('🗑 Scrapped '+ok.length+' for '+cr+'¢'+(skip?' · kept '+skip+' locked':''));save();}
function msTabName(){const B=loadBank();const t=(B.tabs||[]).find(x=>x.id===MSEL.tab);return t?t.n:'Unsorted';}
function msSetTab(ids){const B=loadBank();const ok=MSEL.tab&&(B.tabs||[]).some(t=>t.id===MSEL.tab);let n=0;for(const it of B.items)if(ids.has(String(it.id))){if(ok)it.bt=MSEL.tab;else delete it.bt;n++;}writeBank(B);return n;}
function msStore(){let n=0;const done=new Set();for(const {it,w} of msItems()){if(w!=='pack'||isEquipped(it))continue;if(bankDeposit(it.id)){n++;done.add(String(it.id));MSEL.sel.delete(String(it.id));}else break;}
  if(done.size&&(loadBank().tabs||[]).length)msSetTab(done);if(n)toast('🏦 Stored '+n+((loadBank().tabs||[]).length?' in '+msTabName():''));}
function msMove(){const ids=new Set(msItems().filter(x=>x.w==='bank').map(x=>String(x.it.id)));const n=msSetTab(ids);if(n)toast('📁 Moved '+n+' to '+msTabName());}
function msTake(){let n=0;for(const {it,w} of msItems()){if(w!=='bank')continue;if(P.inv.length>=24){warn('Pack full: took '+n);break;}if(bankWithdraw(it.id)){n++;MSEL.sel.delete(String(it.id));}}if(n)toast('⬅ Took '+n);}
function msSet(f){let n=0;for(const {it,w} of msItems())if(w==='pack'&&(it.kind==='gear'||isImp(it))){f(it);n++;}save();toast(n+' item'+(n===1?'':'s')+' updated');}
{const _s3=stage3Act;stage3Act=function(a,b){if(!/^ms/.test(a))return _s3(a,b);
  if(a==='mstog'){MSEL.on=!MSEL.on;msReset();}
  else if(a==='msnone')msReset();
  else if(a==='msall'){const grid=MSEL.where==='inv'?'.pack .ivt[data-id]':'.ivt[data-act="bksel"][data-id]';pbody.querySelectorAll(grid).forEach(el=>{if(el.style.display==='none')return;const it=findItem(el.dataset.id);if(it&&isEquipped(it))return;MSEL.sel.add(el.dataset.id);});}
  else if(a==='msscrap')msScrap();else if(a==='msstore')msStore();else if(a==='msmove')msMove();else if(a==='mstake')msTake();
  else if(a==='msjunk')msSet(it=>{if(!isLocked(it)&&sellableKind(it))it.junk=true;});else if(a==='mslock')msSet(it=>{it.locked=true;it.junk=false;});else if(a==='msunlock')msSet(it=>{it.locked=false;});
  else return _s3(a,b);
  msRefresh();return true;};}
(function(){if(document.getElementById('mscss'))return;const st=document.createElement('style');st.id='mscss';st.textContent=`
.mstab{font-size:13px;font-weight:700;display:inline-flex;gap:4px;align-items:center}.mstab select{min-height:36px;border-radius:8px;background:rgba(0,0,0,.35);color:inherit;border:1px solid rgba(255,190,110,.35);padding:0 6px}
.msbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:4px 0 8px}.msbar .sbtn{min-height:36px;padding:4px 10px;font-size:13px}.mscount{font-weight:800;color:#5ff2ff;font-size:13px}
.ivt.msel{box-shadow:0 0 0 3px #5ff2ff;}.ivt.msel::after{content:'✔';position:absolute;right:2px;bottom:1px;font-size:13px;font-weight:900;color:#5ff2ff;text-shadow:0 1px 2px #000}
`;document.head.appendChild(st);})();
function msExports(){return {MSEL,msItems,msScrap,msStore,msTake};}
