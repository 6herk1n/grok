/* ================= Build DJ (2026-12-01, Claude): the AO profession pass =================
   Dan: replace the Vyreweaver and the Anthemist with our versions of AO's Agent and Keeper, and bring the "close" professions nearer
   their AO counterparts. Profession ids stay ('weaver', 'harm', 'siege', ...) so saves, team gates, weapons, Weave Discs and the sims keep
   working; the data was re-themed at source (game2/4/14/26/29/30/31/33/34/51/52/55/65/68/69/70: names, kits, weapons, armour, texts).
   This file adds what had no mechanic yet:
   1. Infiltrator (weaver, AO Agent): rifle sniper. Starter kinds for Marksman Shot / Tangle Mine / Toxin Round / Assassin's Mark (they used
      the old Vyre effect functions). False Profession (🎭, from Lv 15): pick another profession; you can then learn that profession's Weave
      Discs and cast its Weaves (its starters come free). Borrowed Weaves keep their own requirements (AO: the Agent still needs the skills)
      and work only while that False Profession is active. Pets, morphs, stealth and the Familiar can't be borrowed (FP_NO).
      Saved: P.fp (profession id), P.fpk (borrowed Weaves learned, kept across switches).
   2. Heal-on-hit (P.lsUntil / P.lsPct / P.lsAlly): while active, your direct hits heal you for a share of max health scaled by the hit's
      multiplier (one heal per 0.35 s), allies within 22 m for the ally share. Kind 'vigour'. Oathkeeper (harm, AO Keeper): Aura of Vigour
      line; Veilblade: Soul Siphon line.
   3. Siegebreaker (AO Enforcer): Rampage (aoeSelf with `taunt`) and the Ground Quake perk turn every enemy hit onto you for N s
      (e.foe cleared + tauntUntil, the pet-taunt rules). Rage (the 'plating' line) also clears slows and ignores new ones for 15 s.
   4. Vanguard (AO Soldier): Mirror Shield line (the reflect kind, moved from the Siegebreaker).
   5. Dreamshaper (AO Bureaucrat): Aide robot line (summon kind, PETDEF aide1-6); isPetProf includes 'mind' (game31).
   6. Riftbinder (AO Meta-Physicist): Rift Insight and Composite Attunement team-buff lines.
   7. Veilblade (AO Shade): Spirit Drain strike line (heals on hit); Umbral Arts perks add opener damage (+3% per Keen Edge rank,
      +5% per Nightblade Mastery rank).
   8. Old Vyreweaver / Anthemist / Siegebreaker characters (P.dj unset and past level 1): one free reset of attribute/skill points and
      perks, a weapon of the new type at the same level and rarity (the old one goes to the pack), party role updated. P.dj = 1 after.
   HD look: Infiltrator rifles use the sniper model (sf_sniper). Exports `djExports`. */
const DJ={lsNext:0,rage:0};
const DJ_OLD={weaver:'Vyreweaver',harm:'Anthemist',siege:'Siegebreaker'};
const djPc=v=>Math.round(v*100)+'%';
// ---------- 1a. Infiltrator starters: data kinds instead of the old Vyre effect functions ----------
(function(){const S={arc:{kind:'nuke',mult:1.8,color:0xffe08a,fx:{el:'kinetic',st:'bolt'}},stasis:{kind:'aoeT',mult:1.3,radius:6,root:4,color:0x9f8cff,fx:{el:'shock',st:'erupt'}},
    leech:{kind:'dot',mult:0.7,dur:8,en:3,color:0x8dff3a,fx:{el:'acid',st:'dot'}},hex:{kind:'hex',dur:12,amp:1.3,weak:0.65,color:0xff5a3a,fx:{el:'kinetic',st:'hex'}}};
  for(const id in S){const w=WEAVES[id];if(!w||w.prof!=='weaver')continue;Object.assign(w,S[id]);delete ABILITY_FX[id];}
  const pr=PROFS.weaver;pr.innate.aimed=(pr.innate.aimed||0)+4;pr.innate.sneak=(pr.innate.sneak||0)+3;})();
// ---------- new Weave lines ----------
function djLine(prof,line,lvls,names,mk){const out=[];lvls.forEach((L,i)=>{const id=i?line+(i+1):line;if(WEAVES[id])throw new Error('DJ weave clash '+id);
    const name=i===0?names[0]:(i===lvls.length-1&&names[1]?names[1]:names[0]+' '+XM_ROMAN(i+1));
    const w=Object.assign({id,line,tier:i+1,prof,lvl:L,name,dj:1,range:0,needTarget:false},mk(i,L));if(w.cost)w.cost=Math.round(w.cost);w.req=wreq(prof,L);w.desc=djDesc(w)+(i===lvls.length-1&&lvls.length>2?' Top rank.':'');
    WEAVES[id]=w;out.push(w);});return out;}
function djDesc(w){const mods=m=>Object.keys(m||{}).map(k=>STATN[k]||k).join(', ');switch(w.kind){
  case 'reflect':return 'Raise a mirror shield for '+w.dur+'s: take '+djPc(w.dr)+' less damage and reflect '+djPc(w.pct)+' of every hit back at the attacker.';
  case 'summon':return w.petDesc;
  case 'teambuff':return 'Team buff ('+Math.round(w.dur/60)+' min): you gain more '+mods(w.tmods)+' (growing with your level)'+(w.ally?'; companions and pets deal +'+djPc(w.ally)+' damage':'')+(w.allyDr?(w.ally?' and':'; companions and pets')+' take '+djPc(w.allyDr)+' less damage':'')+'.';
  case 'strike':return 'Melee strike for '+djPc(w.mult)+' damage that drains life: it heals you for '+djPc(w.heal)+' of max health.';
  case 'vigour':return (w.lsAlly?'Aura':'Self-buff')+' ('+(w.dur>=60?Math.round(w.dur/60)+' min':w.dur+'s')+'): your hits heal you for up to '+djPc(w.ls*2)+' of max health each'+(w.lsAlly?' and allies within 22m for up to '+djPc(w.lsAlly*2):'')+' (more for heavier hits)'+(w.tmods?'; also more '+mods(w.tmods):'')+'.';}
  return '';}
// 4. Vanguard: Mirror Shield (AO Soldier's reflect shields)
djLine('vanguard','mirror',[12,30,50,72,96,130,170,210],['Mirror Shield','Total Mirror Shield'],i=>({icon:'🪞',kind:'reflect',cost:25+i*8,cd:40,dur:8,dr:Math.min(0.35,0.15+i*0.025),pct:Math.min(0.33,0.12+i*0.03),fx:{el:'radiant',st:'self'}}));
// 5. Dreamshaper: Aide robots (AO Bureaucrat pets)
Object.assign(PETDEF,{
  aide1:{name:'Clerk Drone',tier:1,hp:1.1,dmg:0.75,range:2.4,melee:true,atkCd:1.3,speed:7.6,build:'crawler',h:1.1,hitR:0.8,col:0x8a5a9a,proj:0xff9ae8,dr:0.12},
  aide2:{name:'Enforcement Unit',tier:2,hp:1.45,dmg:1.0,range:2.6,melee:true,atkCd:1.4,speed:7.4,build:'brawler',h:2.1,hitR:0.9,col:0x7a4a8a,proj:0xff9ae8,dr:0.2},
  aide3:{name:'Compliance Walker',tier:3,hp:1.65,dmg:1.25,range:16,melee:false,atkCd:1.7,speed:7.0,build:'walker',h:2.5,hitR:0.9,col:0x6a3a7a,proj:0xff9ae8,dr:0.22},
  aide4:{name:'Arbiter Frame',tier:4,hp:2.05,dmg:1.5,range:2.8,melee:true,atkCd:1.35,speed:7.6,build:'brawler',h:2.4,hitR:1.0,col:0x5a2a6a,proj:0xffd0ff,dr:0.3},
  aide5:{name:'Magistrate Warframe',tier:5,hp:2.45,dmg:1.8,range:19,melee:false,splash:3,atkCd:1.55,speed:8,build:'sentinel',h:1.6,hitR:1.0,col:0x4a1a5a,proj:0xffd0ff,dr:0.34},
  aide6:{name:'High Tribunal',tier:6,hp:2.9,dmg:2.1,range:20,melee:false,splash:3.5,atkCd:1.5,speed:8.2,build:'sentinel',h:1.8,hitR:1.1,col:0x3a0a4a,proj:0xffffff,dr:0.38}});
djLine('mind','aide',[6,20,38,60,90,140],['Summon Aide','High Tribunal'],i=>{const id='aide'+(i+1),d=PETDEF[id];return {icon:'🤖',kind:'summon',pet:id,cost:30,cd:6,
  petDesc:'Calls your robot aide, a '+d.name+': it '+(d.melee?'holds enemies on itself in melee':'shoots your target from range')+' and fights beside you. Recast to replace it.'};});
// 6. Riftbinder: big team buffs (AO Meta-Physicist)
djLine('binder','riftinsight',[8,22,40,60,84,110,150,190],['Rift Insight','Rift Omniscience'],i=>({icon:'🌀',kind:'teambuff',cost:24+i*6,cd:10,dur:180,ally:Math.round((0.06+i*0.015)*100)/100,
  tmods:{weave:[Math.round(6*(1+i*0.3)),Math.round(0.6*(1+i*0.25)*100)/100],int:[3+i,Math.round(0.25*(1+i*0.2)*100)/100],psy:[3+i,Math.round(0.25*(1+i*0.2)*100)/100]}}));
djLine('binder','composite',[16,34,56,80,105,140,180],['Composite Attunement','Grand Composite'],i=>({icon:'🧬',kind:'teambuff',cost:26+i*6,cd:10,dur:180,allyDr:Math.round((0.04+i*0.01)*100)/100,
  tmods:{wpn:[Math.round(6*(1+i*0.3)),Math.round(0.6*(1+i*0.25)*100)/100],treat:[4+i,Math.round(0.4*(1+i*0.2)*100)/100],evade:[4+i,Math.round(0.4*(1+i*0.2)*100)/100]}}));
// 7. Veilblade: Spirit Drain (AO Shade drains) and Soul Siphon
djLine('shade','spiritdrain',[6,18,32,46,60,76,92,110,140,170,200,215],['Spirit Drain','Soul Devourer'],(i,L)=>{const R=wv2Ref('ambush',L);
  return {icon:'👻',kind:'strike',range:4,needTarget:true,cd:6,mult:Math.round(R.r*6*0.55*100)/100,heal:Math.round((0.04+i*0.003)*1000)/1000,cost:Math.max(10,R.cost*0.9),color:0x9a5aff,fx:{el:'void',st:'melee'}};});
djLine('shade','soulsiphon',[22,50,80,120,170],['Soul Siphon','Soul Feast'],i=>({icon:'🫀',kind:'vigour',cost:30+i*8,cd:60,dur:60,ls:Math.round((0.004+i*0.001)*10000)/10000,tmods:{crit:[2,0.05]},fam:'self'}));
// 2. Oathkeeper: Aura of Vigour (AO Keeper's healing auras)
djLine('harm','vigour',[4,16,30,46,64,84,104,134,164,194,212],['Aura of Vigour','Aura of the Undying'],i=>({icon:'💛',kind:'vigour',cost:24+i*5,cd:10,dur:120,ls:Math.round((0.004+i*0.0008)*10000)/10000,
  lsAlly:Math.round((0.002+i*0.0004)*10000)/10000,tmods:{treat:[4,0.3]},fam:'team'}));
// Oathkeeper Smite: a melee strike (the W3 line was generated as a nuke)
for(const w of Object.values(WEAVES))if(w.prof==='harm'&&w.line==='shrill'){w.kind='strike';w.range=4;w.needTarget=true;w.desc='Melee strike for '+djPc(w.mult)+' damage.'+(/Top rank/.test(w.desc)?' Top rank.':'');}
// Rage (Siegebreaker 'plating' line)
for(const w of Object.values(WEAVES))if(w.prof==='siege'&&w.line==='plating'){w.rage=1;if(!/slows/.test(w.desc))w.desc+=' Casting it also breaks free of slows and ignores new ones for 15s.';}
// 1b. False Profession (starter, usable from Lv 15)
{const fp={id:'falseprof',line:'falseprof',tier:1,prof:'weaver',lvl:1,name:'False Profession',icon:'🎭',cost:0,cd:30,range:0,needTarget:false,kind:'fp',starter:true,req:[],fam:'util',
  desc:'From level 15: take on another profession\'s identity. You can learn its Weave Discs and cast its Weaves (their usual requirements apply) while it is your False Profession. Pets, morphs and stealth can\'t be borrowed.'};
  WEAVES.falseprof=fp;PROFS.weaver.abilities.push(fp);}
Object.assign(SIM_KIND,{vigour:'setup'});Object.assign(WV_KF,{vigour:'self',fp:'util'});
for(const w of Object.values(WEAVES))if(w.dj&&SIM_KIND[w.kind]!=='dmg'&&w.kind!=='summon'&&w.kind!=='teambuff'&&w.kind!=='vigour')w.simSkip=1;

// ---------- 2. heal-on-hit ----------
const djLsOn=()=>T<(P.lsUntil||0);
KIND.vigour=(t,a)=>{P.lsUntil=T+a.dur;P.lsPct=a.ls;P.lsAlly=a.lsAlly||0;addBuff(a.line,a.name,a.icon,a.dur,a.tmods?tmodsAt(a.tmods,P.level,1):{});
  if(a.lsAlly)ringFx(P.pos.x,P.pos.z,0xffd76a,8,0.9);SFX.heal();};
{const _de=dmgEnemy;dmgEnemy=function(e,mult){const alive=e&&!e.dead;const r=_de.apply(this,arguments);
  try{if(alive&&DA.out&&djLsOn()&&!P.dead&&T>=DJ.lsNext){DJ.lsNext=T+0.35;const k=Math.min(2,Math.max(0.4,mult||1));healPlayer(S.maxHp*P.lsPct*k);
    if(P.lsAlly)for(const al of allies)if(!al.dead&&dist2D(al.pos,P.pos)<22)allyHeal(al,al.maxHp*P.lsAlly*k);}}catch(err){}return r;};}
// ---------- 3. taunt on area strikes, Rage ----------
{const _as=KIND.aoeSelf;KIND.aoeSelf=function(t,a){const r=_as.apply(this,arguments);
  if(a&&a.taunt){let n=0;for(const e of enemies)if(!e.dead&&!e.guard&&dist2D(e.pos,P.pos)<(a.radius||6)+(e.hitR||0.5)){e.foe=null;e.tauntUntil=T+a.taunt;if(e.state!=='chase')aggro(e);n++;}
    if(n&&!SIMP)floatText(tmpV.set(P.pos.x,P.pos.y+2.8,P.pos.z),'Taunt ×'+n,'info');}return r;};}
{const _sl=applySlow;applySlow=function(){if(T<DJ.rage)return;return _sl.apply(this,arguments);};}
// casting gates (False Profession) and Rage's cleanse
{const _ua=useAbility;useAbility=function(idx){let ab=null;if(idx>=0&&!P.dead){ab=abDef(barIds()[idx]);
    if(ab&&ab.kind==='fp'){if(P.level<15){warn('🎭 False Profession opens at level 15');return false;}if(state!=='play')return false;openFp();return true;}
    if(ab&&WEAVES[ab.id]&&P.prof==='weaver'&&ab.prof!=='weaver'&&ab.prof!=='any'&&PROFS[ab.prof]&&ab.prof!==P.fp){warn('🎭 '+ab.name+' needs False Profession: '+PROFS[ab.prof].name);return false;}}
  const r=_ua.apply(this,arguments);
  if(r&&ab&&ab.rage){DJ.rage=T+15;P.slowUntil=0;if(!SIMP)floatText(tmpV.set(P.pos.x,P.pos.y+2.6,P.pos.z),'Rage!','info');}return r;};}
// ---------- 7. Shade opener perks ----------
{const _ot=openerTake;openerTake=function(){const m=_ot.apply(this,arguments);if(!m||P.prof!=='shade')return m;const pk=P.perks||{};return m*(1+0.03*(pk.keenedge|0)+0.05*(pk.m_umbra|0));};}
if(PERKS.keenedge)PERKS.keenedge.txt+=' (and +3% opener damage per rank)';if(PERKS.m_umbra)PERKS.m_umbra.txt+=' (and +5% opener damage per rank)';

// ---------- 1c. False Profession ----------
const FP_NO=new Set(['summon','pet','petheal','petbuff','taunt','morph','familiar','stealth','fp','splice']);
function fpOk(w){return !!w&&!!PROFS[w.prof]&&w.prof!=='weaver'&&!w.excl&&!w.rare&&!w.mab&&!w.perk&&!w.needPet&&!FP_NO.has(w.kind);}
function fpSet(k){if(P.prof!=='weaver'||!PROFS[k]||k==='weaver')return false;if(inCombat()){warn('Break away from the fight first');return false;}
  P.fp=k;P.fpk=P.fpk||[];for(const a of PROFS[k].abilities||[]){const w=WEAVES[a.id];if(!fpOk(w))continue;if(!P.known.includes(w.id))P.known.push(w.id);if(!P.fpk.includes(w.id))P.fpk.push(w.id);}
  P.cds.falseprof=T+30;banner('🎭 FALSE PROFESSION',PROFS[k].name);log('🎭 You pass as a <b>'+esc(PROFS[k].name)+'</b>: its starter Weaves are in your 📖 Weave Book, and its Weave Discs are yours to learn.');setupHud();save();return true;}
function openFp(){const cur=P.fp;const own={};for(const id of P.fpk||[]){const w=WEAVES[id];if(w)own[w.prof]=(own[w.prof]||0)+1;}
  const rows=Object.keys(PROFS).filter(k=>k!=='weaver').map(k=>{const p=PROFS[k];return `<button class="item${k===cur?' sel':''}" data-act="fpset" data-p="${k}"><span class="ico" style="color:#${p.color.toString(16).padStart(6,'0')}">●</span><span style="flex:1;min-width:0"><div class="nm">${esc(p.name)} <span style="opacity:.6;font-size:12px">${esc(p.role)}</span>${k===cur?' <span class="tag wb">active</span>':''}</div><div class="st">${own[k]?own[k]+' borrowed Weave'+(own[k]>1?'s':'')+' learned':'Nothing borrowed yet'}</div></span></button>`;}).join('');
  openPanel('🎭 FALSE PROFESSION',`<div class="stats">Pick the profession you pass as. While it is active you can learn its Weave Discs and cast its Weaves (with their usual skill requirements), as AO's Agent does. Borrowed Weaves you have learned stay in your Weave Book; they only work while their profession is your False Profession. Pets, morphs and stealth can't be borrowed. Switching needs you out of combat.</div>${rows}`,'fp');}
{const _sa=stage3Act;stage3Act=function(a,b){if(a==='fpset'){if(fpSet(b.dataset.p))openFp();return true;}if(a==='fpopen'){openFp();return true;}return _sa.apply(this,arguments);};}
{const _ld=learnDisk;learnDisk=function(id){const it=P.inv.find(x=>x.id===id);const w=it&&isDisk(it)?WEAVES[it.wid]:null;
  if(!w||P.prof!=='weaver'||w.prof==='weaver'||w.prof==='any')return _ld.apply(this,arguments);
  if(w.prof!==P.fp||!fpOk(w)){warn(fpOk(w)?'🎭 Set your False Profession to '+PROFS[w.prof].name+' to learn this':profName(w.prof)+' only');return false;}
  if(P.known.includes(w.id)){warn('You already know '+w.name);return false;}if(!tierOk(it)){warn('🔒 '+w.name+': '+tierMiss(it)+'. You are Tier '+pTier()+'.');return false;}
  const miss=(it.req||[]).find(r=>eff(r.s)<r.v);if(miss){warn('Need '+(miss.v-eff(miss.s))+' more '+STATN[miss.s]);return false;}
  if(stackN(it)>1)it.n--;else P.inv.splice(P.inv.indexOf(it),1);P.known.push(w.id);(P.fpk=P.fpk||[]).push(w.id);SFX.quest();toast('🎭 Borrowed: '+w.name);
  log('🎭 You learned <b>'+esc(w.name)+'</b> ('+esc(PROFS[w.prof].name)+'). Place it from the 📖 Weave Book; it works while '+esc(PROFS[w.prof].name)+' is your False Profession.');save();if(panelOpen==='book')openBook();return true;};}
{const _gd=genDiskForLevel;genDiskForLevel=function(lv,ctx,own){if(P&&P.prof==='weaver'&&P.fp&&!W3SIM()&&Math.random()<0.25){
    const pool=Object.values(WEAVES).filter(w=>w.prof===P.fp&&fpOk(w)&&!w.starter&&w.lvl<=lv+2&&w.lvl>=lv-4&&w.src3!=='elite');if(pool.length)return genDisk(pick(pool).id);}
  return _gd.apply(this,arguments);};}
{const _ws=weaveState;weaveState=function(s){const r=_ws.apply(this,arguments);if(!s||s.prof!=='weaver'||!Array.isArray(s.fpk))return r;
  const ex=s.fpk.filter(id=>typeof id==='string'&&fpOk(WEAVES[id]));if(!ex.length)return r;r.known=[...new Set(r.known.concat(ex))];
  if(Array.isArray(s.slots))r.slots=r.slots.map((id,i)=>id||(ex.includes(s.slots[i])?s.slots[i]:null));return r;};}
{const _ff=futureFields;futureFields=function(s){s=s||{};return Object.assign(_ff.apply(this,arguments),{fp:PROFS[s.fp]&&s.fp!=='weaver'?s.fp:null,
  fpk:Array.isArray(s.fpk)?s.fpk.filter(id=>typeof id==='string'&&WEAVES[id]).slice(0,400):[],dj:s.dj?1:0});};}
// Weave Book: the False Profession line at the top for Infiltrators
{const _ob=openBook;openBook=function(){const r=_ob.apply(this,arguments);try{if(P.prof==='weaver'&&typeof pbody!=='undefined'&&pbody){const d=document.createElement('div');d.className='stats';d.style.marginBottom='6px';
  const n=(P.fpk||[]).filter(id=>WEAVES[id]&&WEAVES[id].prof===P.fp).length;
  d.innerHTML=P.level<15?'🎭 <b>False Profession</b> opens at level 15.':`🎭 False Profession: <b>${P.fp?esc(PROFS[P.fp].name):'none'}</b>${P.fp?' · '+n+' borrowed Weave'+(n===1?'':'s')+' learned':''} <button class="sbtn alt" data-act="fpopen">${P.fp?'Change':'Choose'}</button>`;pbody.insertBefore(d,pbody.firstChild);}}catch(e){}return r;};}

// ---------- 8. old characters of the re-themed professions ----------
const DJ_WT={weaver:'rifle',harm:'blade',siege:'blade'};
function djMigrate(){const k=P.prof,out=[];
  P.ab={};P.sb={};P.sp=spTotal(P.level);out.push('attribute and skill points refunded');
  if(ppSpent(P.perks)){P.slots=P.slots.map(id=>id&&PERK_AB[id]?null:id);P.perks={};P.pp=ppAvail();out.push('perk points refunded');}
  const w=P.eq&&P.eq.weapon,want=DJ_WT[k];
  if(w&&want&&w.wt!==want&&!w.uniq&&!w.fac){const nw=genItem(Math.max(1,w.lvl||P.level),'weapon',w.r||0,{wt:want});if(nw&&invAdd(w)){P.eq.weapon=nw;out.push('a '+WTYPES[want].n.toLowerCase()+' equipped ('+esc(nw.name)+'; your old weapon is in your pack)');}
    else if(nw&&invAdd(nw))out.push('a '+WTYPES[want].n.toLowerCase()+' in your pack ('+esc(nw.name)+')');}
  if(P.party&&P.party.role!==ROLE[k])P.party.role=ROLE[k];
  calcStats();if(typeof refreshGearVisual==='function')refreshGearVisual();setupHud();
  banner('🔁 '+PROFS[k].name.toUpperCase(),'Your '+DJ_OLD[k]+' has been reworked');
  log('🔁 Your '+DJ_OLD[k]+' is now a <b>'+esc(PROFS[k].name)+'</b> ('+esc(PROFS[k].role)+'). Your Weaves turned into their new versions. Free this once: '+out.join(', ')+'. Spend your points again in 📈 Skills and ✨ Perks.');}
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{if(!P.dj){if(DJ_OLD[P.prof]&&(P.level>1||P.xp>0||(P.kills|0)>0)&&!window.__drNoSave&&!String(P.id||'').startsWith('sim_'))djMigrate();P.dj=1;save();}}catch(e){P.dj=1;}return r;};}
// ---------- HD look: Infiltrator rifles use the sniper model ----------
HD_WPN.sniper={n:'sf_sniper',L:1.15,ax:'-z',grip:0.3};
{const _hg=hdSyncGun;hdSyncGun=function(H){const w=P.eq&&P.eq.weapon;if(P.prof!=='weaver'||!w||w.wt!=='rifle'||!HD.wpn||!HD.wpn.sniper)return _hg.apply(this,arguments);
  const keep=HD.wpn.rifle;HD.wpn.rifle=HD.wpn.sniper;try{return _hg.apply(this,arguments);}finally{HD.wpn.rifle=keep;}};}
// the W2/W3 library-size checks (smoke test) count the generated libraries, not the Build DJ lines
{const _c2=wv2Count,_c3=wv3Count;const n=p=>Object.values(WEAVES).filter(w=>w.prof===p&&(w.dj||w.kind==='fp')&&!w.excl).length;wv2Count=function(p){return _c2(p)-n(p);};wv3Count=function(p){return _c3(p)-n(p);};}
function djExports(){return {DJ,FP_NO,fpOk,fpSet,openFp,djMigrate,djLine,djLsOn,weaveState:s=>weaveState(s),get rageT(){return DJ.rage;}};}
