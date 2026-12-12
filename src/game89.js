/* ================= Build DI2 (2026-12-12): paired armour and rings fit either side =================
   Shoulders, arms, wrists and rings come as Right/Left items with identical names and stat pools (game79 XSL), but each item only
   fitted the side it dropped for, so a second Right Shoulder couldn't go on an empty Left Shoulder. In AO most of these were
   wearable on either side, so now (implants stay slot-specific, like AO; weapons stay in the Right Hand, the Left Hand takes
   off-hand items):
   - Equip: if the item's own side is taken and the other side is empty, it goes on the empty side (it.slot flips; the item then
     shows as Left/Right accordingly). If both are taken it replaces its own side, as before.
   - Tapping an empty paired slot in Character → Cloth selects the best matching piece in your bag (either side) and remembers that
     side, so Equip puts it there (GSD.want). Empty paired slots get the same cyan outline + count as implant slots.
   - Upgrade arrows (invcSwap wrapper) compare a piece against the side it would actually go to, so a piece for an empty side shows ▲. */
const GEAR_SIDES={rshoulder:'lshoulder',lshoulder:'rshoulder',rarm:'larm',larm:'rarm',rwrist:'lwrist',lwrist:'rwrist',rfinger:'lfinger',lfinger:'rfinger'};
const GSD={want:null};
const gsPair=it=>!!(it&&it.kind==='gear'&&!isImp(it)&&GEAR_SIDES[it.slot]);
function gsTarget(it){if(!gsPair(it)||isEquipped(it))return it&&it.slot;if(GSD.want&&GSD.want.id===it.id)return GSD.want.slot;const o=GEAR_SIDES[it.slot];return P.eq[it.slot]&&!P.eq[o]?o:it.slot;}
{const _eq=equip;equip=function(id){const it=P.inv.find(x=>x.id===id);if(gsPair(it)){const s=gsTarget(it);if(s&&s!==it.slot&&(s===GEAR_SIDES[it.slot]))it.slot=s;}GSD.want=null;return _eq.apply(this,arguments);};}
{const _sw=invcSwap;invcSwap=function(it){if(!gsPair(it)||isEquipped(it))return _sw.apply(this,arguments);const s=gsTarget(it);if(s===it.slot)return _sw.apply(this,arguments);
  const c=Object.assign({},P,{eq:Object.assign({},P.eq),imps:Object.assign({},P.imps)});c.eq[s]=Object.assign({},it,{slot:s});return c;};}
const gsFits=sl=>P.inv.filter(it=>it.kind==='gear'&&!isImp(it)&&(it.slot===sl||it.slot===GEAR_SIDES[sl]));
{const _wc=wearCell;wearCell=function(tab,sl){if(tab!=='cloth'||!sl||!GEAR_SIDES[sl]||P.eq[sl])return _wc.apply(this,arguments);
  const n=gsFits(sl).length,l=WLBL(sl),ic=SLOTICON[sl]||(XSL[sl]&&XSL[sl].ic)||'▫️';
  return `<button class="ivt empty${n?' impfit':''}" data-act="gsslot" data-s="${sl}" title="${esc(n?'Tap to pick a piece for your '+l:'Empty '+l+' slot')}"><span class="ii">${ic}</span><span class="il">${esc(l)}</span>${n?'<span class="impn">'+n+'</span>':''}</button>`;};}
function gsSlotTap(sl){const L=gsFits(sl).sort((a,b)=>(reqMet(b)?1:0)-(reqMet(a)?1:0)||(b.lvl||b.ql||0)-(a.lvl||a.ql||0));const l=WLBL(sl);
  if(!L.length){warn('Nothing for your '+l+' in your bag. Left and right pieces fit either side.');return;}
  GSD.want={id:L[0].id,slot:sl};invSel=L[0].id;openInventory();toast((L.length>1?L.length+' pieces fit: best one selected':'Selected')+' · Equip puts it on your '+l);}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='gsslot'){gsSlotTap(b.dataset.s);return true;}if(a==='sel'&&GSD.want&&b.dataset.id!==GSD.want.id)GSD.want=null;return _s3(a,b);};}
function gsExports(){return {GEAR_SIDES,GSD,gsTarget,gsSlotTap,gsFits,genX,equip,invcSwap,invcDiff};}
