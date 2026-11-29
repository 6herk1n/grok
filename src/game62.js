/* ================= Build CR (2026-11-29): AO init skills (Melee Init, Ranged Init, Physical Init, Weave Init) =================
   AO's four init skills become trainable skills. They replace the attribute-only Init of game48 and the weapon speed of game61:
   - Melee Init: blades and other melee weapons. Physical Init: Strikers (unarmed, AO's martial-arts init). Ranged Init: guns, bows,
     rods, emitters, cannons. Weave Init (AO NanoC Init): Weave cooldowns and cast times (S.init, used by game48 and game50).
   - Each trickles from attributes like the other skills (TRICKLE) and is trained with skill points. Cost by profession style:
     its own style's init 1 SP (melee-, ranged- or weave-primary; Strikers' Physical Init 1), the others 2-3.
   - Speed from a skill: initPct = E[skill] / (5 x level + 20) x 25, 0..INIT_PCT_MAX (20%). So the share of your level's cap
     you have trained is what counts. Untrained (base + trickle) gives a few %.
   - Weapon attack speed S.aspd = weapon init % + AggDef stance (±6% per step) + gear/implant Attack speed, clamped -20..+30 (game61).
     Weave Init S.init = Weave Init % + stance.
   Existing characters start each new skill at base 5 + trickle (nothing to migrate). */
const INIT_SK=['minit','pinit','rinit','winit'],INIT_PCT_MAX=20;
for(const s of INIT_SK)if(!SKILLS.includes(s))SKILLS.push(s);
Object.assign(STATN,{minit:'Melee Init',pinit:'Physical Init',rinit:'Ranged Init',winit:'Weave Init'});
Object.assign(SHORT,{minit:'MINI',pinit:'PINI',rinit:'RINI',winit:'WINI'});
Object.assign(STATDESC,{minit:'Faster attacks with melee weapons (blades, hand weapons).',pinit:'Faster unarmed attacks with Strikers.',rinit:'Faster attacks with guns, bows, rods, emitters and cannons.',winit:'Faster Weave recharge and cast times.'});
Object.assign(TRICKLE,{minit:{agi:.4,sen:.3,str:.3},pinit:{agi:.5,sen:.3,sta:.2},rinit:{agi:.4,sen:.6},winit:{agi:.3,sen:.3,int:.2,psy:.2}});
for(const k in PROFS){const pr=PROFS[k];const a=typeof zAff==='function'?zAff(k):'both';const weave=pr.dmgSkill==='weave';
  pr.cost.minit=a==='melee'?1:a==='both'?2:3;pr.cost.rinit=a==='ranged'?1:a==='both'?2:3;pr.cost.pinit=k==='fist'?1:3;pr.cost.winit=weave?1:2;}
function initSkFor(wt){const W=wt&&WTYPES[wt];if(!W)return 'rinit';if(wt==='fist')return 'pinit';return W.melee?'minit':'rinit';}
function initPct(E,s,lv){return clamp(((E&&E[s])||0)/(5*Math.max(1,lv|0)+20)*25,0,INIT_PCT_MAX);}
{const _sf=statsFor;statsFor=function(c){const s=_sf(c);if(!c||!s||!s.E)return s;try{
  const lv=(typeof syncLvOf==='function'?syncLvOf(c):c.level)||c.level||1;const k=clamp(Math.round(+c.aggdef||0),-2,2);
  s.init=Math.round((initPct(s.E,'winit',lv)+6*k)*10)/10;
  const wt=c.eq&&c.eq.weapon&&c.eq.weapon.wt;s.wInitSk=initSkFor(wt);
  s.aspd=Math.round(clamp(initPct(s.E,s.wInitSk,lv)+6*k+((s.bon&&s.bon.aspd)||0),ASPD_MIN,ASPD_MAX)*10)/10;
  const pr=PROFS[c.prof];const mult=(pr&&pr.basic&&pr.basic.mult)||1;
  s.atkT=Math.round(aspdBaseT(c,wt)*(1-s.aspd/100)*100)/100;s.aps=Math.round(100/s.atkT)/100;s.dps=Math.round((s.dmg||0)*mult/s.atkT);}catch(e){}return s;};}
// wording of the game48 / game61 summary lines
{const _sh=statsHtml;statsHtml=function(){let h=_sh.apply(this,arguments);
  h=h.replace('faster Weave recharge; from Agility + Sense and your stance','faster Weave recharge and casts; from Weave Init and your stance');
  h=h.replace(/speed = Init \+ gear\/implant Attack speed/,'speed = '+(S&&S.wInitSk?STATN[S.wInitSk]:'weapon Init')+' + stance + gear/implant Attack speed');
  h=h.replace('Each step towards Aggressive: +6% Init','Each step towards Aggressive: +6% attack speed and Weave Init');return h;};}
// skill suggestions (game59): the init for your weapon, after the main suggestions
{const _rs=recoSkills;recoSkills=function(){const L=_rs();try{if(L.length<5&&S&&S.wInitSk&&!L.some(x=>x.s===S.wInitSk)){const s=S.wInitSk,room=skillCap(s)-(P.sb[s]||0);
  if(room>0){const c=costOf(s);L.push({s,why:'Faster attacks with your '+(WTYPES[(P.eq.weapon||{}).wt]||{n:'weapon'}).n,n:Math.max(1,Math.min(room,10,Math.floor(P.sp/c)||1)),c,afford:P.sp>=c});}}}catch(e){}return L;};}
function initSkExports(){return {INIT_SK,initSkFor,initPct};}
