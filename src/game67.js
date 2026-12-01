/* ================= Build DA (2026-12-01, Claude): damage types and armour classes (AO's eight ACs) =================
   Every hit now has one of eight damage types: Melee, Projectile, Energy, Chemical, Radiation, Cold, Fire, Poison (`DT`).
   - Defence: `S.ac[type]` (statsFor wrapper, `acFor`) is your armour against that type. Each armour family leans (`AC_FAM`): Heavy is
     strong against Melee/Projectile and weak against Radiation/Energy, Light is the reverse, Medium is even with a little Chemical/Poison
     resistance. Armour pieces (Uncommon+) can roll a flat `ac_<type>` bonus (genItem wrapper). The dmgPlayer wrapper swaps `S.armor` for
     `S.ac[type]` for the length of one hit, so every later rule (armC, dr, Bulwark, vigil boons, parry) is unchanged.
   - What hits you: `eProf(T)` reads the enemy's name/description (keyword table `DA_KW`) for its element. Basic attacks (through `hitFoe`)
     are Melee or Projectile, unless the enemy is a caster (then its element); specials, telegraphs and DoTs use the element.
     Traps and vents (no source) are Energy. `T.dt` on an enemy type overrides the guess.
   - What you deal: the weapon's type (`WT_DT`) for basic attacks and weapon skills; Weaves use their element (`w.fx.el` via `EL_DT`, else
     Energy). Enemies resist their own element (×`DA_RES`) and are weak to its opposite (×`DA_WEAK`); constructs resist Poison and are weak
     to Chemical. The type follows a cast through `later`/`fireProj`; untyped damage (DoT ticks, pets) is neutral.
   - UI: a line under the target frame (`#tdt`: what it deals, what it is weak to / resists), an "Armour by type" row in the character
     window and Skills summary, the armour lean and weapon type on item tooltips, and the damage types you will face on dungeon doors.
   Nothing new is saved (the `ac_*` bonuses live in the item's normal bonus list). Exports `daExports`. */
const DT={melee:{n:'Melee',ic:'🗡️'},proj:{n:'Projectile',ic:'🔫'},energy:{n:'Energy',ic:'⚡'},chem:{n:'Chemical',ic:'🧪'},
  rad:{n:'Radiation',ic:'☢️'},cold:{n:'Cold',ic:'❄️'},fire:{n:'Fire',ic:'🔥'},poison:{n:'Poison',ic:'☠️'}};
const DTK=Object.keys(DT);
const AC_FAM={heavy:{melee:1.25,proj:1.2,energy:0.88,chem:0.92,rad:0.85,cold:1.0,fire:0.95,poison:0.95},
  medium:{melee:1.0,proj:1.05,energy:0.95,chem:1.08,rad:0.92,cold:1.0,fire:0.97,poison:1.08},
  light:{melee:0.85,proj:0.88,energy:1.2,chem:1.0,rad:1.15,cold:1.02,fire:1.05,poison:0.95}};
const DA_RES=0.82,DA_WEAK=1.18;
const DA_OPP={fire:'cold',cold:'fire',energy:'chem',chem:'energy',rad:'poison',poison:'rad'};
// first match wins; checked against "name desc" in lower case
const DA_KW=[['cold',/frost|rime|\bice|hoar|chill|snow|hush|glacier|frozen|winter|still orrery/],
  ['fire',/ember|cinder|\bash|ashen|fire|flame|slag|magma|burn|sun|solar|corona|scorch|pyre|lava|forge|anvil|sovereign|seraph|drake/],
  ['poison',/spore|mire|bog|\bfen|venom|thorn|briar|bloom|rose|sting|toxic|blight|\brot|witch|bile|grub|verdigris/],
  ['chem',/acid|oxide|patina|rust|corro|copper|gear|chem|sluice|slime|ooze|smog/],
  ['rad',/rift|void|null|scar|eclipse|star|vyre|glare|radiant|glint|prism|shard|choir|hymn|cantor|seer|loom|morwen/],
  ['energy',/storm|thunder|gale|shock|\barc|volt|tempest|lightning|spark|coil|resonance|surge|wisp/]];
const DA_CONSTRUCT=/golem|\bbot\b|frame|walker|warframe|engine|custodian|sentry|colossus|titan|anchor|pylon|orrery|mech/;
const DA_CASTER=/caller|caster|adept|priest|witch|seer|mancer|cantor|tender|mother|loom|choir|sage|oracle|shaman/;
const WT_DT={rifle:'proj',shotgun:'proj',pistol:'proj',smg:'proj',bow:'proj',cannon:'proj',blade:'melee',fist:'melee',rod:'energy',emitter:'fire',deck:'energy'};
const EL_DT={fire:'fire',frost:'cold',shock:'energy',void:'rad',kinetic:'proj',acid:'chem',radiant:'energy',life:'poison'};
const DA={basic:0,out:null,last:null,cache:new Map()};
function eProf(Tt){if(!Tt)return {el:null,caster:false,con:false};const key=Tt.name||'?';let p=DA.cache.get(key);if(p)return p;
  const s=((Tt.name||'')+' '+(Tt.desc||'')).toLowerCase();let el=Tt.dt||null;if(!el)for(const [k,re] of DA_KW)if(re.test(s)){el=k;break;}
  const con=DA_CONSTRUCT.test(s),caster=!!el&&(Tt.ai==='kite'||Tt.ai==='heal'||DA_CASTER.test(s));
  p={el,caster,con,weak:el&&DA_OPP[el]?DA_OPP[el]:(con?'chem':null),res:el||(con?'poison':null)};DA.cache.set(key,p);return p;}
function incomingDt(src){if(!src||!src.T)return 'energy';const p=eProf(src.T),phys=src.T.ranged?'proj':'melee';
  if(DA.basic>0)return p.caster&&p.el?p.el:phys;return p.el||phys;}
function weaponDt(c){const w=c&&c.eq&&c.eq.weapon;return (w&&WT_DT[w.wt])||(PROFS[(c||P).prof].dmgSkill==='weave'?'energy':'proj');}
function outDt(idx){if(idx<0)return weaponDt(P);const ab=abDef(barIds()[idx]);if(!ab)return null;if(ab.dt)return ab.dt;
  if(ab.fx&&EL_DT[ab.fx.el])return EL_DT[ab.fx.el];const ds=PROFS[P.prof].dmgSkill;return ds==='weave'?'energy':weaponDt(P);}
function resK(e,dt){if(!e||!e.T||!dt)return 1;const p=eProf(e.T);return dt===p.weak?DA_WEAK:dt===p.res?DA_RES:1;}
/* ---------- defence: armour per type ---------- */
function acFor(c,s){const eq=c.eq||{},d={};let tot=0;DTK.forEach(t=>d[t]=0);
  for(const k of ASLOTS){const it=eq[k];if(!it||!it.armor)continue;const F=AC_FAM[it.fam]||AC_FAM.medium;tot+=it.armor;DTK.forEach(t=>d[t]+=it.armor*(F[t]-1));}
  const raw=2*syncLvOf(c)+tot,k=raw>0?s.armor/raw:1,bon=s.bon||{},ac={};
  DTK.forEach(t=>ac[t]=Math.max(1,Math.round(s.armor+d[t]*k+(bon['ac_'+t]||0)+(bon.ac_all||0))));return ac;}
{const _sf=statsFor;statsFor=function(c){const s=_sf.apply(this,arguments);try{s.ac=acFor(c,s);}catch(e){}return s;};}
DTK.forEach(t=>{STATN['ac_'+t]=DT[t].n+' AC';SHORT['ac_'+t]=DT[t].ic+'AC';STATDESC['ac_'+t]='Extra armour against '+DT[t].n+' damage only.';});
STATN.ac_all='AC (all types)';SHORT.ac_all='AC';STATDESC.ac_all='Extra armour against every damage type.';
// armour pieces, Uncommon and better, sometimes roll a flat AC bonus against one type
{const _gi=genItem;genItem=function(lvl,slot,rIdx,opt){const it=_gi.apply(this,arguments);try{
  if(it&&it.kind==='gear'&&it.armor&&!it.uniq&&(it.r||0)>=1&&Math.random()<0.28){const t=pick(DTK),rk=rRank(it.r);
    it.bonus.push({s:'ac_'+t,v:Math.max(2,Math.round((4+lvl*3.5)*0.45*(1+0.1*rk)*rand(0.85,1.15)))});}}catch(e){}return it;};}
{const _hf=hitFoe;hitFoe=function(){DA.basic++;try{return _hf.apply(this,arguments);}finally{DA.basic--;}};}
{const _dp=dmgPlayer;dmgPlayer=function(amt,src,noDodge,pure){const s0=S;if(P.dead||pure||!s0||!s0.ac)return _dp.apply(this,arguments);
  const dt=DA.force||incomingDt(src);DA.last={dt,t:T};const a0=s0.armor;s0.armor=s0.ac[dt]||a0;
  try{return _dp.apply(this,arguments);}finally{s0.armor=a0;}};}
/* ---------- offence: weak / resist ---------- */
{const _ua=useAbility;useAbility=function(idx){const prev=DA.out;try{DA.out=outDt(idx);}catch(e){DA.out=null;}try{return _ua.apply(this,arguments);}finally{DA.out=prev;}};}
{const _l=later;later=function(dt,fn){const o=DA.out;if(!o||typeof fn!=='function')return _l.apply(this,arguments);
  return _l.call(this,dt,function(){const p=DA.out;DA.out=o;try{return fn.apply(this,arguments);}finally{DA.out=p;}});};}
{const _fp=fireProj;fireProj=function(from,to,color,speed,onHit){const o=DA.out;if(!o||typeof onHit!=='function')return _fp.apply(this,arguments);
  return _fp.call(this,from,to,color,speed,function(){const p=DA.out;DA.out=o;try{return onHit.apply(this,arguments);}finally{DA.out=p;}});};}
{const _de=dmgEnemy;dmgEnemy=function(e,mult,silent){if(DA.out&&e&&!e.dead){const k=resK(e,DA.out);if(k!==1){mult*=k;
    if(!SIMP&&!e._daNote){e._daNote=1;floatText(entChest(e,tmpV),k>1?'Weak to '+DT[DA.out].n:'Resists '+DT[DA.out].n,k>1?'crit':'info');}}}
  return _de.call(this,e,mult,silent);};}
/* ---------- UI ---------- */
function daTargetLine(t){const p=eProf(t.T);const hits=(p.caster&&p.el)?p.el:(t.T.ranged?'proj':'melee');let s='Hits '+DT[hits].ic+(p.el&&p.el!==hits?' '+DT[p.el].ic:'');
  if(p.weak)s+=' · Weak '+DT[p.weak].ic;if(p.res)s+=' · Resists '+DT[p.res].ic;return s;}
{const _uh=updHUD;updHUD=function(){const r=_uh.apply(this,arguments);try{const t=validTarget();let el=document.getElementById('tdt');
  if(!el){const f=document.getElementById('tframe');if(f){el=document.createElement('div');el.id='tdt';el.style.cssText='font-size:11px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';f.appendChild(el);}}
  if(el){const s=t&&t.T?daTargetLine(t):'';if(el.textContent!==s)el.textContent=s;}}catch(e){}return r;};}
function daAcLine(s){s=s||S;if(!s||!s.ac)return '';return DTK.map(t=>`<span title="${DT[t].n}">${DT[t].ic}${s.ac[t]}</span>`).join(' ');}
{const _sh=statsHtml;statsHtml=function(){const h=_sh.apply(this,arguments);try{if(!S||!S.ac)return h;const i=h.lastIndexOf('</div>');
  return h.slice(0,i)+'<br>🛡 Armour by damage type: '+daAcLine()+h.slice(i);}catch(e){return h;}};}
{const _is=invcStrip;invcStrip=function(){const h=_is.apply(this,arguments);try{if(!S||!S.ac)return h;
  return h+`<div class="sstrip" style="margin-top:2px">${DTK.map(t=>`<div title="${DT[t].n} armour">${DT[t].ic}<b>${S.ac[t]}</b></div>`).join('')}</div>`;}catch(e){return h;}};}
function famLean(fam){const F=AC_FAM[fam]||AC_FAM.medium;const hi=DTK.filter(t=>F[t]>=1.05),lo=DTK.filter(t=>F[t]<=0.92);
  return (hi.length?'strong vs '+hi.map(t=>DT[t].ic+' '+DT[t].n).join(', '):'')+(hi.length&&lo.length?' · ':'')+(lo.length?'weak vs '+lo.map(t=>DT[t].ic+' '+DT[t].n).join(', '):'');}
{const _il=itemLines;itemLines=function(it){const L=_il.apply(this,arguments);try{if(it&&it.kind==='gear'){
  if(it.slot==='weapon'&&WT_DT[it.wt])L.splice(1,0,DT[WT_DT[it.wt]].ic+' Deals '+DT[WT_DT[it.wt]].n+' damage');
  else if(it.armor){const i=L.findIndex(l=>/ Armour$/.test(l));L.splice(i>=0?i+1:L.length,0,'🛡 '+(AFAM[it.fam]||AFAM.medium).n+' armour: '+famLean(it.fam));}}}catch(e){}return L;};}
// dungeon doors: the damage types you will face, from the enemy types in its rooms
function dunDts(D){const seen={};let s='';try{s=JSON.stringify(D.rooms||[]);}catch(e){}
  for(const m of s.matchAll(/"([a-z0-9_]+)"/g)){const k=m[1];const B=typeof BOSSES!=='undefined'?BOSSES[k]:null;const Tt=ETYPES[k]||(B?ETYPES[B.etype]:null);if(!Tt||!Tt.name)continue;
    const p=eProf(Tt);const h=p.el||(Tt.ranged?'proj':'melee');seen[h]=(seen[h]||0)+(B?3:1);}
  return Object.keys(seen).sort((a,b)=>seen[b]-seen[a]).slice(0,4);}
{const _od=openDoor;openDoor=function(id){const r=_od.apply(this,arguments);try{const D=DUNGEONS[id];const L=D&&dunDts(D);const m=L&&L.length&&pbody.querySelector('.mis');
  if(m)m.insertAdjacentHTML('beforeend',`<div style="font-size:13px;margin-top:4px" id="dunDt">🛡 Damage you will face: <b>${L.map(t=>DT[t].ic+' '+DT[t].n).join(', ')}</b>. Wear armour that is strong against these (Character window shows your armour by type).</div>`);}catch(e){}return r;};}
function daExports(){return {DT,DTK,AC_FAM,DA,DA_RES,DA_WEAK,eProf,incomingDt,outDt,resK,acFor,famLean,dunDts,weaponDt};}
