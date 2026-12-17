/* ================= Build FO (2026-12-17, Claude): ▲/▼ badges by QL =================
   The pack / bank / vendor "better or worse" marks compared every stat, so most items came out ◆ mixed. Like AO, they now go by
   Quality Level against what is in that slot (implants by implant slot; paired armour and rings against the side Equip would use:
   an empty side counts as empty):
   ▲ higher QL (or the slot is empty) · ▼ lower QL · = same QL. ✖ (requirements not met) is unchanged.
   The compare box still lists every stat change, so you can see what the swap actually does. */
const itQL=it=>!it?0:it.kind==='imp'?(it.ql|0):(it.ql||(it.lvl||1)*5);
function qlTarget(it){if(isImp(it))return P.imps[it.slot]||null;const own=P.eq[it.slot];if(!own)return null;
  const o=typeof GEAR_SIDES!=='undefined'?GEAR_SIDES[it.slot]:null;if(o&&!P.eq[o])return null;return own;}
function qlVerdict(it){if(!it||isEquipped(it))return '';const cur=qlTarget(it);if(!cur)return 'up';const a=itQL(it),b=itQL(cur);return a>b?'up':a<b?'down':'same';}
{const _d=invcDiff;invcDiff=function(it){const r=_d.apply(this,arguments);if(r)Object.defineProperty(r,'it',{value:it,enumerable:false});return r;};}
{const _v=invcVerdict;invcVerdict=function(diff){if(diff&&diff.it&&!isEquipped(diff.it))return qlVerdict(diff.it);return _v.apply(this,arguments);};}
VB.up=['▲','Higher QL than what you have on'];VB.down=['▼','Lower QL than what you have on'];VB.same=['=','Same QL as what you have on'];
{const _id=invcDetail;invcDetail=function(sel){let h=_id.apply(this,arguments);try{
  if(!sel)return h.replace(/<span class="vb up">▲<\/span> better · <span class="vb mix">◆<\/span> mixed · <span class="vb down">▼<\/span> worse/,'<span class="vb up">▲</span> higher QL · <span class="vb down">▼</span> lower QL · = same QL');
  const cur=qlTarget(sel),a=itQL(sel),b=itQL(cur);
  h=h.replace('<div class="up">▲ An upgrade.</div>',cur?`<div class="up">▲ Higher QL: QL ${a} vs QL ${b} on now.</div>`:'<div class="up">▲ Fills an empty slot.</div>')
     .replace('<div class="down">▼ Worse than what you have on.</div>',`<div class="down">▼ Lower QL: QL ${a} vs QL ${b} on now.</div>`);
  if(cur&&a===b&&!isEquipped(sel)&&invcCmpable(sel)&&reqMet(sel))h=h.replace('<div class="rqs">',`<div style="opacity:.85">= Same QL as what you have on (QL ${a}).</div><div class="rqs">`);
  // header: gear QL from it.ql when it has one (crafted Sempervyre etc.)
  if(sel.kind==='gear'&&sel.ql&&sel.ql!==sel.lvl*5)h=h.replace('QL '+sel.lvl*5+' ','QL '+sel.ql+' ');}catch(e){}return h;};}
// vendor rows: "▲ 12 damage vs equipped" -> QL
cmpLine=function(it){if(!invcCmpable(it)||isImp(it))return '';const v=qlVerdict(it),cur=qlTarget(it);if(!v)return '';
  return !cur?'<div class="up">▲ Fills an empty slot</div>':v==='same'?`<div style="opacity:.8">= Same QL as equipped (QL ${itQL(it)})</div>`:`<div class="${v}">${v==='up'?'▲ Higher':'▼ Lower'} QL than equipped (QL ${itQL(it)} vs ${itQL(cur)})</div>`;};
function qlvExports(){return {itQL,qlTarget,qlVerdict,cmpLine:it=>cmpLine(it)};}
