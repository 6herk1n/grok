/* ================= Build CQ (2026-11-29): weapon attack speed (AO attack/recharge time + Melee/Ranged Init) =================
   1. Speed shown: every weapon lists its time per attack (profession basic cd x weapon type cd), and statsFor gains
      S.aspd (% faster), S.atkT (s per basic attack with the equipped weapon), S.aps (attacks/s) and S.dps (weapon damage/s).
      aps and dps join the Character tab compare (CMP_KEYS), so a faster weapon can show ▲ even with less damage per hit.
   2. Weapon Init: S.aspd = Init (game48: Agility + Sense and the AggDef stance) + gear/implant "% Attack speed", clamped to
      ASPD_MIN..ASPD_MAX. A useAbility wrapper re-times the basic attack's cooldown with S.aspd instead of Init (Weaves keep Init).
   3. New bonus 'aspd' (% Attack speed): weapons and hands armour (Uncommon+, 25%) and Digital (hands) / Brachial (arms) implants
      (Uncommon+, 25%) can roll it, through genItem/genImplant wrappers. Small values: 1-6% on gear, 1-5% on implants. */
const ASPD_MIN=-20,ASPD_MAX=30;
STATN.aspd='% Attack speed';SHORT.aspd='ASPD';
{const _fb=fmtBonus;fmtBonus=function(b){return b&&b.s==='aspd'?'+'+b.v+'% Attack speed':_fb(b);};}
function aspdBaseT(c,wt){const pr=PROFS[c&&c.prof]||PROFS[P.prof];const b=(pr&&pr.basic)||{cd:1};const W=wt&&WTYPES[wt];return b.cd*(W?W.cd:1);}
{const _sf=statsFor;statsFor=function(c){const s=_sf(c);if(!c||!s)return s;try{
  s.aspd=Math.round(clamp((s.init||0)+((s.bon&&s.bon.aspd)||0),ASPD_MIN,ASPD_MAX)*10)/10;
  const wt=c.eq&&c.eq.weapon&&c.eq.weapon.wt;const pr=PROFS[c.prof];const mult=(pr&&pr.basic&&pr.basic.mult)||1;
  s.atkT=Math.round(aspdBaseT(c,wt)*(1-s.aspd/100)*100)/100;s.aps=Math.round(100/s.atkT)/100;s.dps=Math.round((s.dmg||0)*mult/s.atkT);}catch(e){}return s;};}
CMP_KEYS.push(['dps','Weapon damage/sec'],['aps','Attacks/sec']);
// basic attack: replace the Init shortening game48 applied with the weapon speed (Init + gear), Weaves untouched
{const _ua=useAbility;useAbility=function(i){const before=P.cds?P.cds.basic:undefined;const out=_ua.apply(this,arguments);
  if(i<0&&P.cds&&P.cds.basic!==before&&P.cds.basic>T&&S){const ini=S.init||0,sp=S.aspd||0;const raw=(P.cds.basic-T)/Math.max(0.05,1-ini/100);P.cds.basic=T+raw*(1-sp/100);}
  return out;};}
// weapon lines: time per attack
{const _il=itemLines;itemLines=function(it){const L=_il(it);try{if(it&&it.kind==='gear'&&it.slot==='weapon'&&WTYPES[it.wt]){const t=aspdBaseT(P,it.wt);L.splice(1,0,'⏱ '+t.toFixed(2)+'s per attack'+(S&&S.aspd?' ('+(t*(1-S.aspd/100)).toFixed(2)+'s at your current speed)':''));}}catch(e){}return L;};}
// loot: the new bonus
{const _gi=genItem;genItem=function(lvl,slot,rIdx,opt){const it=_gi(lvl,slot,rIdx,opt);try{if(it&&it.kind==='gear'&&(it.slot==='weapon'||it.slot==='hands')&&(it.r|0)>=1&&!it.bonus.some(b=>b.s==='aspd')&&Math.random()<0.25)
  it.bonus.push({s:'aspd',v:clamp(1+Math.floor((lvl|0)/18)+randi(0,1),1,6)});}catch(e){}return it;};}
{const _gm=genImplant;genImplant=function(ql,slot,rIdx){const it=_gm(ql,slot,rIdx);try{if(it&&(it.slot==='hands'||it.slot==='arms')&&(it.r|0)>=1&&!it.bonus.some(b=>b.s==='aspd')&&Math.random()<0.25)
  it.bonus.push({s:'aspd',v:clamp(1+Math.floor((it.ql|0)/60),1,5)});}catch(e){}return it;};}
// summary line in the Skills panel / Menu stats
{const _sh=statsHtml;statsHtml=function(){const h=_sh.apply(this,arguments);if(!S||!S.atkT)return h;
  return h+`<div class="stats" style="margin-top:6px">⚔ Weapon: <b>${S.atkT.toFixed(2)}s</b> per attack (${S.aps}/s) · speed <b>${S.aspd>0?'+':''}${S.aspd}%</b> · about <b>${S.dps}</b> weapon damage/sec <small style="opacity:.7">(speed = Init + gear/implant Attack speed, ${ASPD_MIN}% to +${ASPD_MAX}%)</small></div>`;};}
function aspdExports(){return {aspdBaseT,ASPD_MIN,ASPD_MAX};}
