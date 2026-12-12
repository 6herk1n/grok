/* ================= Build DH2 (2026-12-12): black world map fix + empty implant slots that explain themselves =================
   1. World map going black (waypoints still drawn): the terrain picture (MAP.base) and the explored overlay (MAP.fog) are offscreen
      canvases built once and reused. iOS/iPadOS Safari quietly wipes offscreen canvases under memory pressure or after the app is
      backgrounded, so drawImage drew nothing over the dark background. Now: a drawMap wrapper checks the base once a second (one pixel;
      the terrain picture is fully opaque, so a transparent pixel means it was wiped) and rebuilds it; both canvases are also dropped
      when a 2D context is lost (contextlost) and whenever the page comes back to the foreground, and the overlay is rebuilt each
      time the map opens.
   2. Implants: every implant is made for one slot (like AO: a Right Hand implant never fits the Left Hand), but tapping an empty
      slot in Character → Impl did nothing, so it looked like the game refused. Now an empty implant slot is tappable: it selects the
      best implant in your bag that fits that slot (its card then shows Install), or says which implant the slot takes and what
      implants you do have, by slot. */
const MAPG={chk:0,open:false};
function mapgDrop(){MAP.base=null;MAP.fogDirty=true;MAP.dirty=true;}
function mapgWatch(c){if(!c||c._mg)return c;c._mg=1;try{c.addEventListener('contextlost',mapgDrop);}catch(e){}return c;}
function mapgCheck(){const b=MAP.base;if(!b)return;try{const x=b.getContext('2d');const n=b.width>>1;const d=x.getImageData(n,n,1,1).data;if(d[3]===0)mapgDrop();}catch(e){mapgDrop();}}
{const _dm=drawMap;drawMap=function(){const now=performance.now();
  if(!MAPG.open&&MAP.open){MAPG.open=true;MAP.fogDirty=true;mapgCheck();MAPG.chk=now;}else if(!MAP.open)MAPG.open=false;
  if(now-MAPG.chk>1000){MAPG.chk=now;mapgCheck();}
  const r=_dm.apply(this,arguments);mapgWatch(MAP.base);mapgWatch(MAP.fog);return r;};}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)mapgDrop();});
window.addEventListener('pageshow',()=>mapgDrop());
/* ---- empty implant slots ---- */
const impSlotName=sl=>(typeof IMPL==='object'&&IMPL[sl])||(IMPDEF[sl]&&IMPDEF[sl].n)||sl;
{const _wc=wearCell;wearCell=function(tab,sl){if(tab!=='impl'||!sl||P.imps[sl])return _wc.apply(this,arguments);
  const fit=P.inv.filter(it=>isImp(it)&&it.slot===sl).length,l=impSlotName(sl),ic=(IMPDEF[sl]&&IMPDEF[sl].ic)||'▫️';
  return `<button class="ivt empty${fit?' impfit':''}" data-act="wimp" data-s="${sl}" title="${esc(fit?'Tap to pick a '+l+' implant from your bag':'Empty '+l+' slot: tap to see what fits')}"><span class="ii">${ic}</span><span class="il">${esc(l)}</span>${fit?'<span class="impn">'+fit+'</span>':''}</button>`;};}
function impSlotTap(sl){const l=impSlotName(sl);const fit=P.inv.filter(it=>isImp(it)&&it.slot===sl).sort((a,b)=>(reqMet(b)?1:0)-(reqMet(a)?1:0)||(b.ql||0)-(a.ql||0));
  if(fit.length){invSel=fit[0].id;openInventory();toast('🧬 '+(fit.length>1?fit.length+' '+l+' implants in your bag: best one selected':l+' implant selected')+(reqMet(fit[0])?'. Tap Install':'. You don\'t meet its requirements yet'));return;}
  const other=P.inv.filter(isImp);const by={};for(const it of other){const n=impSlotName(it.slot);by[n]=(by[n]||0)+1;}
  const have=Object.keys(by).map(n=>n+(by[n]>1?' ×'+by[n]:'')).join(', ');
  warn('No '+l+' implant in your bag. Like AO, each implant fits one slot only'+(have?' (you have: '+have+')':'')+'. '+l+' implants drop from enemies and are sold at implant vendors.');}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='wimp'){impSlotTap(b.dataset.s);return true;}return _s3(a,b);};}
(function(){if(document.getElementById('impcss'))return;const st=document.createElement('style');st.id='impcss';st.textContent=`button.ivt.empty{cursor:pointer;font:inherit;color:inherit}
.ivt.impfit{border-color:#4affd2!important;box-shadow:0 0 0 2px rgba(74,255,210,.35) inset}.ivt .impn{position:absolute;right:3px;top:2px;font-size:11px;font-weight:900;color:#4affd2}`;document.head.appendChild(st);})();
function dh2Exports(){return {mapgCheck,mapgDrop,MAPG,impSlotTap,impSlotName,get MAP(){return MAP;}};}
