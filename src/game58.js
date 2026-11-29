/* ================= Build CN (2026-11-29): duplicate gear in the bank + upgrade sort =================
   Gear and implants never stack (every piece rolls its own name, rarity and bonuses, and later carries a glyph, a lock or an OE
   state), so duplicates are handled in the views instead, with no change to saved data:
   - dupKey(it): items that look and work exactly the same (kind, name, slot, rarity, level/QL, damage, armour, weapon type, family,
     set, bonuses, glyph) share a key.
   - Bank column: copies with the same key collapse into the first row with a ×N badge; "▾ N more" expands them (BK.dupOpen).
   - Bank bar: "Store duplicates" banks every extra copy in the pack (one of each stays in the pack).
   - Trader Sell tab: "Sell duplicates" sells the extra copies in the pack after a confirm (one of each stays; locked and equipped
     items are never sold).
   - Bank sort "▲ Upgrades": upgrades for the character you're on first, then mixed, then the rest (invcVerdict from game56). */
function dupKey(it){if(!it||!(it.kind==='gear'||isImp(it)))return null;
  const bon=(it.bonus||[]).map(b=>b.s+':'+b.v).sort().join(',');
  return [it.kind,it.name,it.slot,it.r,it.lvl|0,it.ql|0,it.dmg|0,it.armor|0,it.wt||'',it.fam||'',it.set||'',it.uniq||'',bon,it.gly?it.gly.k+it.gly.t:''].join('|');}
// extra copies in a list: every item after the first with the same key
function dupExtras(L,ok){const seen=new Set(),out=[];for(const it of L){const k=dupKey(it);if(!k)continue;if(seen.has(k)){if(!ok||ok(it))out.push(it);}else seen.add(k);}return out;}
BK.dupOpen=BK.dupOpen||{};
BSORT.push(['up','▲ Upgrades']);
{const _bs=bankSorted;bankSorted=function(L){if(BK.sort!=='up')return _bs(L);let base=null;try{base=statsFor(P);}catch(e){}
  const rank=it=>{if(!invcCmpable(it))return 4;if(!reqMet(it))return 3;const v=invcVerdict(invcDiff(it,base));return v==='up'?0:v==='mix'?1:2;};
  const a=L.map((it,i)=>({it,i,r:rank(it)}));a.sort((x,y)=>(x.r-y.r)||(y.i-x.i));return a.map(o=>o.it);};}
function bankDupGroup(){const B=loadBank();const g={};
  for(const el of pbody.querySelectorAll('.item[data-act="bwd"]')){const it=B.items.find(x=>x.id===el.dataset.id);const k=dupKey(it);if(!k)continue;(g[k]=g[k]||[]).push(el);}
  for(const k in g){const L=g[k];if(L.length<2)continue;const el=L[0],nm=el.querySelector('.nm');if(nm&&!nm.querySelector('.dupn'))nm.insertAdjacentHTML('beforeend',` <b class="dupn">×${L.length}</b>`);
    const tg=document.createElement('button');tg.className='sbtn alt duptog';tg.dataset.act='bdupx';tg.dataset.k=k;tg.textContent=BK.dupOpen[k]?'▴ Hide copies':'▾ '+(L.length-1)+' more';el.insertAdjacentElement('afterend',tg);
    let at=tg;for(const d of L.slice(1)){d.dataset.dk=k;d.classList.add('bkdup');if(!BK.dupOpen[k])d.style.display='none';at.insertAdjacentElement('afterend',d);at=d;}}}
{const _ob=openBank;openBank=function(tab){_ob(tab);if(BK.tab!=='items')return;
  const nd=dupExtras(P.inv).length;const jb=$('#bJunk');if(jb&&nd)jb.insertAdjacentHTML('beforebegin',`<button class="sbtn alt" data-act="bdupstore" id="bDupStore">Store duplicates (${nd})</button>`);
  bankDupGroup();};}
{const _aq=bankApplyQ;bankApplyQ=function(){_aq();if(BK.q.trim())return;pbody.querySelectorAll('.item.bkdup').forEach(el=>{if(!BK.dupOpen[el.dataset.dk])el.style.display='none';});};}
function bankStoreDups(){const B=loadBank();let n=0,full=false;for(const it of dupExtras(P.inv)){if(B.items.length>=BANK_CAP){full=true;break;}bankDepositTab(B,it);B.items.push(it);P.inv.splice(P.inv.indexOf(it),1);n++;}
  writeBank(B);save();if(full)warn('Bank full ('+BANK_CAP+')');toast(n?'🏦 Stored '+n+' duplicate'+(n===1?'':'s'):'No duplicates in your pack');return n;}
const sellDupOk=it=>!isLocked(it)&&!isEquipped(it);
function sellDupList(){return dupExtras(P.inv,sellDupOk);}
function sellDups(){const L=sellDupList();if(!L.length){toast('No duplicates to sell');return 0;}const c=L.reduce((a,it)=>a+it.value*stackN(it),0);
  if(!confirm('Sell '+L.length+' duplicate'+(L.length>1?'s':'')+' for '+c+'¢? One of each stays in your pack. Locked items are kept.'))return 0;
  P.inv=P.inv.filter(it=>!L.includes(it));P.credits+=c;SFX.coin();toast('Sold '+L.length+' duplicate'+(L.length>1?'s':'')+' for '+c+'¢');log('Sold '+L.length+' duplicate'+(L.length>1?'s':'')+' for <b style="color:#ffc85a">'+c+'¢</b>');if(invSel&&!findItem(invSel))invSel=null;save();return L.length;}
{const _ov=openVendor;openVendor=function(){_ov();if(vendTab!=='sell')return;const L=sellDupList();if(!L.length)return;const c=L.reduce((a,it)=>a+it.value*stackN(it),0);
  const sj=pbody.querySelector('.sjbtn');const html=`<button class="sbtn alt" data-act="selldup" id="bSellDup" title="Sell the extra copies (one of each stays)">Sell duplicates (${L.length} · ${c}¢)</button>`;
  if(sj)sj.insertAdjacentHTML('beforebegin',html);else{const t=pbody.querySelector('.tabs');if(t)t.insertAdjacentHTML('afterend',html);}};}
{const _s3=stage3Act;stage3Act=function(a,b){
  if(a==='bdupx'){const k=b.dataset.k;BK.dupOpen[k]=!BK.dupOpen[k];openBank();return true;}
  if(a==='bdupstore'){bankStoreDups();openBank();return true;}
  if(a==='selldup'){sellDups();openVendor();return true;}
  return _s3(a,b);};}
(function(){if(document.getElementById('dupcss'))return;const st=document.createElement('style');st.id='dupcss';
  st.textContent='.dupn{color:#ffc85a;font-weight:900;margin-left:4px}.duptog{display:block;width:100%;min-height:30px;margin:-2px 0 8px;padding:4px 10px;font-size:12px}.item.bkdup{margin-left:14px;width:calc(100% - 14px)}';document.head.appendChild(st);})();
function dupExports(){return {dupKey,dupExtras,bankStoreDups,sellDupList,sellDups};}
