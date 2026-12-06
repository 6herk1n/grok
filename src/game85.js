/* ================= Build DC2 (2026-12-06): bank slot filters =================
   Under the bank's type chips, a second row of chips filters by slot, with counts (bank + pack) and only the slots you actually have:
   - ⚔ Weapons: by weapon type (Rifles, Blades, Weave Decks...).
   - 🛡 Armour: by wear slot (Head, Chest, Hands, Legs, Feet, Neck, Back, Shoulders, Arms, Wrists, Fingers and the Weap-tab extras),
     using the Wear window's own labels (WLBL), with left/right pairs counted together.
   - 🧬 Implants: by implant slot (Eye, Head, Ear, Chest, Arms, Wrists, Waist, Hands, Legs, Feet) via IMPL.
   BK.sl holds the choice ('' = all); changing the type chip clears it. A bankFilter wrapper applies it, so Store junk, sorting, search,
   multi-select All and the tab counts all see the same filtered list. Nothing saved. */
BK.sl=BK.sl||'';
const SLF_PAIR={rshoulder:'shoulder',lshoulder:'shoulder',rarm:'arm',larm:'arm',rwrist:'wrist',lwrist:'wrist',rfinger:'finger',lfinger:'finger',util1:'util',util2:'util',util3:'util',hud1:'hud',hud2:'hud',hud3:'hud'};
const SLF_IPAIR={arms:'arm',larm:'arm',hands:'hand',lhand:'hand',rwrist:'wrist',lwrist:'wrist'};
function slfKey(it){if(!it)return '';const t=bankType(it);if(t==='weapon')return 'w:'+(it.wt||'?');if(t==='imp')return 'i:'+(SLF_IPAIR[it.slot]||it.slot);if(t==='armour')return 'a:'+(SLF_PAIR[it.slot]||it.slot);return '';}
function slfLabel(k){const [t,s]=k.split(':');
  if(t==='w')return (WTYPES[s]?WTYPES[s].ic+' '+WTYPES[s].n:s);
  if(t==='i'){const pair={arm:'Arms',hand:'Hands',wrist:'Wrists'};return pair[s]||(typeof IMPL==='object'&&IMPL[s])||(IMPDEF[s]&&IMPDEF[s].n)||s;}
  const pair={shoulder:'Shoulders',arm:'Arms',wrist:'Wrists',finger:'Fingers',util:'Utility',hud:'HUD'};if(pair[s])return pair[s];try{return WLBL(s);}catch(e){return SLOTN[s]||s;}}
{const _bf=bankFilter;bankFilter=function(L){const r=_bf(L);if(!BK.sl||!['weapon','armour','imp'].includes(BK.f))return r;return r.filter(it=>slfKey(it)===BK.sl);};}
function slfRow(){if(!['weapon','armour','imp'].includes(BK.f))return '';const B=loadBank();const cnt={};
  for(const it of [...B.items,...P.inv]){if(bankType(it)!==BK.f)continue;const k=slfKey(it);if(k)cnt[k]=(cnt[k]||0)+1;}
  const keys=Object.keys(cnt).sort((a,b)=>slfLabel(a).localeCompare(slfLabel(b)));if(!keys.length)return '';
  return `<div class="chips slfrow"><button class="chip${!BK.sl?' on':''}" data-act="bslf" data-k="">All ${BK.f==='weapon'?'weapons':BK.f==='imp'?'implants':'armour'}</button>${keys.map(k=>`<button class="chip${BK.sl===k?' on':''}" data-act="bslf" data-k="${esc(k)}">${esc(slfLabel(k))} <small>${cnt[k]}</small></button>`).join('')}</div>`;}
{const _ob=openBank;openBank=function(){_ob.apply(this,arguments);try{if(BK.tab!=='items')return;const f=pbody.querySelector('.bkf');if(f){const old=pbody.querySelector('.slfrow');if(old)old.remove();f.insertAdjacentHTML('afterend',slfRow());}}catch(e){}};}
{const _ba=bankAct;bankAct=function(a,b){if(a==='bflt')BK.sl='';if(a==='bslf'){BK.sl=b.dataset.k||'';openBank();return true;}return _ba.apply(this,arguments);};}
(function(){if(document.getElementById('slfcss'))return;const st=document.createElement('style');st.id='slfcss';st.textContent=`.slfrow{margin:2px 0 6px;gap:5px}.slfrow .chip{min-height:32px;padding:3px 9px;font-size:12px}.slfrow small{opacity:.7;margin-left:2px}`;document.head.appendChild(st);})();
function slfExports(){return {slfKey,slfLabel,slfRow};}
