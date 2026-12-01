/* ================= Build CU (2026-11-30, Claude): the rest of AO's skill list =================
   17 new trainable skills, each starting at base 5 + attribute trickle like every other skill (old saves: nothing to migrate).
   Skill strength is always the share of your level's cap: skR(s) = E[s] / (5 x level + 20), about 0.2-0.3 untrained, 1 at cap.
   1. Special attacks (AO weapon specials). They fire on their own during auto-attack, at most one per basic attack, each with its
      own recharge counted in attacks of your weapon (AO: recharge follows weapon attack time). Which ones you get depends on the
      weapon (WSPEC); Weave weapons (rods, emitters, decks) have none. Damage is SPEC_K x the special's multiplier x your basic attack.
      Aimed Shot only opens on a target above 75% health. Brawl staggers ordinary foes for 1 s. Sneak Attack is the opener from Sneak
      (any weapon) and adds to the Shroud opener.
   2. Weave Resist: chance to shrug off slows, chills and freezes (up to 45%), and up to 20% less damage from boss/elite area attacks
      (telegraphs). Parry: with a melee weapon, chance (up to 18%) to parry a melee hit and riposte for half a basic attack.
   3. Concealment: Sneak mode for every profession (🥷 in the quick menu, Shift+C): slower walk, enemies notice you much later
      (game4 idle aggro x sneakAggroK), first attack is a Sneak Attack. Breaks on attacking, being hit or mounting.
      Perception: spots dungeon pressure plates and vents (red marker, needed to disarm them) and notices hidden walls from further
      away (toast + ? on the minimap).
   4. Trap Disarm: disarm spotted plates and vents (interact; fail springs it), and up to 40% less damage from traps, vents and
      hazard floors. Breaking & Entry: 1-2 locked strongboxes per dungeon run (better loot than a supply cache); a failed pick
      zaps you and jams the lock for 12 s. Map Navigation: minimap range up to +50% (+25% in dungeons), strongboxes and hidden
      walls on the dungeon minimap. Vehicle Piloting: up to +25% vehicle speed and a chance to stay mounted when hit.
   5. First Aid: 🩹 bandage out of combat (3 s still cast, heals 25-67% health, own recharge) and up to +30% from med-stims.
   Transient state only (P.sneak, P.scd); nothing new is saved apart from the trained points in P.sb. Exports `skuExports`. */
const SPEC={
  aimed:{n:'Aimed Shot',ic:'🎯',a:[60,30],m:r=>1.5+3*Math.min(r,1.2),rng:1,open:1},
  fling:{n:'Fling Shot',ic:'💨',a:[12,6],m:()=>0.9,rng:1},
  burst:{n:'Burst',ic:'🔥',a:[20,10],m:()=>0.5,hits:3,rng:1},
  fauto:{n:'Full Auto',ic:'🌪️',a:[40,20],m:r=>0.45+0.1*Math.min(r,1.2),hits:5,rng:1},
  fast:{n:'Fast Attack',ic:'⚡',a:[10,5],m:()=>1.0},
  brawl:{n:'Brawl',ic:'🤜',a:[16,8],m:()=>0.8,stun:1},
  dimach:{n:'Dimach',ic:'🌀',a:[80,40],m:r=>2+4*Math.min(r,1.2)}};
const SPEC_K=0.75;
const WSPEC={rifle:['aimed','fling'],shotgun:['burst','fling'],pistol:['aimed','fling'],smg:['burst','fling'],bow:['aimed','fling'],cannon:['fauto','burst'],blade:['fast','brawl'],fist:['dimach','brawl']};
const SKU_NEW=['aimed','burst','fauto','fling','fast','brawl','dimach','sneak','nres','parry','conceal','percep','trapd','bne','mapnav','vehic','faid'];
for(const s of SKU_NEW)if(!SKILLS.includes(s))SKILLS.push(s);
Object.assign(STATN,{aimed:'Aimed Shot',burst:'Burst',fauto:'Full Auto',fling:'Fling Shot',fast:'Fast Attack',brawl:'Brawl',dimach:'Dimach',sneak:'Sneak Attack',
  nres:'Weave Resist',parry:'Parry',conceal:'Concealment',percep:'Perception',trapd:'Trap Disarm',bne:'Breaking & Entry',mapnav:'Map Navigation',vehic:'Vehicle Piloting',faid:'First Aid'});
Object.assign(SHORT,{aimed:'AIMS',burst:'BURS',fauto:'FULA',fling:'FLIN',fast:'FAST',brawl:'BRAW',dimach:'DIMA',sneak:'SNEA',nres:'WRES',parry:'PARR',conceal:'CONC',percep:'PERC',trapd:'TRAP',bne:'B&E',mapnav:'MAPN',vehic:'VEHI',faid:'FAID'});
Object.assign(STATDESC,{
  aimed:'Special attack (rifles, bows, pistols): a big opening shot on a target above 75% health. More skill: harder hit, faster recharge.',
  burst:'Special attack (twin pistols, scatterguns, hand cannons): three quick shots. More skill: faster recharge.',
  fauto:'Special attack (hand cannons): five-shot volley. More skill: harder hits, faster recharge.',
  fling:'Special attack (rifles, bows, pistols, twin pistols, scatterguns): an extra quick shot. More skill: faster recharge.',
  fast:'Special attack (blades): an extra quick strike. More skill: faster recharge.',
  brawl:'Special attack (blades, Strikers): a staggering blow that stuns ordinary foes for 1 s. More skill: faster recharge.',
  dimach:'Special attack (Strikers): a devastating martial-arts strike. More skill: harder hit, faster recharge.',
  sneak:'Your first attack from Sneak (any weapon) hits much harder; also adds to the Shroud opener.',
  nres:'Chance to shrug off slows, chills and freezes, and less damage from boss area attacks.',
  parry:'With a melee weapon: chance to parry a melee hit and strike back.',
  conceal:'Sneak (🥷 quick menu, Shift+C): enemies notice you much later.',
  percep:'Spot traps in dungeons and notice hidden walls from further away.',
  trapd:'Disarm spotted pressure plates and vents; less damage from traps and hazard floors.',
  bne:'Pick the locked strongboxes found in dungeons.',
  mapnav:'Wider minimap; shows strongboxes and hidden walls on the dungeon map.',
  vehic:'Faster vehicles, and a chance to stay mounted when hit.',
  faid:'🩹 Bandage yourself out of combat (quick menu, Shift+F); med-stims heal more.'});
Object.assign(TRICKLE,{aimed:{sen:.6,agi:.4},burst:{agi:.5,str:.3,sta:.2},fauto:{str:.6,sta:.4},fling:{agi:1},fast:{agi:.6,str:.4},brawl:{str:.6,sta:.4},dimach:{sen:.8,psy:.2},
  sneak:{agi:.4,sen:.4,int:.2},nres:{psy:.6,int:.2,sen:.2},parry:{agi:.5,str:.5},conceal:{agi:.3,sen:.7},percep:{int:.3,sen:.7},trapd:{agi:.6,int:.4},
  bne:{agi:.4,int:.3,sen:.3},mapnav:{int:.4,sen:.4,agi:.2},vehic:{agi:.5,int:.2,sen:.3},faid:{agi:.3,int:.3,sen:.4}});
// training cost: 1 for the specials of your profession's own weapon, 2 for those of another weapon you can use well, 3 otherwise
{const SK1={conceal:['shade','runner','weaver'],percep:['shade','runner','wild','exact','weaver'],trapd:['runner','shade','wright'],bne:['runner','shade','wright','weaver'],
    mapnav:['runner','wild'],vehic:['runner','siege','vanguard'],faid:['mender','fist','wild','harm'],sneak:['shade','runner','weaver']};
  for(const k in PROFS){const pr=PROFS[k];const own=WSPEC[PROF_WT[k]]||[],aff=[].concat(...wtAff(k).map(w=>WSPEC[w]||[]));
    for(const s in SPEC)pr.cost[s]=own.includes(s)?1:aff.includes(s)?2:3;
    const a=typeof zAff==='function'?zAff(k):'both';
    pr.cost.nres=pr.dmgSkill==='weave'?1:2;pr.cost.parry=a==='melee'?1:a==='both'?2:3;
    for(const s in SK1)pr.cost[s]=SK1[s].includes(k)?1:2;}}
function skR(s){return clamp(eff(s)/(5*Math.max(1,effLvP())+20),0,1.3);}
const skTr=s=>clamp((skR(s)-0.2)/0.8,0,1);// trained share above the untrained baseline (for effects that should not come free)
var SKU={spotT:0,noteT:0,uiT:0,boxes:0};
/* ---------- 1. special attacks ---------- */
function specWt(){const w=P.eq&&P.eq.weapon;return (w&&w.wt)||PROF_WT[P.prof];}
function specList(){return WSPEC[specWt()]||[];}
function specCd(s){const D=SPEC[s];const at=(S&&S.atkT)||basicAb().cd||1;return Math.round(at*(D.a[0]-(D.a[0]-D.a[1])*Math.min(1,skR(s)))*10)/10;}
function specMult(s){return SPEC_K*SPEC[s].m(skR(s));}
function specFire(s,t,ab){const D=SPEC[s];const m=specMult(s)*(ab.mult||1);P.scd[s]=T+specCd(s);
  floatText(tmpV.set(t.pos.x,t.pos.y+(t.h||2)+0.9,t.pos.z),D.ic+' '+D.n,'info');P.specN=(P.specN||0)+1;
  if(D.rng){const n=D.hits||1;for(let i=0;i<n;i++)later(0.1+i*0.12,()=>{if(!t.dead&&enemies.includes(t))shoot(t,m,ab.proj||0xffe08a);});return;}
  later(0.12,()=>{if(t.dead||!enemies.includes(t))return;P.atkAnim=0.35;dmgEnemy(t,m);ringFx(t.pos.x,t.pos.z,s==='dimach'?0xc88bff:0xffd08a,s==='dimach'?2:1.3,0.3);
    if(D.stun&&!t.dead&&!ccImmune(t)){t.stunUntil=Math.max(t.stunUntil||0,T+1);floatText(entChest(t,tmpV),'Staggered','info');}});}
function specTry(t){if(!t||t.dead||morphBasic())return false;P.scd=P.scd||{};const ab=basicAb();
  for(const s of specList()){if((P.scd[s]||0)>T)continue;const D=SPEC[s];if(D.open&&t.hp<t.maxHp*0.75)continue;specFire(s,t,ab);return s;}return false;}
/* ---------- 3. sneak (Concealment, Sneak Attack) ---------- */
function sneakMul(){return 1.5+2.5*Math.min(skR('sneak'),1.2);}
function sneakAggroK(e){let k=0.75-0.5*Math.min(skR('conceal'),1.2)+0.03*((e.lv||P.level)-P.level);if(e.boss||e.elite)k+=0.15;return clamp(k,0.2,0.9);}
function sneakToggle(){if(P.sneak){sneakEnd('Stopped sneaking');return false;}if(P.dead||state!=='play')return false;
  if(P.mount){warn('You can\'t sneak on a vehicle');return false;}if(inCombat()||T-P.lastCombat<4){warn('You can\'t start sneaking in combat');return false;}
  P.sneak=true;P.sneakT0=T;fadeModel(true);ringFx(P.pos.x,P.pos.z,0x3a3a50,2,0.5);toast('🥷 Sneaking: enemies notice you later. Your first attack is a Sneak Attack');SFX.ui&&SFX.ui();return true;}
function sneakEnd(why){if(!P.sneak)return;P.sneak=false;if(!stealthed())fadeModel(false);if(why)floatText(tmpV.set(P.pos.x,P.pos.y+2.4,P.pos.z),why,'info');}
{const _so=stealthOpener;stealthOpener=function(ab){const was=stealthed();_so.apply(this,arguments);if(was&&!stealthed()&&T<(P.openUntil||0))P.openMul=(P.openMul||2)+Math.min(skR('sneak'),1.2);};}
{const _ua=useAbility;useAbility=function(idx){const ab=P.dead?null:(idx<0?basicAb():abDef(barIds()[idx]));
  const atk=!!(ab&&!ab.buff&&(idx<0||ab.needTarget));const sn=P.sneak&&atk&&!stealthed();
  if(sn){P.openUntil=T+2.5;P.openMul=sneakMul();}
  const ok=_ua.apply(this,arguments);
  if(sn){if(ok){sneakEnd();floatText(tmpV.set(P.pos.x,P.pos.y+2.6,P.pos.z),'🗡 Sneak Attack','info');}else{P.openUntil=0;}}
  if(ok&&idx<0)try{specTry(P.target);}catch(e){}
  return ok;};}
/* ---------- 2. Weave Resist + Parry; 4. traps, vehicles ---------- */
const nresChance=()=>clamp(40*skR('nres'),0,45);
const parryPct=()=>{const W=WTYPES[specWt()];return W&&W.melee?clamp(15*skR('parry'),0,18):0;};
const trapRed=()=>clamp(0.35*skR('trapd'),0,0.4);
const holdChance=()=>clamp(0.7*skTr('vehic'),0,0.7);
function skuResist(){if(Math.random()*100<nresChance()){floatText(tmpV.set(P.pos.x,P.pos.y+2.4,P.pos.z),'Resisted','dodge');P.resists=(P.resists||0)+1;return true;}return false;}
{const _as=applySlow;applySlow=function(mul,dur,name){if(!P.mount&&!SKU.inChill&&name!=='Wading'&&skuResist())return;return _as.apply(this,arguments);};}
{const _ac=addChill;addChill=function(n,src){if(P.dead)return;if(skuResist())return;SKU.inChill=1;try{return _ac.apply(this,arguments);}finally{SKU.inChill=0;}};}
{const _hz=dunHazDmg;dunHazDmg=function(k){return Math.max(2,Math.round(_hz(k)*(1-trapRed())));};}
function teleHit(amt,src){const L=(DUN&&DUN.tele||[]).concat(typeof WTELE!=='undefined'?WTELE:[]);return L.some(t=>t.dmg===amt&&t.src===src&&T>=t.at);}
{const _dp=dmgPlayer;dmgPlayer=function(amt,src,noDodge,pure){if(P.dead)return _dp.apply(this,arguments);
  if(src&&src.T&&!src.T.ranged&&!noDodge&&src.pos&&dist2D(src.pos,P.pos)<7&&Math.random()*100<parryPct()){P.lastCombat=T;P.parries=(P.parries||0)+1;
    floatText(tmpV.set(P.pos.x,P.pos.y+2,P.pos.z),'Parried','dodge');tone(900,0.06,'square',0.03,600);if(!validTarget())P.target=src;
    const m=0.5*(basicAb().mult||1);later(0.15,()=>{if(!src.dead&&enemies.includes(src)&&dist2D(src.pos,P.pos)<7)dmgEnemy(src,m);});return;}
  if(teleHit(amt,src))amt=amt*(src?1-clamp(0.2*skR('nres'),0,0.2):1-trapRed());
  let held=null;if(P.mount&&Math.random()<holdChance()){held=P.mount;P.mount=null;}
  try{return _dp.call(this,amt,src,noDodge,pure);}finally{if(held){P.mount=held;if(P.dead)dismount();else floatText(tmpV.set(P.pos.x,P.pos.y+2.6,P.pos.z),'Held on','info');}}};}
{const _mm=moveMul;moveMul=function(){const v=_mm.apply(this,arguments);if(P.mount)return v*(1+0.25*skTr('vehic'));return P.sneak?v*(0.5+0.3*Math.min(1,skR('conceal'))):v;};}
function mapNavK(){try{return 1+(DUN?0.25:0.5)*skTr('mapnav');}catch(e){return 1;}}
/* ---------- 3/4. dungeons: perception, trap disarm, strongboxes (Breaking & Entry) ---------- */
const spotR=()=>6+16*Math.min(1.2,skR('percep'));
const trapChance=()=>clamp(0.3+0.7*skR('trapd'),0.2,0.97);
const lockChance=()=>clamp(0.2+0.8*skR('bne'),0.15,0.97);
function skuMark(d,o,col){const m=new THREE.Mesh(teleRing,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:0.9,depthWrite:false}));const r=o.r?Math.min(o.r,2.2):1.1;m.scale.set(r,1,r);
  m.position.set(o.x,(o.y!=null?o.y:heightAt(o.x,o.z))+0.1,o.z);d.group.add(m);o.mk=m;return m;}
function skuBoxes(d){if(!d.rooms||!d.areas||d.apt||d.vg||!d.th)return;const rooms=d.areas.filter(A=>A.kind==='room'&&!A.boss&&!A.h&&A.g&&A.w>=14&&A.d>=14);if(rooms.length<3)return;
  const n=rooms.length>=6?2:1;const pool=rooms.slice(1);let made=0;
  for(let t=0;t<120&&made<n&&pool.length;t++){const A=pool[Math.floor(Math.random()*pool.length)];if(A.skuBox)continue;
    const sd=Math.random()<0.5?1:-1,off=rand(1.6,3.6),x=sd>0?A.x1-off:A.x0+off,z=A.z0+3+Math.random()*(A.d-6);
    if(A.blocked&&A.blocked(x,z,0.9))continue;if(circles.some(c=>Math.hypot(c.x-x,c.z-z)<c.r+1.4))continue;
    const g=new THREE.Group();g.position.set(x,A.y,z);g.rotation.y=sd>0?-Math.PI/2:Math.PI/2;
    part(g,geoBox,M(0x4a5058),0,0.42,0,1.3,0.84,0.95);const lid=part(g,geoBox,M(0x5e6670),0,0.92,0,1.36,0.16,1.0);
    part(g,geoBox,M(0x2a2e34),0,0.5,0,1.34,0.12,0.99);const lk=part(g,geoBox,new THREE.MeshBasicMaterial({color:0xff4a3a}),0,0.6,0.5,0.24,0.26,0.05);
    A.g.add(g);const c={x,z,y:A.y,kind:'locked',opened:false,lid,g,area:A,lk,jam:0,tries:0};d.chests.push(c);circles.push({x,z,r:0.85});
    const ob=A.blocked;A.blocked=(px,pz,r)=>Math.hypot(px-x,pz-z)<r+1.6||(ob?ob(px,pz,r):false);A.skuBox=c;made++;}
  SKU.boxes=made;}
{const _bd=buildDungeon;buildDungeon=function(d){const r=_bd.apply(this,arguments);try{skuBoxes(d);}catch(e){}return r;};}
function skuDunTick(){const d=DUN;if(!d||!d.areas||P.dead)return;const p=P.pos,sr=spotR();
  for(const q of d.plates)if(!q.spot&&q.armed&&Math.hypot(q.x-p.x,q.z-p.z)<sr){q.spot=1;skuMark(d,q,0xff3b2f);floatText(tmpV.set(p.x,p.y+2.4,p.z),'Trap spotted','info');}
  for(const v of d.vents)if(!v.spot&&!v.dis&&Math.hypot(v.x-p.x,v.z-p.z)<sr*0.8){v.spot=1;}
  const nr=6+20*Math.min(1.2,skR('percep'));
  for(const s of d.secrets)if(!s.found&&!s.noted&&Math.hypot(s.x-p.x,s.z-p.z)<nr){s.noted=1;toast('🔍 Perception: something is odd about a wall nearby');}}
{const _fi=dunFeatInteract;dunFeatInteract=function(p){const n=_fi.apply(this,arguments);const d=DUN;
  if(n&&n.t==='chest'&&n.o.kind==='locked'){const o=n.o;n.label=T<o.jam?'🔐 Lock jammed ('+Math.ceil(o.jam-T)+'s)':'🔐 Pick the lock · Breaking & Entry '+eff('bne')+' · '+Math.round(lockChance()*100)+'%';return n;}
  if(n||!d||!d.areas)return n;
  for(const q of d.plates)if(q.spot&&q.armed&&Math.hypot(p.x-q.x,p.z-q.z)<2.4)return {k:'dfeat',t:'trap',o:q,label:'🪤 Disarm the pressure plate · '+Math.round(trapChance()*100)+'%'};
  for(const v of d.vents)if(v.spot&&!v.dis&&Math.hypot(p.x-v.x,p.z-v.z)<2.6)return {k:'dfeat',t:'vent',o:v,label:'🪤 Jam the vent · '+Math.round(trapChance()*100)+'%'};
  return null;};}
function skuLoot(c){const d=DUN,lv=clamp(d.lvMid||d.D.lvl[0],1,MAXLVL);const items=[];let r=rollRarityL(lv,35);if(r<1)r=1;items.push(genItem(lv,null,r));
  if(Math.random()<0.3){const dk=genDiskForLevel(lv);if(dk)items.push(dk);}P.credits+=40*lv;
  items.forEach((it,i)=>{const a=i/items.length*6.28+0.4;dropLoot(c.x+Math.cos(a)*1.5,c.z+Math.sin(a)*1.5,it);});d.chestsOpened=(d.chestsOpened||0)+1;return items;}
{const _fd=dunFeatDo;dunFeatDo=function(n){const d=DUN;if(!d||!n)return _fd.apply(this,arguments);const o=n.o;
  if(n.t==='chest'&&o&&o.kind==='locked'){if(o.opened)return false;if(T<o.jam){warn('The lock is jammed');return true;}o.tries++;
    if(Math.random()<lockChance()){o.opened=true;o.lk.material.color.set(0x6dff8a);skuLoot(o);SFX.coin();toast('🔐 Strongbox opened');P.picks=(P.picks||0)+1;return true;}
    o.jam=T+12;tone(1400,0.12,'square',0.04,-900);dmgPlayer(Math.max(3,Math.round(S.maxHp*0.06)),null,true,true);floatText(tmpV.set(P.pos.x,P.pos.y+2.4,P.pos.z),'Zap! Lock jammed','info');return true;}
  if(n.t==='trap'||n.t==='vent'){if((n.t==='trap'&&!o.armed)||o.dis)return false;
    if(Math.random()<trapChance()){o.dis=1;if(n.t==='trap'){o.armed=false;o.re=Infinity;}else o.next=Infinity;if(o.mk)o.mk.material.color.set(0x6dff8a);
      d.trapsDisarmed=(d.trapsDisarmed||0)+1;P.disarms=(P.disarms||0)+1;SFX.quest();toast(n.t==='trap'?'🪤 Pressure plate disarmed':'🪤 Vent jammed');return true;}
    if(n.t==='trap'){o.armed=false;o.re=T+7;for(const ox of [-2.2,0,2.2])telegraph(null,ox,o.z,1.5,0.9,10+d.lvMid*2.4,'Trap');d.trapsSprung=(d.trapsSprung||0)+1;}
    else{o.next=0;}warn('Disarm failed: it went off!');return true;}
  return _fd.apply(this,arguments);};}
{const _dm=dunMini2;dunMini2=function(c,tf,sc){_dm.apply(this,arguments);const d=DUN;if(!d)return;const nav=skTr('mapnav')>=0.35;
  for(const ch of d.chests)if(ch.kind==='locked'&&!ch.opened&&(ch.area.seen||nav)){const q=tf(ch.x,ch.z);c.fillStyle='#ff5a4a';c.strokeStyle='#000';c.lineWidth=1.5;c.fillRect(q[0]-5,q[1]-4,10,8);c.strokeRect(q[0]-5,q[1]-4,10,8);}
  for(const s of d.secrets)if(!s.found&&(s.noted||(nav&&s.area&&s.area.parent&&s.area.parent.seen))){const q=tf(s.x,s.z);c.fillStyle='#ff9ae8';c.font='bold 18px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('?',q[0],q[1]);}
  for(const q0 of d.plates)if(q0.spot&&!q0.dis){const q=tf(q0.x,q0.z);c.strokeStyle='#ff3b2f';c.lineWidth=2;c.strokeRect(q[0]-4,q[1]-4,8,8);}};}
/* ---------- 5. First Aid ---------- */
function aidCd(){return Math.round(45-25*Math.min(1,skR('faid')));}
function firstAid(){if(P.dead||state!=='play')return false;P.scd=P.scd||{};if((P.scd.faid||0)>T){warn('First Aid is recharging ('+Math.ceil(P.scd.faid-T)+'s)');return false;}
  if(inCombat()||T-P.lastCombat<5){warn('You can\'t bandage up in combat');return false;}if(P.hp>=S.maxHp-0.5){warn('Already at full health');return false;}
  if(P.mount)dismount();startCast('🩹 First Aid',3,()=>{P.scd.faid=T+aidCd();healPlayer(S.maxHp*(0.25+0.35*Math.min(1.2,skR('faid'))));SFX.heal();},{still:true});return true;}
{const _us=useStim;useStim=function(){const n=P.stims,h=P.hp;const r=_us.apply(this,arguments);if(P.stims<n&&!P.dead){const x=Math.round(S.maxHp*0.4*0.3*Math.min(1,skTr('faid')));if(x>0)P.hp=Math.min(S.maxHp,P.hp+x);}return r;};}
/* ---------- per-frame upkeep, HUD, keys ---------- */
{const _up=updProfK;updProfK=function(dt){_up.apply(this,arguments);
  if(P.sneak){if(P.mount||P.dead||P.lastCombat>P.sneakT0||state!=='play')sneakEnd();else if(!PK.fade)fadeModel(true);}
  SKU.spotT+=dt;if(SKU.spotT>0.25){SKU.spotT=0;try{skuDunTick();}catch(e){}}
  SKU.uiT+=dt;if(SKU.uiT>0.2){SKU.uiT=0;const a=$('#bAid'),s=$('#bSneak');if(a){const cd=Math.max(0,((P.scd||{}).faid||0)-T);a.querySelector('.ct').textContent=cd>0?Math.ceil(cd):'';a.classList.toggle('cooling',cd>0);}
    if(s)s.style.boxShadow=P.sneak?'0 0 0 3px #5ff2ff inset':'';}};}
{const _ch=profKChips;profKChips=function(){let b=_ch.apply(this,arguments);if(P.sneak)b+=`<span class="bf">🥷<b>Sneak</b></span>`;return b;};}
{const _hd=hudDeclutterInit;hudDeclutterInit=function(){const q=$('#quick');if(q&&!$('#bAid')){
    q.insertAdjacentHTML('beforeend','<button class="ab small" id="bAid" title="First Aid (Shift+F)"><span class="ic">🩹</span><span class="cd"></span><span class="ct"></span></button><button class="ab small" id="bSneak" title="Sneak (Shift+C)"><span class="ic">🥷</span><span class="cd"></span><span class="ct"></span></button>');}
  _hd.apply(this,arguments);if($('#bAid')){btn('#bAid',()=>firstAid());btn('#bSneak',()=>sneakToggle());}};}
addEventListener('keydown',e=>{if(!e.shiftKey||state!=='play'||panelOpen||(e.target&&e.target.tagName==='INPUT'))return;
  if(e.code==='KeyC'){e.stopImmediatePropagation();sneakToggle();}else if(e.code==='KeyF'){e.stopImmediatePropagation();firstAid();}},true);
/* ---------- Skills panel: AO-style groups; summary lines ---------- */
const SK_GROUPS=[['Body & Defence',['body','pool','evade','nres','parry','run']],['Weapons & Weaves',['melee','ranged','weave','minit','rinit','pinit','winit']],
  ['Special Attacks',['aimed','fling','burst','fauto','fast','brawl','dimach','sneak']],['Stealth & Exploring',['conceal','percep','trapd','bne','mapnav','vehic']],['Healing & Trade',['treat','faid','fab','ia']]];
{const _os=openSkills;openSkills=function(){_os.apply(this,arguments);try{
    const h=[...document.querySelectorAll('#pbody .h4')].find(x=>x.textContent==='Skills');if(!h)return;const col=h.parentNode;const ab=[...col.querySelectorAll('.h4')].find(x=>x.textContent==='Active buffs');
    const rows={};for(const r of col.querySelectorAll(':scope > .sk')){const b=r.querySelector('[data-act="raise"]');if(b)rows[b.dataset.s]=r;}
    for(const [nm,list] of SK_GROUPS){const have=list.filter(s=>rows[s]);if(!have.length)continue;const g=document.createElement('div');g.className='skgrp';
      g.innerHTML='<div class="h4" style="margin-top:10px;font-size:12px;opacity:.85">'+nm+'</div>'+(nm==='Special Attacks'?'<div class="st" style="opacity:.8;margin:0 0 4px">'+specNote()+'</div>':'');
      for(const s of have)g.appendChild(rows[s]);col.insertBefore(g,ab||null);}}catch(e){}};}
function specNote(){const L=specList(),W=WTYPES[specWt()];if(!L.length)return 'Your '+(W?W.n:'weapon')+' has no special attacks (Weave weapons use Weaves). Sneak Attack works with any weapon.';
  return 'Your '+(W?W.n:'weapon')+' uses '+L.map(s=>SPEC[s].ic+' '+SPEC[s].n).join(' and ')+'. They fire on their own while you auto-attack.';}
{const _sh=statsHtml;statsHtml=function(){let h=_sh.apply(this,arguments);try{const L=specList();
  const sp=L.length?L.map(s=>SPEC[s].ic+' '+SPEC[s].n+' ×'+specMult(s).toFixed(2)+(SPEC[s].hits?' ×'+SPEC[s].hits+' shots':'')+' every '+specCd(s)+'s').join(' · '):'none with this weapon';
  const pp=parryPct();
  h+=`<div class="stats" style="margin-top:6px">⚔ Special attacks: ${sp}<br>🗡 Sneak Attack ×${sneakMul().toFixed(1)} · 🛡 Weave Resist ${Math.round(nresChance())}%${pp?' · Parry '+pp.toFixed(1)+'%':''} · 🪤 Traps −${Math.round(trapRed()*100)}% damage, disarm ${Math.round(trapChance()*100)}% · 🔐 Lockpick ${Math.round(lockChance()*100)}%<br>🗺 Minimap range ×${mapNavK().toFixed(2)} · 🛵 Vehicle +${Math.round(25*skTr('vehic'))}%, stay mounted ${Math.round(holdChance()*100)}% · 🩹 First Aid ${Math.round((0.25+0.35*Math.min(1.2,skR('faid')))*100)}% every ${aidCd()}s</div>`;}catch(e){}return h;};}
function skuExports(){return {SPEC,SPEC_K,WSPEC,SKU_NEW,SK_GROUPS,SKU,skR,skTr,specList,specCd,specMult,specTry,sneakToggle,sneakEnd,sneakMul,sneakAggroK,nresChance,parryPct,trapRed,trapChance,lockChance,holdChance,mapNavK,firstAid,aidCd,skuBoxes,skuDunTick};}
