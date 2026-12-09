/* ================= Build DF2 (2026-12-09): companions cast their own Weaves (AO-style team AI) =================
   Before, roster companions only auto-attacked, plus one generic role action (healer heal, tank area taunt, support Harmony, control
   mez/root). Now each roster companion (not mercs) casts the Weaves on its own Weave bar (both pages of the character's sheet), like a
   player would in an AO team:
   - Real costs and recharges: each companion has its own energy pool (its sheet's max energy; regenerates faster out of combat) and a
     short global cooldown (CW.gcd) between Weaves. Weaves above the companion's level (level sync) are skipped.
   - Priorities, roughly how an AO team plays: heals first (team heal when two are hurt, single heal on the lowest, HoT topping up; a
     healer heals anyone, other professions heal themselves), defensive Weaves when low, pets (summon, repair, buff), self-buffs and team
     buffs kept up, energy battery, then in a fight: a tank Provokes anything not on it, a controller mezzes adds, debuff (hex), DoT,
     AoE when 3+ enemies are grouped, then the strongest ready nuke. Healers keep a quarter of their energy for heals.
   - Effects use the companion's own damage (allyHit, so hate lists, wards and evades all apply; CW.k scales it), its own heals (heal
     aggro goes to the healer), and its own pet (cwSummon: a bot/construct that follows the team; removed with the companion).
     Team buffs from a companion also raise your damage (profKDmgOut wrapper) and companions' damage (tbSet).
   - The old role actions stay as a fallback: they're held back only while the companion has a Weave for that job and the energy to cast it.
   - Team window: "Companions cast Weaves" On/Off (teamCfg().cw, default on) and each companion's castable Weaves.
   Runtime only, apart from the on/off switch in the team settings. */
const CW={gcd:1.4,k:0.85,tick:0.2,n:{}};// n: casts per kind (tests/debug)
const CWP={until:0,mul:1};
// the few early Weaves that use a custom handler (ABILITY_FX) instead of a kind
const CW_FX={scatter:{kind:'aoeSelf',radius:8,mult:1.4},bulwark:{kind:'dr',amt:0.5,dur:8},breach:{kind:'nuke',mult:3.2},mend:{kind:'heal',pct:0.3},renew:{kind:'hot',pct:0.04,dur:10},
  spike:{kind:'nuke',mult:1.6,stun:3},flare:{kind:'nuke',mult:1.9},sunder:{kind:'nuke',mult:4.6},nova:{kind:'aoeT',mult:2.1,radius:7},sear:{kind:'dot',mult:0.95,dur:8}};
const CW_CAT={nuke:'dmg',rattle:'dmg',strike:'dmg',lunge:'dmg',flurry:'dmg',drain:'dmg',steal:'dmg',fear:'cc1',provoke:'taunt',dot:'dot',hex:'hex',
  aoeT:'aoe',aoeSelf:'aoe',barrage:'aoe',field:'aoe',cone:'aoe',stealAoe:'aoe',heal:'heal',hot:'heal',teamheal:'heal',teambuff:'tbuff',vigour:'sbuff',
  mez:'cc',mezAoe:'cc',dr:'def',reflect:'def',absorb:'def',dshield:'def',summon:'pet',petheal:'petheal',petbuff:'petbuff',battery:'battery'};
function cwAb(id){const a=abDef(id);if(!a)return null;const fx=CW_FX[id];return fx?Object.assign({},a,fx):a;}
function cwCat(ab){return ab.buff?'sbuff':CW_CAT[ab.kind]||null;}
function cwOn(){try{return teamCfg().cw!==false;}catch(e){return true;}}
function cwChar(a){return a&&a.snapId&&!a.merc&&typeof roster==='object'?roster.chars.find(c=>c.id===a.snapId):null;}
function cwInit(a){const c=cwChar(a);if(!c){a.cw=false;return;}
  const ids=[...new Set((c.slots||[]).concat((c.wv&&c.wv.s2)||[]).filter(Boolean))];const kit=[];
  for(const id of ids){const ab=cwAb(id);if(!ab||(ab.lvl||1)>(a.level||c.level))continue;const cat=cwCat(ab);if(!cat)continue;if(ab.needPet&&cat!=='petheal'&&cat!=='petbuff')continue;kit.push({ab,cat});}
  let maxEn=80;try{maxEn=statsFor({...c,buffs:[],sync:SYNC.lv}).maxEn||80;}catch(e){}
  a.cw={kit,en:maxEn,maxEn,gcd:T+1+Math.random(),cds:{},acc:Math.random()*CW.tick,pet:null,buffs:{},abs:null,dsh:null,refl:null,healer:ROLE[c.prof]==='healer'||a.role==='healer'};}
function cwHas(a,cat){return a.cw&&a.cw.kit.some(k=>k.cat===cat&&k.ab.cost<=a.cw.en);}
function cwReady(a,k){return T>=(a.cw.cds[k.ab.id]||0)&&a.cw.en>=k.ab.cost;}
/* ---- effects ---- */
function cwHit(a,e,mult){if(!e||e.dead||!(mult>0))return;const crit=Math.random()<0.1;const v=Math.max(1,Math.round(a.dmg*(a.dmgMul||1)*tbMul(a)*mult*CW.k*rand(0.9,1.1)*(crit?1.6:1)));allyHit(e,v,a,crit);}
function cwFrom(a){return new V3(a.pos.x+Math.sin(a.rotY)*0.6,a.pos.y+(a.h||1.9)*0.75,a.pos.z+Math.cos(a.rotY)*0.6);}
function cwShoot(a,t,col,fn){a.rotY=Math.atan2(t.pos.x-a.pos.x,t.pos.z-a.pos.z);a.atkT=0.35;if(SIMP){fn();return;}fireProj(cwFrom(a),t,col||0xffe08a,40,fn);}
function cwAlive(a){return a&&!a.dead&&allies.includes(a);}
function cwNear(x,z,r){return enemies.filter(e=>!e.dead&&e.state!=='return'&&dist2D(e.pos,{x,z})<r+(e.hitR||0.5));}
function cwAoe(a,x,z,r,mult,ab){ringFx(x,z,ab.color||0xffb347,r,0.5);for(const e of cwNear(x,z,r)){cwHit(a,e,mult);if(ab.root&&!e.dead)e.rootUntil=Math.max(e.rootUntil||0,T+ab.root);}}
function cwHealHate(a,n){if(!(n>0)||typeof addHate!=='function')return;const L=enemies.filter(e=>!e.dead&&e.state==='chase'&&dist2D(e.pos,a.pos)<40);for(const e of L)addHate(e,a,n*HATE_HEAL/L.length/hateMul(a));}
function cwHealOne(a,w,pct){let n=0;if(w===P){if(P.dead)return;const h0=P.hp;healPlayer(S.maxHp*pct);n=P.hp-h0;}else{if(!cwAlive(w))return;const h0=w.hp;allyHeal(w,w.maxHp*pct);n=w.hp-h0;}
  const p=w===P?P.pos:w.pos;ringFx(p.x,p.z,0x6dff8a,1.4,0.35);cwHealHate(a,n);}
function cwTeam(a,r){const L=[];if(!P.dead&&dist2D(P.pos,a.pos)<r)L.push(P);for(const o of allies)if(!o.dead&&(o.comp||o.cwOwner||o===P.pet)&&dist2D(o.pos,a.pos)<r)L.push(o);return L;}
const cwFrac=w=>w===P?P.hp/S.maxHp:w.hp/w.maxHp;
function cwSummon(a,pid){const def=PETDEF[pid];if(!def)return;if(cwAlive(a.cw.pet))removeAlly(a.cw.pet);
  const p=createAlly({kind:'pet',pid,name:def.name,R:buildBot(def),hp:Math.round((55+30*(a.level||1))*def.hp),dmg:a.dmg*def.dmg*0.7,range:def.range,melee:def.melee,atkCd:def.atkCd,speed:def.speed,h:def.h,hitR:def.hitR,
    proj:def.proj||0xffa040,splash:def.splash,threat:0.5,dr:def.dr,role:def.melee?'tank':'dps'});
  p.cwOwner=a;p.cmd='follow';p.pos.set(a.pos.x+1.5,0,a.pos.z+1.5);a.cw.pet=p;ringFx(p.pos.x,p.pos.z,0xffa040,2.5,0.7);}
function cwFire(a,ab,t){const K=ab.kind,col=ab.color;
  switch(K){
    case 'nuke':case 'rattle':case 'drain':case 'steal':case 'fear':case 'provoke':{const tot=(ab.mult||0)*(ab.shots||1);
      cwShoot(a,t,col,()=>{if(t.dead)return;cwHit(a,t,tot);if(t.dead)return;if(t.state!=='chase')aggro(t);
        if(ab.root)t.rootUntil=Math.max(t.rootUntil||0,T+ab.root);if(ab.stun&&!ccImmune(t))t.stunUntil=Math.max(t.stunUntil||0,T+ab.stun);
        if(K==='drain'){a.cw.en=Math.min(a.cw.maxEn,a.cw.en+a.cw.maxEn*(ab.en||0));t.nextAtk=Math.max(t.nextAtk||0,T)+(ab.slow||0);}
        if(K==='steal'){t.hexUntil=Math.max(t.hexUntil||0,T+ab.dur);t.hexWeak=Math.min(t.hexWeak||1,Math.max(0.3,1-(ab.weak||0)));t.hexAmp=Math.max(t.hexAmp||1,ab.amp||1);}
        if(K==='fear')fearApply(t,ab.dur);
        if(K==='provoke'){const tz=[t].concat(ab.radius?cwNear(t.pos.x,t.pos.z,ab.radius).filter(e=>e!==t&&!e.guard):[]);for(const e of tz){e.foe=a;e.tauntUntil=T+(ab.taunt||6)*(e===t?1:0.6);if(e.state!=='chase')aggro(e);try{hateTaunt(e,a);}catch(x){}}floatText(entChest(t,tmpV),'Taunted','info');}});break;}
    case 'strike':case 'lunge':case 'flurry':{if(K==='lunge'){const dx=a.pos.x-t.pos.x,dz=a.pos.z-t.pos.z,d=Math.hypot(dx,dz)||1;a.pos.x=t.pos.x+dx/d*1.6;a.pos.z=t.pos.z+dz/d*1.6;}
      a.rotY=Math.atan2(t.pos.x-a.pos.x,t.pos.z-a.pos.z);a.atkT=0.4;cwHit(a,t,(ab.mult||0)*(ab.hits||1));ringFx(t.pos.x,t.pos.z,col||0xd8e0e8,1.2,0.25);
      if(!t.dead&&ab.stun&&!ccImmune(t))t.stunUntil=Math.max(t.stunUntil||0,T+ab.stun);if(ab.heal)allyHeal(a,a.maxHp*ab.heal);break;}
    case 'dot':cwShoot(a,t,col,()=>{if(t.dead)return;if(t.state!=='chase')aggro(t);t.cwDot=t.cwDot||{};t.cwDot[a.snapId]=T+ab.dur;
      for(let i=1;i<=ab.dur;i++)later(i,()=>{if(!t.dead&&cwAlive(a)){cwHit(a,t,ab.mult);if(ab.en)a.cw.en=Math.min(a.cw.maxEn,a.cw.en+ab.en);}});});break;
    case 'hex':cwShoot(a,t,col,()=>{if(t.dead)return;if(t.state!=='chase')aggro(t);t.hexUntil=T+ab.dur;t.hexAmp=ab.amp;t.hexWeak=ab.weak;ringFx(t.pos.x,t.pos.z,col||0xff5a3a,2.5,0.6);});break;
    case 'aoeT':case 'stealAoe':cwShoot(a,t,col,()=>{cwAoe(a,t.pos.x,t.pos.z,ab.radius||5,ab.mult,ab);if(K==='stealAoe')for(const e of cwNear(t.pos.x,t.pos.z,ab.radius||5)){e.hexUntil=Math.max(e.hexUntil||0,T+ab.dur);e.hexWeak=Math.min(e.hexWeak||1,1-(ab.weak||0));e.hexAmp=e.hexAmp||1;}});break;
    case 'aoeSelf':{a.atkT=0.35;const L=cwNear(a.pos.x,a.pos.z,ab.radius||5);cwAoe(a,a.pos.x,a.pos.z,ab.radius||5,ab.mult,ab);if(ab.heal)allyHeal(a,a.maxHp*ab.heal);
      if(ab.taunt)for(const e of L)if(!e.dead&&!e.guard){e.foe=a;e.tauntUntil=T+ab.taunt;try{hateTaunt(e,a);}catch(x){}}break;}
    case 'cone':{const r=ab.range||10,ang=ab.angle||1.2;a.rotY=Math.atan2(t.pos.x-a.pos.x,t.pos.z-a.pos.z);a.atkT=0.4;const fx=Math.sin(a.rotY),fz=Math.cos(a.rotY);
      for(const e of cwNear(a.pos.x,a.pos.z,r)){const dx=e.pos.x-a.pos.x,dz=e.pos.z-a.pos.z,d=Math.hypot(dx,dz)||1;if(d<(e.hitR||0.5)+0.5||Math.acos(clamp((dx*fx+dz*fz)/d,-1,1))<=ang/2+0.12)cwHit(a,e,ab.mult);}ringFx(t.pos.x,t.pos.z,col||0xffb347,3,0.4);break;}
    case 'barrage':{const x=t.pos.x,z=t.pos.z;ringFx(x,z,col||0xffb347,ab.radius,0.6);for(let i=0;i<(ab.waves||1);i++)later((ab.delay||0.3)+i*(ab.gap||0.6),()=>{if(cwAlive(a))cwAoe(a,x,z,ab.radius,ab.mult,ab);});break;}
    case 'field':{const x=t.pos.x,z=t.pos.z;ringFx(x,z,col||0xff7a2a,ab.radius,ab.dur);for(let i=1;i<=ab.dur;i++)later(i,()=>{if(cwAlive(a))for(const e of cwNear(x,z,ab.radius))cwHit(a,e,ab.mult);});break;}
    case 'heal':cwHealOne(a,t,ab.pct||0.2);break;
    case 'hot':{const w=t;w.cwHot=T+(ab.dur||10);for(let i=1;i<=(ab.dur||10);i++)later(i,()=>{if(cwAlive(a))cwHealOne(a,w,ab.pct||0.04);});break;}
    case 'teamheal':{ringFx(a.pos.x,a.pos.z,0x6dff8a,6,0.6);for(const w of cwTeam(a,22)){cwHealOne(a,w,ab.pct||0.15);if(ab.hot)for(let i=1;i<=6;i++)later(i,()=>{if(cwAlive(a))cwHealOne(a,w,ab.hot);});}break;}
    case 'teambuff':{const mul=1+(ab.ally||0.1);for(const o of allies)if(!o.dead&&!o.passive&&dist2D(o.pos,a.pos)<30)tbSet(o,'cw_'+(ab.line||ab.id),T+ab.dur,mul,ab.allyDr||0);
      if(dist2D(P.pos,a.pos)<30){CWP.until=T+ab.dur;CWP.mul=Math.max(T<CWP.until?CWP.mul:1,mul);}ringFx(a.pos.x,a.pos.z,0xffd76a,8,0.9);a.cw.buffs[ab.line||ab.id]=T+ab.dur;break;}
    case 'vigour':tbSet(a,'cw_vig',T+ab.dur,1.05,0);a.cw.buffs[ab.line||ab.id]=T+ab.dur;break;
    case 'dr':tbSet(a,'cw_dr',T+ab.dur,1,ab.amt||0.3);ringFx(a.pos.x,a.pos.z,0x5fa8ff,2.5,0.6);break;
    case 'reflect':tbSet(a,'cw_dr',T+ab.dur,1,ab.dr||0.15);a.cw.refl={until:T+ab.dur,pct:ab.pct||0.1};break;
    case 'absorb':a.cw.abs={left:ab.abs||50,until:T+ab.dur};ringFx(a.pos.x,a.pos.z,0x9fd8ff,2,0.5);break;
    case 'dshield':a.cw.dsh={until:T+ab.dur,k:ab.dsk||0.2};a.cw.buffs[ab.line||ab.id]=T+ab.dur;break;
    case 'summon':cwSummon(a,ab.pet);break;
    case 'petheal':{const p=a.cw.pet;if(cwAlive(p)){allyHeal(p,p.maxHp*(ab.pct||0.3));if(ab.hot)p.hot={until:T+6,next:T+1,pct:ab.hot};ringFx(p.pos.x,p.pos.z,0x6dff8a,2,0.5);}break;}
    case 'petbuff':{const p=a.cw.pet;if(cwAlive(p)){if(p.buff){p.maxHp=p.baseMax;p.hp=Math.min(p.hp,p.maxHp);}const add=Math.round(p.baseMax*(ab.hp||0));p.buff={name:ab.name,until:T+ab.dur};p.dmgMul=ab.dmg||1;p.cdMul=ab.spd||1;p.maxHp=p.baseMax+add;p.hp+=add;ringFx(p.pos.x,p.pos.z,0xffe95a,2.5,0.6);}break;}
    case 'battery':a.cw.en=Math.min(a.cw.maxEn,a.cw.en+a.cw.maxEn*(ab.pct||0.3));break;
    case 'mez':cwShoot(a,t,col||0xff9ae8,()=>{if(!t.dead)mezApply(t,ab.dur);});break;
    case 'mezAoe':cwShoot(a,t,col||0xffb8f0,()=>{ringFx(t.pos.x,t.pos.z,col||0xffb8f0,ab.radius,0.8);for(const e of cwNear(t.pos.x,t.pos.z,ab.radius))mezApply(e,ab.dur);});break;
    default:if(ab.buff){tbSet(a,'cwb_'+(ab.line||ab.id),T+ab.buff.dur,1.08,0.03);a.cw.buffs[ab.line||ab.id]=T+ab.buff.dur;}}}
/* ---- choosing what to cast ---- */
function cwCast(a,k,t){const ab=k.ab;const kk=ab.kind||'buff';CW.n[kk]=(CW.n[kk]||0)+1;a.cw.en-=ab.cost;a.cw.cds[ab.id]=T+(ab.cd||1);a.cw.gcd=T+CW.gcd;a.cw.last=ab.name;if(!SIMP)floatText(tmpV.set(a.pos.x,a.pos.y+(a.h||1.9)+0.7,a.pos.z),ab.icon+' '+ab.name,'info');cwFire(a,ab,t);return true;}
function cwBest(L,score){let b=null,bs=-1e9;for(const k of L){const s=score(k);if(s>bs){bs=s;b=k;}}return b;}
function cwInRange(a,k,t){return t&&dist2D(a.pos,t.pos)<=(k.ab.range||4)+(t.hitR||0.5);}
function cwThink(a){const cw=a.cw,fight=teamInCombat();const R=cw.kit.filter(k=>cwReady(a,k));if(!R.length)return;const of=c=>R.filter(k=>k.cat===c);
  // 1. heals
  const team=cwTeam(a,30);const low=team.slice().sort((x,y)=>cwFrac(x)-cwFrac(y))[0];const hurt=team.filter(w=>cwFrac(w)<0.75).length;
  const H=of('heal');if(H.length&&low){const th=H.filter(k=>k.ab.kind==='teamheal');
    if(th.length&&hurt>=2)return cwCast(a,cwBest(th,k=>k.ab.pct||0),a);
    const tgt=cw.healer?low:a;const f=cwFrac(tgt);
    const one=H.filter(k=>k.ab.kind==='heal');if(one.length&&f<(cw.healer?0.6:0.45))return cwCast(a,cwBest(one,k=>k.ab.pct||0),tgt);
    const hot=H.filter(k=>k.ab.kind==='hot');if(hot.length&&f<0.85&&T>(tgt.cwHot||0))return cwCast(a,cwBest(hot,k=>k.ab.pct||0),tgt);
    if(th.length&&f<0.5)return cwCast(a,th[0],a);}
  // 2. defence when low
  if(fight&&a.hp/a.maxHp<0.5){const D=of('def');if(D.length)return cwCast(a,cwBest(D,k=>k.ab.amt||k.ab.abs||k.ab.dr||0),a);}
  // 3. pets
  const pet=cwAlive(cw.pet)?cw.pet:null;
  if(!pet){const S0=of('pet');if(S0.length)return cwCast(a,cwBest(S0,k=>k.ab.lvl||1),a);}
  else{const ph=of('petheal');if(ph.length&&pet.hp/pet.maxHp<0.5)return cwCast(a,ph[0],pet);const pb=of('petbuff');if(pb.length&&!(pet.buff&&T<pet.buff.until))return cwCast(a,cwBest(pb,k=>k.ab.dmg||1),pet);}
  // 4. buffs kept up (self buffs, team buffs, damage shields)
  for(const k of R){if(!['sbuff','tbuff'].includes(k.cat)&&k.ab.kind!=='dshield')continue;if(k.ab.kind==='dshield'&&!fight)continue;if(T<(cw.buffs[k.ab.line||k.ab.id]||0))continue;if(k.cat==='tbuff'&&!fight&&!enemies.some(e=>!e.dead&&dist2D(e.pos,P.pos)<40))continue;return cwCast(a,k,a);}
  // 5. energy
  if(cw.en<cw.maxEn*0.3){const B=of('battery');if(B.length)return cwCast(a,B[0],a);}
  if(!fight)return;
  const reserve=cw.healer&&H.length?cw.maxEn*0.25:0;const afford=k=>cw.en-k.ab.cost>=reserve;
  const eng=enemies.filter(e=>!e.dead&&e.state==='chase'&&dist2D(e.pos,P.pos)<30);if(!eng.length)return;
  const t=(a.target&&!a.target.dead&&enemies.includes(a.target)?a.target:null)||validTarget()||eng.sort((x,y)=>dist2D(x.pos,a.pos)-dist2D(y.pos,a.pos))[0];
  // 6. a tank pulls anything that isn't on it
  if(a.role==='tank'){const T0=of('taunt');if(T0.length){const loose=eng.find(e=>!e.guard&&foeOf(e)!==a&&cwInRange(a,T0[0],e));if(loose)return cwCast(a,T0[0],loose);}
    const at=R.filter(k=>k.ab.kind==='aoeSelf'&&k.ab.taunt);if(at.length&&eng.filter(e=>foeOf(e)!==a&&dist2D(e.pos,a.pos)<(at[0].ab.radius||6)).length>=2)return cwCast(a,at[0],a);}
  // 7. crowd control: mez an add when the team faces two or more
  const C=of('cc');if(C.length&&eng.length>=2){const adds=eng.filter(e=>e!==t&&!ccImmune(e)&&!isMezzed(e)&&!isFeared(e)&&!comps().some(o=>o.target===e));
    if(adds.length){const ma=C.find(k=>k.ab.kind==='mezAoe'&&cwNear(adds[0].pos.x,adds[0].pos.z,k.ab.radius).filter(e=>e!==t).length>=2&&dist2D(adds[0].pos,t.pos)>(k.ab.radius||6)+1);
      const m=ma||C.find(k=>k.ab.kind==='mez');if(m&&cwInRange(a,m,adds[0]))return cwCast(a,m,adds[0]);}}
  if(!t||isMezzed(t))return;
  const inR=k=>k.ab.kind==='aoeSelf'||(k.ab.range||0)===0?true:cwInRange(a,k,t);
  // 8. debuff
  const X=of('hex').filter(k=>afford(k)&&inR(k));if(X.length&&T>=(t.hexUntil||0)&&t.hp>t.maxHp*0.25)return cwCast(a,cwBest(X,k=>k.ab.amp||1),t);
  // 9. DoT
  const Dt=of('dot').filter(k=>afford(k)&&inR(k));if(Dt.length&&T>=((t.cwDot||{})[a.snapId]||0)&&t.hp>t.maxHp*0.2)return cwCast(a,cwBest(Dt,k=>k.ab.mult*k.ab.dur),t);
  // 10. AoE on a group
  const A=of('aoe').filter(afford);if(A.length){const pick=cwBest(A.filter(k=>{if(k.ab.kind==='aoeSelf'||k.ab.kind==='cone')return cwNear(a.pos.x,a.pos.z,(k.ab.radius||k.ab.range||5)).length>=(k.ab.kind==='cone'?2:3);
      return inR(k)&&cwNear(t.pos.x,t.pos.z,k.ab.radius||5).length>=3;}),k=>(k.ab.mult||0)*(k.ab.waves||1)*(k.ab.kind==='field'?k.ab.dur:1));if(pick)return cwCast(a,pick,t);}
  // 11. strongest ready nuke (and fear on a non-boss when it's free)
  const N=of('dmg').concat(of('cc1')).filter(k=>afford(k)&&inR(k));if(N.length)return cwCast(a,cwBest(N,k=>(k.ab.mult||0)*(k.ab.shots||k.ab.hits||1)),t);}
function cwTick(a,dt){if(a.cw===undefined)cwInit(a);const cw=a.cw;if(!cw||a.dead)return;
  const fight=teamInCombat();cw.en=Math.min(cw.maxEn,cw.en+cw.maxEn*(fight?0.02:0.08)*dt);
  // hold back the generic role action while a Weave covers that job
  if(cwOn()){if(cw.healer&&cwHas(a,'heal'))a.healCd=Math.max(a.healCd||0,0.3);
    if(a.role==='tank'&&(cwHas(a,'taunt')||cw.kit.some(k=>k.ab.kind==='aoeSelf'&&k.ab.taunt&&k.ab.cost<=cw.en)))a.tauntCd=Math.max(a.tauntCd||0,0.3);
    if(a.role==='support'&&cwHas(a,'tbuff'))a.supCd=Math.max(a.supCd||0,0.3);if(a.role==='control'&&cwHas(a,'cc'))a.ccCd=Math.max(a.ccCd||0,0.3);}
  cw.acc+=dt;if(cw.acc<CW.tick)return;cw.acc=0;if(!cwOn()||state!=='play'||T<cw.gcd||!cw.kit.length)return;if(a.passive||a.stance==='passive')return;
  try{cwThink(a);}catch(e){cw.gcd=T+2;}}
{const _ua=updAllies;updAllies=function(dt){_ua.apply(this,arguments);for(const a of allies.slice())if(a.snapId&&!a.merc&&!a.dead)cwTick(a,dt);};}
// companion pets leave with their owner
{const _ra=removeAlly;removeAlly=function(a){const p=a&&a.cw&&a.cw.pet;const r=_ra.apply(this,arguments);if(p&&allies.includes(p))removeAlly(p);if(a&&a.cwOwner&&a.cwOwner.cw&&a.cwOwner.cw.pet===a)a.cwOwner.cw.pet=null;return r;};}
// shields on companions: absorb, damage shield, reflect
{const _at=allyTakeDmg;allyTakeDmg=function(a,amt,src){const cw=a&&a.cw;if(cw&&!a.dead){
    if(cw.abs&&T<cw.abs.until&&cw.abs.left>0){const s=Math.min(cw.abs.left,amt);cw.abs.left-=s;amt-=s;if(amt<=0){floatText(tmpV.set(a.pos.x,a.pos.y+a.h+0.3,a.pos.z),'Absorbed','info');return;}}
    if(src&&src.T&&!src.dead&&enemies.includes(src)){if(cw.dsh&&T<cw.dsh.until)cwHit(a,src,cw.dsh.k/CW.k);if(cw.refl&&T<cw.refl.until)allyHit(src,Math.max(1,Math.round(amt*cw.refl.pct)),a,false);}}
  return _at.apply(this,[a,amt,src]);};}
// team buffs cast by companions also raise your damage
{const _o=profKDmgOut;profKDmgOut=function(){return _o.apply(this,arguments)*(T<CWP.until?CWP.mul:1);};}
// respawned/resynced companions rebuild their kit (level sync changes what they can cast)
{const _sc=spawnComp;spawnComp=function(s){const a=_sc.apply(this,arguments);if(a)a.cw=undefined;return a;};}
/* ---- team window ---- */
function cwKitHtml(){const L=comps().filter(a=>a.snapId&&!a.merc);if(!L.length)return '';
  return L.map(a=>{if(a.cw===undefined)cwInit(a);const k=(a.cw&&a.cw.kit)||[];return `<div style="font-size:12px;opacity:.85;margin-top:3px"><b>${esc(a.name)}</b>: ${k.length?k.map(x=>x.ab.icon+' '+esc(x.ab.name)).join(' · '):'<i>no castable Weaves on their bar (basic attacks + role action)</i>'}</div>`;}).join('');}
{const _tp=teamPanelExtra;teamPanelExtra=function(){const on=cwOn();return _tp.apply(this,arguments)+`<div class="h4" style="margin-top:12px">✨ Companions cast Weaves</div>
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="sbtn ${on?'':'alt'}" data-act="cwtog">${on?'On':'Off'}</button><span style="font-size:12px;opacity:.75">Like an AO team: each companion casts the Weaves on its own Weave bar (both pages) with its own energy and recharges: heals, taunts, mezzes, buffs, debuffs, DoTs, AoE and nukes, and pet professions summon their pets. Set up their bar while playing them. Mercs keep basic attacks.</span></div>${on?cwKitHtml():''}`;};}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='cwtog'){const c=teamCfg();c.cw=!cwOn();save();if(typeof openTeam==='function'&&panelOpen==='team')openTeam();return true;}return _s3(a,b);};}
function cwExports(){return {CW,CWP,CW_FX,cwInit,cwThink,cwTick,cwFire,cwSummon,cwOn,cwKitHtml};}
