/* ================= Build DL (2026-12-03): Disc Library, AO-style bank grid, Matrix Belt =================
   Disc Library: the bank keeps Weave Discs as counts per Weave in B.disc {wid:n}, inside the same dustreach_bank_v1 record, so
   Export and cloud backup carry it. Library discs use no bank slots. Opening the bank moves every non-mythic disc item out of
   B.items into the library, and storing a disc from the pack sends it there too. Mythic discs stay as bank items (they carry a flag).
   Bank grid: the Items tab shows bank and pack as icon grids (the Character window's tiles) with one detail box. Tap to select,
   or turn on ⚡ Quick to move an item with one tap. The 📀 Discs tab shows the library grouped by profession.
   Matrix Belt (AO's NCU belt + memory chips): P.mbelt = belt item or null; the belt carries its chips in it.chips (2-6 sockets by QL).
   Belt + chips add their 'mx' bonus to Matrix capacity (mxCapFor). Every trader sells a belt and two chips at your level;
   elites and bosses sometimes drop them. The belt sits in the Character window's gear doll, with its sockets underneath. */
const DL_SOCK_MAX=6;
const isBeltKind=it=>!!it&&(it.kind==='belt'||it.kind==='chip');
function dlQ(L){return clamp(Math.round(L*5),1,IMPQL_MAX());}
function beltSockets(ql){return Math.min(DL_SOCK_MAX,2+Math.floor((ql||1)/200));}
function dlRm(r){return 1+0.15*Math.min(4,rRank(r|0));}
function genBelt(ql,r){ql=clamp(Math.round(ql),1,IMPQL_MAX());if(r==null)r=rollRarity();r=clamp(r,0,3);const lvl=Math.max(1,Math.round(ql/5));
  return {id:uid(),kind:'belt',slot:'belt',ql,r,lvl,sockets:beltSockets(ql),chips:[],bonus:[{s:'mx',v:Math.round((2+ql/25)*dlRm(r))}],req:[{s:'level',v:lvl}],name:'QL '+ql+' Matrix Belt',value:Math.round(40+ql*2)};}
function genChip(ql,r){ql=clamp(Math.round(ql),1,IMPQL_MAX());if(r==null)r=rollRarity();r=clamp(r,0,3);const lvl=Math.max(1,Math.round(ql/5));
  return {id:uid(),kind:'chip',slot:'chip',ql,r,lvl,bonus:[{s:'mx',v:Math.round((1+ql/50)*dlRm(r))}],req:[{s:'level',v:lvl}],name:'QL '+ql+' Matrix Chip',value:Math.round(20+ql)};}
function bonusMx(it){return ((it&&it.bonus)||[]).reduce((a,b)=>a+(b&&b.s==='mx'?(+b.v||0):0),0);}
function chipsMx(b){return ((b&&b.chips)||[]).reduce((a,c)=>a+bonusMx(c),0);}
function beltMx(c){const b=c&&c.mbelt;return b?bonusMx(b)+chipsMx(b):0;}
function normMBelt(b){if(!b||typeof b!=='object'||b.kind!=='belt')return null;b.sockets=beltSockets(b.ql);b.chips=(Array.isArray(b.chips)?b.chips:[]).filter(c=>c&&c.kind==='chip').slice(0,b.sockets);return b;}
{const _m=mxCapFor;mxCapFor=function(c,st){return _m.apply(this,arguments)+beltMx(c);};}
{const _ff=futureFields;futureFields=function(s){s=s||{};return Object.assign(_ff.apply(this,arguments),{mbelt:normMBelt(s.mbelt)});};}
{const _ie=isEquipped;isEquipped=function(it){if(isBeltKind(it)){const b=P.mbelt;return !!b&&(b.id===it.id||(b.chips||[]).some(c=>c&&c.id===it.id));}return _ie.apply(this,arguments);};}
{const _fi=findItem;findItem=function(id){const r=_fi.apply(this,arguments);if(r||!id)return r;const b=P.mbelt;if(!b)return null;return b.id===id?b:((b.chips||[]).find(c=>c&&c.id===id)||null);};}
{const _ic=icoOf;icoOf=function(it){return it&&it.kind==='belt'?'🎗️':it&&it.kind==='chip'?'💾':_ic.apply(this,arguments);};}
{const _it=itemType;itemType=function(it){if(it&&it.kind==='belt')return '🎗️ Matrix Belt · '+(it.sockets||2)+' chip sockets';if(it&&it.kind==='chip')return '💾 Matrix Chip · fits a Matrix Belt';return _it.apply(this,arguments);};}
{const _il=itemLines;itemLines=function(it){if(!isBeltKind(it))return _il.apply(this,arguments);const L=(it.bonus||[]).map(fmtBonus);
  if(it.kind==='belt'){const n=(it.chips||[]).length;L.push('Chips '+n+'/'+(it.sockets||2)+(n?' (+'+chipsMx(it)+' Matrix)':''));}else L.push('Goes in a socket of the Matrix Belt you wear');return L;};}
{const _ld=lootDecide;lootDecide=function(it,f){if(isBeltKind(it))return (f||lootF())==='off'?'leave':'take';return _ld.apply(this,arguments);};}
{const _eq=equip;equip=function(id){const it=P.inv.find(x=>x.id===id);if(!isBeltKind(it))return _eq.apply(this,arguments);
  const miss=firstMiss(it);if(miss){warn('Need '+(miss.v-eff(miss.s))+' more '+STATN[miss.s]);return false;}
  if(it.kind==='belt'){P.inv.splice(P.inv.indexOf(it),1);if(P.mbelt)P.inv.push(P.mbelt);P.mbelt=normMBelt(it);}
  else{const b=P.mbelt;if(!b){warn('Wear a 🎗️ Matrix Belt first: chips go in its sockets');return false;}
    if(b.chips.length>=b.sockets){warn('All '+b.sockets+' belt sockets are full. Take a chip out first.');return false;}P.inv.splice(P.inv.indexOf(it),1);b.chips.push(it);}
  calcStats();SFX.loot();toast((it.kind==='belt'?'Wearing ':'Inserted ')+it.name+' · Matrix '+mxCap());save();return true;};}
{const _ue=unequip;unequip=function(id){const it=findItem(id);if(!isBeltKind(it))return _ue.apply(this,arguments);if(!isEquipped(it))return;
  if(P.inv.length>=24){warn('Inventory full');return;}
  if(it.kind==='belt')P.mbelt=null;else P.mbelt.chips=P.mbelt.chips.filter(c=>c.id!==it.id);P.inv.push(it);calcStats();toast('Took off '+it.name);save();};}
// a belt that still holds chips can't be scrapped (the chips would go with it)
pbody.addEventListener('click',e=>{const b=e.target.closest('[data-act="junk"]');if(!b)return;const it=P.inv.find(x=>String(x.id)===String(invSel));
  if(it&&it.kind==='belt'&&(it.chips||[]).length){e.stopImmediatePropagation();warn('This belt still holds '+it.chips.length+' chip'+(it.chips.length>1?'s':'')+'. Wear it and take them out first.');}},true);
/* ---- Character window: belt in the gear doll, chip sockets under the dolls ---- */
DOLL_G[2][2]='belt';
invcDoll=function(rows,imp){return `<div class="doll">${rows.map(r=>r.map(sl=>{if(!sl)return '<span></span>';
  if(sl==='belt'){const it=imp?null:P.mbelt;return it?invcTile(it,{lbl:'Belt'}):`<div class="ivt empty" title="Belt slot: wear a Matrix Belt for more Matrix"><span class="ii">🎗️</span><span class="il">Belt</span></div>`;}
  const it=imp?P.imps[sl]:P.eq[sl];const lbl=imp?IMPDEF[sl].n:SLOTN[sl];
  return it?invcTile(it,{lbl}):`<div class="ivt empty" title="Empty ${lbl} slot"><span class="ii">${imp?IMPDEF[sl].ic:SLOTICON[sl]}</span><span class="il">${lbl}</span></div>`;}).join('')).join('')}</div>`;};
{const _t=invcTile;invcTile=function(it,o){const h=_t.apply(this,arguments);return isBeltKind(it)?h.replace('<span class="iq">QL'+it.lvl*5+'</span>','<span class="iq">QL'+it.ql+'</span>'):h;};}
function beltStrip(){const b=P.mbelt,n=b?b.sockets:0;let cells='';
  for(let i=0;i<DL_SOCK_MAX;i++){const c=b&&b.chips[i];cells+=c?invcTile(c,{}):`<div class="ivt empty${i<n?'':' lockd'}" title="${i<n?'Empty chip socket':b?'A higher-QL belt has more sockets':'Wear a Matrix Belt'}"><span class="ii">${i<n?'💾':'🔒'}</span></div>`;}
  return `<div class="beltw"><div class="h4">🎗️ Matrix Belt <small>${b?'+'+beltMx(P)+' Matrix':'no belt worn'} · ◇ cap ${mxCap()}</small></div><div class="sockets">${cells}</div></div>`;}
{const _s=invcStrip;invcStrip=function(){return beltStrip()+_s.apply(this,arguments);};}
{const _d=invcDetail;invcDetail=function(sel,base){if(!isBeltKind(sel))return _d.apply(this,arguments);
  const eqd=isEquipped(sel),b=P.mbelt,miss=!eqd&&!reqMet(sel);const own=bonusMx(sel)+(sel.kind==='belt'?chipsMx(sel):0);
  const gain=eqd?-own:sel.kind==='belt'?own-beltMx(P):(b&&b.chips.length<b.sockets?own:0);
  const note=eqd?'Taking it off: '+(gain?'−'+Math.abs(gain)+' Matrix':'no change'):sel.kind==='chip'&&!b?'Wear a 🎗️ Matrix Belt to use chips.':sel.kind==='chip'&&b.chips.length>=b.sockets?'Your belt\'s '+b.sockets+' sockets are full.':
    (gain>0?'<span class="up">▲ +'+gain+' Matrix</span>':gain<0?'<span class="down">▼ −'+Math.abs(gain)+' Matrix</span>':'No Matrix change')+(sel.kind==='belt'?' · '+sel.sockets+' sockets':'');
  const btns=eqd?`<button class="sbtn alt" data-act="uneq">${sel.kind==='chip'?'Take out':'Take off'}</button>`:`<button class="sbtn${miss?' locked':''}" data-act="eq">${sel.kind==='chip'?'Insert in belt':'Wear belt'}</button><button class="sbtn alt" data-act="junk">Scrap</button>`;
  return `<div class="det ivdet"><b style="color:${RAR[sel.r].c}">${esc(sel.name)}</b> <span style="opacity:.75;font-size:12px">${esc(itemType(sel))}</span><div class="ivcap">${itemLines(sel).map(esc).join(' · ')}</div><div style="margin:4px 0">${note}</div>${miss?'<div class="down">✖ You can\'t use this yet.</div>':''}<div class="rqs">${reqChips(sel)}</div><div class="btns">${btns}</div><div class="ivcap">Matrix (◇) is the room your running buff Weaves take up. More Matrix lets you keep more buffs up at once.</div></div>`;};}
/* ---- traders sell belts and chips; elites and bosses drop them ---- */
{const _hs=hubStock;hubStock=function(list,L){_hs.apply(this,arguments);const q=dlQ(L);list.push(genBelt(q,rollRarity(10)),genChip(q,rollRarity(10)),genChip(Math.max(1,q-10),rollRarity(10)));};}
{const _ov=openVendor;openVendor=function(){const r=_ov.apply(this,arguments);try{if(vendTab==='buy'){const L=vendorStock.filter(isBeltKind);if(L.length){const g=[...pbody.querySelectorAll('.h4')].find(x=>x.textContent==='Gear');
  const h='<div class="h4" style="margin-top:10px">Matrix Belts &amp; Chips (more room for buffs)</div>'+L.map(it=>itemRow(it,`<span class="pr">${it.value*3}¢</span>`,false,'buy')).join('');if(g)g.insertAdjacentHTML('beforebegin',h);else pbody.insertAdjacentHTML('beforeend',h);}}}catch(e){}return r;};}
{const _ke=killEnemy;killEnemy=function(e){const was=!!(e&&e.dead);const r=_ke.apply(this,arguments);
  try{if(e&&!was&&e.dead&&!SIMP&&e.pos&&!e.vg){const big=!!(e.boss||e.isBoss||e.elite);if(Math.random()<(big?0.06:0.006)){const q=dlQ(clamp(e.lv||P.level,1,MAXLVL)),rr=rollRarity(big?20:5);dropLoot(e.pos.x+0.6,e.pos.z,Math.random()<0.3?genBelt(q,rr):genChip(q,rr));}}}catch(err){}return r;};}
/* ---- Disc Library ---- */
function normDisc(d){const o={};if(d&&typeof d==='object')for(const k in d){const n=Math.floor(+d[k]||0);if(n>0&&WEAVES[k])o[k]=Math.min(n,99999);}return o;}
{const _lb=loadBank;loadBank=function(){const B=_lb.apply(this,arguments);let raw=null;try{raw=JSON.parse(localStorage.getItem(BANK_KEY)||'null');}catch(e){}B.disc=normDisc(raw&&raw.disc);return B;};}
const dlLib=it=>isDisk(it)&&!it.mythic&&!!WEAVES[it.wid];
function dlMigrate(B){let n=0;B.items=B.items.filter(it=>{if(!dlLib(it))return true;B.disc[it.wid]=(B.disc[it.wid]||0)+stackN(it);n++;return false;});return n;}
function bankDiscIds(){try{const B=loadBank();return B.items.filter(x=>x&&x.kind==='disk').map(x=>x.wid).concat(Object.keys(B.disc));}catch(e){return [];}}
function dlStore(all){const B=loadBank();let n=0;for(const it of P.inv.slice()){if(!dlLib(it)||(!all&&diskUsable(it)))continue;B.disc[it.wid]=(B.disc[it.wid]||0)+stackN(it);P.inv.splice(P.inv.indexOf(it),1);n+=stackN(it);}
  writeBank(B);save();toast(n?'📀 Stored '+n+' disc'+(n===1?'':'s')+' in the Disc Library':all?'No discs in your pack':'No discs for other professions in your pack');return n;}
function dlTake(wid,n){const B=loadBank();const have=B.disc[wid]|0;n=Math.min(have,Math.max(1,n|0));if(!n)return false;const d=genDisk(wid);if(!d)return false;d.n=n;
  if(!invCan(d)){warn('Pack full');return false;}invAdd(d);B.disc[wid]=have-n;if(!B.disc[wid])delete B.disc[wid];writeBank(B);save();SFX.loot();return true;}
{const _bd=bankDeposit;bankDeposit=function(id){const it=P.inv.find(x=>x.id===id);if(!dlLib(it))return _bd.apply(this,arguments);
  const B=loadBank();B.disc[it.wid]=(B.disc[it.wid]||0)+stackN(it);P.inv.splice(P.inv.indexOf(it),1);writeBank(B);save();return true;};}
function dlKnownBy(wid){const out=[];try{for(const c of roster.chars){if(c.id===activeId)continue;if(Array.isArray(c.known)&&c.known.includes(wid))out.push(c.name);}}catch(e){}return out;}
/* ---- bank UI: grids for Items, the Discs tab ---- */
const BKX={sel:null,quick:false,dsel:null,dopen:{}};
function bkTile(it,w,base){const keep=invSel;invSel=BKX.sel;let h='';try{h=invcTile(it,{base});}finally{invSel=keep;}
  return h.replace('data-act="sel"','data-act="bksel" data-w="'+w+'"');}
function bkBar(B,t){const nd=Object.values(B.disc).reduce((a,n)=>a+n,0),nb=B.bag.reduce((a,o)=>a+o.n,0);
  const oth=P.inv.filter(it=>dlLib(it)&&!diskUsable(it)).reduce((a,it)=>a+stackN(it),0),allD=P.inv.filter(dlLib).reduce((a,it)=>a+stackN(it),0);
  let bar=`<div class="craftbar bankbar" id="bankBar"><div class="bkrow"><span class="cbi">🏦</span><span class="cbn"><b>Bank ${B.items.length}/${BANK_CAP}</b><small>Pack ${P.inv.length}/24 · 📀 ${nd} disc${nd===1?'':'s'} in the library (no slots) · ${B.credits}¢ · shared by all your characters</small></span>`;
  if(t==='items'){const ndup=typeof dupExtras==='function'?dupExtras(P.inv).length:0;if(ndup)bar+=`<button class="sbtn alt" data-act="bdupstore" id="bDupStore">Store duplicates (${ndup})</button>`;
    if(oth)bar+=`<button class="sbtn alt" data-act="dlstore" data-all="0" id="dlStoreO">📀 Store others' discs (${oth})</button>`;bar+=`<button class="sbtn" data-act="bjunk" id="bJunk">Store junk</button>`;}
  else if(t==='disc')bar+=`<button class="sbtn alt" data-act="dlstore" data-all="0" id="dlStoreO">Store others' discs (${oth})</button><button class="sbtn" data-act="dlstore" data-all="1" id="dlStoreA">Store all discs (${allD})</button>`;
  else if(t==='parts')bar+=`<button class="sbtn" data-act="bpall" id="bPall">Store all parts</button><button class="sbtn alt" data-act="bptake" id="bPtake">Take all</button>`;
  bar+=`</div><div class="tabs bktabs">${bkTabsList(B)}</div>`;return bar;}
function bkTabsList(B){const nd=Object.values(B.disc).reduce((a,n)=>a+n,0),nb=B.bag.reduce((a,o)=>a+o.n,0);
  return [['items','🎒 Items'],['disc','📀 Discs ('+nd+')'],['parts','🧰 Parts ('+nb+')'],['cr','¢ Credits']].map(([k,n])=>`<button data-act="ltab" data-t="${k}" class="${BK.tab===k?'on':''}">${n}</button>`).join('');}
function bkDetail(B,base){let it=null,w=null;if(BKX.sel){it=B.items.find(x=>x.id===BKX.sel);w='bank';if(!it){it=P.inv.find(x=>x.id===BKX.sel);w='pack';}}
  if(!it){BKX.sel=null;return `<div class="det ivhelp">Tap an item to see it${BKX.quick?'. <b>⚡ Quick is on</b>: a tap moves it straight across.':', then Take or Store. Turn on ⚡ Quick to move with one tap.'}<br><span class="vb up">▲</span> better · <span class="vb mix">◆</span> mixed · <span class="vb down">▼</span> worse · ✖ can't use yet</div>`;}
  const diff=invcCmpable(it)?invcDiff(it,base):null;const chips=diff?(diff.length?diff.sort((a,b)=>b.main-a.main).map(x=>`<span class="${x.d>0?'p':'m'}${x.main?' mn':''}">${x.d>0?'+':'−'}${Math.abs(x.d)} ${esc(x.n)}</span>`).join(''):'<span>No stat change</span>'):'';
  const ty=isImp(it)?'QL '+it.ql+' '+IMPDEF[it.slot].n+' implant':isDisk(it)?profName(it.prof)+' Weave Disk'+(it.mythic?' · mythic':''):it.kind==='gear'?'QL '+it.lvl*5+' '+esc(itemType(it)):esc(itemType(it));
  const btn=w==='bank'?`<button class="sbtn" data-act="bwd" data-id="${esc(String(it.id))}" id="bkTake">⬅ Take to pack</button>`:`<button class="sbtn" data-act="bdep" data-id="${esc(String(it.id))}" id="bkStore">Store in bank ➜</button>`;
  let more='';try{more=detailHtml(it).replace(/<div class="btns">[\s\S]*?<\/div>/,'');}catch(e){}
  return `<div class="det ivdet"><b style="color:${RAR[it.r]?RAR[it.r].c:'#ccc'}">${isLocked(it)?'🔒 ':''}${esc(it.name)}</b> <span style="opacity:.75;font-size:12px">${ty}${w==='bank'?' · in bank'+(B.tabs.length?' ('+esc(bankTabName(B,bankTabOf(B,it)))+')':''):' · in pack'}</span>${chips?`<div class="cmp">${chips}</div>`:''}<div class="rqs">${reqChips(it)}</div><div class="btns">${btn}</div><details class="ivmore"><summary>Full item info</summary>${more}</details></div>`;}
function bkItemsHtml(B){let base=null;try{base=statsFor(P);}catch(e){}
  const bk=bankSorted(bankFilter(B.items).filter(it=>BK.bt==='all'||bankTabOf(B,it)===BK.bt)),pk=bankSorted(bankFilter(P.inv));
  const bt=bk.map(it=>{let h=bkTile(it,'bank',base);if(BK.mv&&bankTabOf(B,it)===BK.mvTo)h=h.replace('class="ivt','class="ivt inmv');return h;}).join('');
  let pt=pk.map(it=>bkTile(it,'pack',base)).join('');if(BK.f==='all')for(let i=pk.length;i<24;i++)pt+='<div class="ivt empty"></div>';
  const fl=`<div class="bkrow bkf"><input id="bankQ" type="search" placeholder="Search name…" value="${esc(BK.q)}" autocomplete="off"><div class="chips">${BFILT.map(([k,n])=>`<button class="chip${BK.f===k?' on':''}" data-act="bflt" data-f="${k}">${n}</button>`).join('')}</div><div class="chips">${BSORT.map(([k,n])=>`<button class="chip${BK.sort===k?' on':''}" data-act="bsort" data-s="${k}">${n}</button>`).join('')}<button class="chip${BKX.quick?' on':''}" data-act="bkquick" id="bkQuick">⚡ Quick</button></div></div>`;
  return bankTabsHtml(B)+fl+`<div class="bkg"><div><div class="h4">${BK.mv?'Bank · tap to move into <b>'+esc(bankTabName(B,BK.mvTo))+'</b>':'Bank'} <small style="opacity:.7">${bk.length} shown</small></div><div class="pack bkgrid">${bt||'<div style="opacity:.6;grid-column:1/-1">'+(B.items.length?'No matches.':'Bank empty. Anything stored here can be taken by any of your characters.')+'</div>'}</div></div>
    <div>${bkDetail(B,base)}<div class="h4" style="margin-top:10px">Pack ${P.inv.length}/24</div><div class="pack">${pt||'<div style="opacity:.6;grid-column:1/-1">Nothing here.</div>'}</div></div></div>`;}
function dlTileH(wid,n,w){const W=WEAVES[wid];const r=W.rare?6:W.lvl>=7?3:W.lvl>=4?2:1;const kn=P.known.includes(wid),can=!kn&&(W.prof===P.prof||W.prof==='any');
  return `<button class="ivt${BKX.dsel===w+':'+wid?' sel':''}${can?' dlcan':''}" data-act="dlsel" data-wid="${esc(wid)}" data-w="${w}" style="--rc:${RAR[r].c}" title="${esc(W.name)}"><span class="ii">📀</span><span class="iq">L${W.lvl}</span>${n>1?`<span class="ik">×${n}</span>`:''}${kn?'<span class="xb" style="color:#6dff8a">✔</span>':''}</button>`;}
function dlDetail(B){const [w,wid]=String(BKX.dsel||'').split(/:(.*)/);const W=WEAVES[wid];const n=w==='lib'?(B.disc[wid]|0):P.inv.filter(it=>dlLib(it)&&it.wid===wid).reduce((a,it)=>a+stackN(it),0);
  if(!W||!n){BKX.dsel=null;return `<div class="det ivhelp">Tap a disc to see it. Discs here use no bank slots, and every character sees the whole library. <span style="color:#6dff8a">✔</span> = this character knows it · glowing = this character can learn it.</div>`;}
  const kn=P.known.includes(wid),mine=W.prof===P.prof||W.prof==='any',alts=dlKnownBy(wid);
  const st=kn?'<span class="up">✔ '+esc(P.name)+' knows this Weave</span>':mine?'<span class="up">You can learn this: take it and open the 📖 Weave Book</span>':'<span style="opacity:.85">For '+esc(profName(W.prof))+'s</span>';
  const btns=w==='lib'?`<button class="sbtn" data-act="dltake" data-wid="${esc(wid)}" data-n="1" id="dlTake1">⬅ Take 1</button>${n>1?`<button class="sbtn alt" data-act="dltake" data-wid="${esc(wid)}" data-n="${n}">Take all ${n}</button>`:''}`:`<button class="sbtn" data-act="dlput" data-wid="${esc(wid)}">Store ${n>1?'all '+n:''} ➜</button>`;
  return `<div class="det ivdet"><b>📀 ${esc(W.name)}</b> <span style="opacity:.75;font-size:12px">${esc(profName(W.prof))} · level ${diskLvlReq(W)}+ · ×${n} ${w==='lib'?'in library':'in pack'}</span><div class="ivcap">${esc(W.desc||'')}</div><div style="margin:4px 0">${st}${alts.length?' · <span style="opacity:.8">known by '+alts.map(esc).join(', ')+'</span>':''}</div><div class="btns">${btns}</div></div>`;}
function bkDiscHtml(B){const by={};for(const wid in B.disc){const p=WEAVES[wid].prof;(by[p]=by[p]||[]).push(wid);}
  const order=Object.keys(by).sort((a,b)=>(b===P.prof)-(a===P.prof)||(b==='any')-(a==='any')||String(profName(a)).localeCompare(String(profName(b))));
  const pk={};for(const it of P.inv)if(dlLib(it))pk[it.wid]=(pk[it.wid]||0)+stackN(it);
  let h=dlDetail(B);
  if(Object.keys(pk).length)h+=`<div class="h4" style="margin-top:10px">In your pack</div><div class="pack dlg">${Object.keys(pk).map(wid=>dlTileH(wid,pk[wid],'pack')).join('')}</div>`;
  if(!order.length)h+='<div style="opacity:.6;margin-top:10px">The Disc Library is empty. Discs you store go here and use no bank slots.</div>';
  for(const p of order){const L=by[p].sort((a,b)=>WEAVES[a].lvl-WEAVES[b].lvl||String(WEAVES[a].name).localeCompare(String(WEAVES[b].name)));const tot=L.reduce((a,w)=>a+B.disc[w],0);
    const open=BKX.dopen[p]!=null?BKX.dopen[p]:(p===P.prof||p==='any');
    h+=`<details class="dlgrp" data-p="${esc(p)}"${open?' open':''}><summary>${p===P.prof?'⭐ ':''}${esc(p==='any'?'Any profession':profName(p))} <small>${tot} disc${tot===1?'':'s'} · ${L.length} Weave${L.length===1?'':'s'}</small></summary><div class="pack dlg">${L.map(wid=>dlTileH(wid,B.disc[wid],'lib')).join('')}</div></details>`;}
  return h;}
{const _ob=openBank;openBank=function(tab){if(tab)BK.tab=tab;const t=BK.tab;
  const B=loadBank();const moved=dlMigrate(B);if(moved){writeBank(B);toast('📀 '+moved+' disc'+(moved===1?'':'s')+' moved to the Disc Library: '+moved+' bank slot'+(moved===1?'':'s')+' freed');}
  if(t!=='items'&&t!=='disc'){_ob.apply(this,arguments);const tb=pbody.querySelector('.bktabs');if(tb)tb.innerHTML=bkTabsList(B);const bb=pbody.querySelector('#bankBar small');if(bb)bb.textContent=`Pack ${P.inv.length}/24 · 📀 ${Object.values(B.disc).reduce((a,n)=>a+n,0)} discs in the library (no slots) · ${B.credits}¢ · shared by all your characters`;return;}
  const keep=panelOpen==='locker'&&BK.last===t?pbody.scrollTop:0;BK.last=t;
  const keepG=(pbody.querySelector('.bkgrid')||{}).scrollTop||0;
  openPanel('🏦 BANK',bkBar(B,t)+'</div>'+(t==='items'?bkItemsHtml(B):bkDiscHtml(B)),'locker');pbody.scrollTop=keep;const g=pbody.querySelector('.bkgrid');if(g&&keep)g.scrollTop=keepG;
  pbody.querySelectorAll('details.dlgrp').forEach(d=>d.addEventListener('toggle',()=>{BKX.dopen[d.dataset.p]=d.open;}));
  const q=$('#bankQ');if(q){q.addEventListener('input',()=>{BK.q=q.value;bankApplyQ();});q.addEventListener('keydown',e=>e.stopPropagation());bankApplyQ();}};}
{const _aq=bankApplyQ;bankApplyQ=function(){_aq.apply(this,arguments);const s=BK.q.trim().toLowerCase();const B=loadBank();const all=[...P.inv,...B.items];
  pbody.querySelectorAll('.ivt[data-act="bksel"]').forEach(el=>{const it=all.find(x=>String(x.id)===el.dataset.id);el.style.display=!s||(it&&String(it.name).toLowerCase().includes(s))?'':'none';});};}
{const _ba=bankAct;bankAct=function(a,b){const D=b.dataset;
  if(a==='bksel'){if(BK.mv&&D.w==='bank'){bankMoveItem(D.id);openBank();return true;}
    if(BKX.quick){if(D.w==='bank')bankWithdraw(D.id);else bankDeposit(D.id);openBank();return true;}BKX.sel=BKX.sel===D.id?null:D.id;openBank();return true;}
  if(a==='bkquick'){BKX.quick=!BKX.quick;openBank();return true;}
  if(a==='dlsel'){const k=D.w+':'+D.wid;BKX.dsel=BKX.dsel===k?null:k;openBank();return true;}
  if(a==='dltake'){dlTake(D.wid,+D.n);openBank();return true;}
  if(a==='dlput'){for(const it of P.inv.slice())if(dlLib(it)&&it.wid===D.wid)bankDeposit(it.id);openBank();return true;}
  if(a==='dlstore'){dlStore(D.all==='1');openBank();return true;}
  return _ba.apply(this,arguments);};}
(function(){if(document.getElementById('dlcss'))return;const st=document.createElement('style');st.id='dlcss';st.textContent=`
#panel.pw-locker .pbox{width:min(1020px,98vw)}
.bkg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;align-items:start;margin-top:6px}
.bkg .pack,.dlg{grid-template-columns:repeat(auto-fill,minmax(48px,1fr))}
.bkgrid{max-height:min(58vh,560px);overflow-y:auto;padding:6px 8px 6px 6px;border-radius:10px;background:rgba(0,0,0,.2)}
.ivt.inmv{box-shadow:0 0 0 2px #6dff8a}.ivt.dlcan{box-shadow:0 0 10px #6dff8a}
.dlg{display:grid;gap:6px}.dlg .ivt{aspect-ratio:1/1;height:auto}
.dlgrp{margin-top:8px;background:rgba(0,0,0,.18);border-radius:10px;padding:6px 8px}.dlgrp summary{cursor:pointer;font-weight:800;padding:4px 0}.dlgrp summary small{opacity:.7;font-weight:600}.dlgrp .dlg{margin-top:6px}
.beltw{margin-top:10px}.beltw .h4{margin:0 0 4px}.beltw small{opacity:.75;font-weight:600}
.sockets{display:grid;grid-template-columns:repeat(6,44px);grid-auto-rows:44px;gap:5px}.sockets .ivt .ii{font-size:19px}.ivt.lockd{opacity:.35}
@media (max-width:760px){.bkg{grid-template-columns:minmax(0,1fr)}.bkgrid{max-height:42vh}}
@media (max-height:480px){.bkgrid{max-height:52vh}.sockets{grid-template-columns:repeat(6,38px);grid-auto-rows:38px}}
`;document.head.appendChild(st);})();
{const _op=openPanel;openPanel=function(title,html,kind){_op.apply(this,arguments);$('#panel').classList.toggle('pw-locker',kind==='locker');};}
function dlExports(){return {genBelt,genChip,beltMx,beltSockets,normMBelt,bonusMx,dlMigrate,dlStore,dlTake,bankDiscIds,normDisc,BKX,DL_SOCK_MAX};}
