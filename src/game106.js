/* ================= Build FD (2026-12-14, Claude): W4 Weave pack: AO nano lines each profession was missing =================
   Source: AO nano strains per profession (Tinkertools strain lists, AO fandom wiki profession pages, AO Universe guides).
   Each AO strain DR lacked becomes a ranked Weave line with original names, built with the W2/W3 rules (game51/52: same table
   shape, wreq() skills, element/style fx, damage anchored to the profession's curve and paced to <=55% of its best line).
   AO -> DR profession map: Soldier vanguard, Agent weaver, Doctor mender, Nano-Technician flux, Fixer runner, Engineer wright,
   Adventurer wild, Meta-Physicist binder, Bureaucrat mind, Keeper harm, Trader exact, Martial Artist fist, Shade shade, Enforcer siege.
   Two new kinds: 'summonitem' (AO Fixer/MP Summon Item: med-stims, First-Aid Kits, a Treatment Kit) and 'egrid' (AO Emergency
   Grid: back to your Save Point from anywhere outside instances, even in combat). Clashing ids/names are skipped, never thrown. */
const WV4_IDS=[];
const BUF=(dur,f)=>(L,i)=>({buff:{dur,mods:LL=>f(LL,i)}});
const TBF=(dur,t,ally)=>(L,i)=>({dur,tmods:t(i),ally:ally||0.3});
const SKB=(keys,b,per,g)=>(LL,i)=>{const o={};for(const k of keys)o[k]=Math.round((b+LL*per)*(1+i*(g||0.3)));return o;};
// [prof,line,kind,icon,el,style,cd,k,levels,[baseName,capName],extra(L,i)]
const WV4_LINES=[
 // ---- Soldier -> Vanguard ----
 ['vanguard','deadcalm','buff','🎯','kinetic','self',120,0,[30,90,150,205],['Dead Calm','Absolute Calm'],BUF(30,(LL,i)=>({crit:5+i*2,power:6+i*3}))],                 // Total Focus
 ['vanguard','riflecraft','buff','🔫','kinetic','self',5,0,[8,40,80,130,180,215],['Rifle Discipline','Rifle Mastery'],BUF(900,SKB(['ranged','wpn'],6,0.5))],   // AR / rifle buffs
 ['vanguard','fullauto','buff','🔥','fire','self',5,0,[20,70,130,190],['Sustained Fire','Endless Barrage'],BUF(900,SKB(['fauto','burst'],5,0.45))],           // Full Auto buff
 ['vanguard','challenge','provoke','📢','kinetic','bolt',6,0,[12,60,120,190],['Draw Fire','Undeniable Target'],(L,i)=>({mult:0.3,taunt:6+i*2,radius:0})], // Timed taunt
 ['vanguard','fieldsiphon','drain','🩸','kinetic','bolt',12,0,[25,85,150,210],['Field Siphon','Battle Siphon'],(L,i)=>({mult:r2(0.9+i*0.15),en:0.05,slow:0.6})], // Drain heal
 // ---- Agent -> Infiltrator ----
 ['weaver','deadeye','buff','🎯','kinetic','self',5,0,[15,60,120,180,215],['Marksman\'s Calm','Killshot Calm'],BUF(900,(LL,i)=>({crit:2+i,aimed:Math.round((5+LL*0.5)*(1+i*0.3))}))], // Executioner/Aimed Shot
 ['weaver','bailout','stealth','💨','void','self',45,0,[25,100,175],['Slip Away','Vanishing Act'],(L,i)=>({dur:10+i*4,opener:r2(1.5+i*0.3)})],                    // Escape nanos
 ['weaver','shadowcloak','buff','🌑','void','self',5,0,[10,55,110,170],['Shadow Cloak','Perfect Concealment'],BUF(900,SKB(['conceal','sneak'],6,0.5))],       // Concealment
 ['weaver','agilecraft','buff','🤸','kinetic','self',5,0,[5,45,100,160,210],['Feline Grace','Perfect Grace'],BUF(900,(LL,i)=>({agi:Math.round((4+LL*0.4)*(1+i*0.3)),sen:Math.round((2+LL*0.25)*(1+i*0.3))}))],
 // ---- Doctor -> Mender ----
 ['mender','vitality','teambuff','❤️','life','team',8,0,[5,30,60,100,150,200],['Vital Surge','Iron Vitality'],TBF(900,i=>({hp:[20+i*25,3+i*1.2]}),0.4)],       // Doctor HP buffs
 ['mender','adrenbloom','buff','💗','life','self',60,0,[20,90,160,215],['Adrenal Bloom','Heart of Iron'],BUF(30,(LL,i)=>({hp:Math.round((20+LL*6)*(1+i*0.35)),dr:2+i}))], // Short HP buffs
 ['mender','fullrestore','heal','✚','life','heal',120,0,[40,120,200],['Full Restoration','Complete Restoration'],(L,i)=>({pct:r2(0.8+i*0.1)})],           // Complete Healing
 ['mender','toxin','dot','☠️','acid','dot',10,0.8,[8,30,55,85,120,160,200],['Bio-Toxin','Necrotic Toxin'],()=>({dur:12})],                                 // DoT line B
 ['mender','regenfield','hot','🌿','life','heal',30,0,[15,70,140,205],['Regen Field','Deep Regeneration'],(L,i)=>({pct:r2(0.015+i*0.005),dur:40})],        // Heal Delta
 // ---- Nano-Technician -> Fluxwright ----
 ['flux','overdrive','buff','⚡','fire','self',5,0,[20,70,130,190],['Lattice Overdrive','Grand Overdrive'],BUF(900,(LL,i)=>({power:4+i*3,weave:Math.round((4+LL*0.4)*(1+i*0.3))}))], // Nano damage multiplier
 ['flux','notumburn','dot','🔥','fire','dot',12,0.8,[10,45,90,140,190],['Notum Burn','Notum Inferno'],()=>({dur:12})],                                   // NT DoT strain B
 ['flux','pinblast','aoeT','📌','frost','erupt',14,0.45,[18,70,130,195],['Pinning Blast','Absolute Pin'],(L,i)=>({radius:3+i*0.5,root:4+i,fam:'cc'})],    // Special effect nukes
 ['flux','nullsphere','absorb','🔮','void','self',120,0,[60,150,210],['Null Sphere','Perfect Null Sphere'],(L,i)=>({abs:shAbsV(L,i,2.2),dur:15,fam:'self',sh:1,cost:Math.round(30+L)})], // Nullity Sphere
 // ---- Fixer -> Glintrunner ----
 ['runner','slipcraft','buff','🌀','shock','self',5,0,[10,45,90,140,190,215],['Slippery Weave','Untouchable'],BUF(900,(LL,i)=>({evade:Math.round((5+LL*0.6)*(1+i*0.3)),run:6+i*3}))], // Dodge line
 ['runner','suppressor','buff','🔫','kinetic','self',5,0,[15,65,125,185],['Suppressor Rig','Perfect Suppressor'],BUF(900,(LL,i)=>({ranged:Math.round((5+LL*0.45)*(1+i*0.3)),aspd:1+i}))], // SMG buff
 ['runner','longhot','hot','💚','life','heal',30,0,[20,80,150,210],['Long Patch','Endless Patch'],(L,i)=>({pct:r2(0.02+i*0.006),dur:60})],                  // Fixer long HoT
 ['runner','egrid','egrid','🆘','shock','self',600,0,[30],['Emergency Grid'],()=>({})],                                                                     // Emergency Grid
 ['runner','fabricate','summonitem','📦','shock','self',300,0,[10,80,160],['Fabricate Supplies','Fabricate Field Kit'],(L,i)=>({items:i})],                 // Summon Item
 // ---- Engineer -> Dronewright ----
 ['wright','shieldaura','teambuff','🛡️','kinetic','team',10,0,[12,55,110,170,215],['Shield Aura','Fortress Aura'],TBF(900,i=>({dr:[2+i,0.02]}),0.5)], // Engineer auras
 ['wright','damageaura','teambuff','⚔️','fire','team',10,0,[25,80,140,200],['Damage Aura','Overcharge Aura'],TBF(900,i=>({power:[3+i*2,0.03]}),0.5)],
 ['wright','blindaura','hex','🕶️','shock','hex',16,0,[30,100,180],['Blinding Pulse','Blackout Pulse'],(L,i)=>({dur:15,amp:1,weak:r2(0.2+i*0.08)})],      // Debuff auras
 ['wright','tinker','buff','🔧','kinetic','self',5,0,[5,40,90,150,210],['Tinker\'s Insight','Master Tinker'],BUF(1800,SKB(['fab','ia','bne'],8,0.8,0.35))], // tradeskill buffs
 ['wright','reflectfield','reflect','🔆','kinetic','self',45,0,[60,140,205],['Reflector Field','Prism Field'],(L,i)=>({dur:10,dr:r2(0.1+i*0.03),pct:r2(0.12+i*0.05)})], // SL reflect base
 // ---- Adventurer -> Wildshifter ----
 ['wild','packstride','teambuff','🐾','life','team',10,0,[10,60,130,200],['Pack Stride','Wind Stride'],TBF(900,i=>({run:[10+i*6,0.05]}),0.6)],            // Team run speed
 ['wild','grovemend','teamheal','🌳','life','heal',10,0,[15,50,95,145,195],['Grove Mend','Grove Renewal'],(L,i)=>({pct:r2(0.12+i*0.025),hot:0.02})],     // Team healing
 ['wild','bladehand','buff','🗡️','kinetic','self',5,0,[12,60,120,190],['Wild Blades','Feral Blades'],BUF(900,SKB(['melee','wpn'],5,0.45))],              // 1HE / multiwield
 ['wild','keeneye','buff','👁️','life','self',5,0,[20,90,170],['Keen Eye','Hawk Eye'],BUF(900,(LL,i)=>({percep:Math.round((6+LL*0.5)*(1+i*0.3)),aimed:Math.round((4+LL*0.4)*(1+i*0.3))}))],
 // ---- Meta-Physicist -> Riftbinder ----
 ['binder','mindrend','hex','🧠','void','hex',14,0,[18,70,130,195],['Mind Rend','Mind Sunder'],(L,i)=>({dur:15,amp:r2(1.15+i*0.06),weak:r2(0.1+i*0.05)})], // mind damage debuffs
 ['binder','riftmez','mezAoe','💤','void','erupt',24,0,[40,120,200],['Rift Lull','Rift Slumber'],(L,i)=>({radius:6+i,dur:6+i*2})],                          // mesmerise construct
 ['binder','acrend','hex','🔻','frost','hex',16,0,[25,95,170],['Frost Rend','Glacial Rend'],(L,i)=>({dur:18,amp:r2(1.2+i*0.06),weak:0})],                    // AC debuffs
 ['binder','conjure','summonitem','📦','void','self',300,0,[15,90,170],['Conjure Supplies','Conjure Field Kit'],(L,i)=>({items:i})],                         // Summon Item
 // ---- Bureaucrat -> Dreamshaper ----
 ['mind','rousing','teambuff','📣','radiant','team',30,0,[20,80,140,200],['Rousing Speech','Grand Address'],TBF(60,i=>({power:[5+i*2,0.04],dr:[2+i,0.01]}),0.5)], // Motivational Speech
 ['mind','witheringword','hex','🗯️','void','hex',14,0,[15,65,125,190],['Withering Remark','Crushing Rebuke'],(L,i)=>({dur:15,amp:r2(1.1+i*0.05),weak:r2(0.25+i*0.08)})], // Demotivational
 ['mind','redtape','hex','📎','void','hex',18,0,[30,110,190],['Red Tape','Endless Red Tape'],(L,i)=>({dur:12+i*2,amp:1,weak:r2(0.3+i*0.1)})],               // Init debuffs
 ['mind','bodyguard','petbuff','🕴️','radiant','self',20,0,[25,100,180],['Bodyguard Drill','Elite Bodyguard'],(L,i)=>({needPet:true,dmg:r2(1.2+i*0.1),hp:r2(0.2+i*0.1),spd:0.9,dur:300})], // pet buffs
 // ---- Keeper -> Oathkeeper ----
 ['harm','oathfury','buff','🔥','radiant','self',90,0,[30,100,170,215],['Oath of Fury','Righteous Fury'],BUF(30,(LL,i)=>({power:8+i*3,crit:3+i}))],           // Fury / proc buff
 ['harm','greatblade','buff','⚔️','radiant','self',5,0,[10,55,110,170,215],['Greatblade Oath','Greatblade Mastery'],BUF(900,SKB(['melee','wpn'],6,0.5))],   // 2HE buff
 ['harm','riposte','buff','🤺','radiant','self',5,0,[20,80,150,210],['Riposte Stance','Perfect Riposte'],BUF(900,(LL,i)=>({parry:Math.round((5+LL*0.5)*(1+i*0.3)),evade:Math.round((3+LL*0.3)*(1+i*0.3))}))],
 ['harm','oathbody','buff','💪','radiant','self',5,0,[5,50,110,175],['Oath of Strength','Oath of the Titan'],BUF(900,(LL,i)=>({str:Math.round((3+LL*0.35)*(1+i*0.3)),sta:Math.round((3+LL*0.35)*(1+i*0.3)),agi:Math.round((2+LL*0.25)*(1+i*0.3))}))],
 // ---- Trader -> Exactor ----
 ['exact','wrangle','teambuff','📈','radiant','team',180,0,[10,40,80,120,160,200,215],['Skill Wrangle','Grand Wrangle'],TBF(180,i=>({fab:[12+i*14,0.35],ia:[12+i*14,0.35],treat:[12+i*14,0.35],wpn:[8+i*9,0.25],weave:[8+i*9,0.25],bne:[8+i*9,0.25]}),0.5)], // Skill Wrangle
 ['exact','acsiphon','steal','🛡️','kinetic','bolt',14,0,[20,85,150,205],['Armour Siphon','Armour Seizure'],(L,i)=>({mult:0.4,dur:20,weak:r2(0.15+i*0.05),amp:1,tmods:{dr:[2+i,0.01]},ally:0.1})], // AC transfer
 ['exact','nanodrain','drain','🔋','void','bolt',10,0,[15,75,140,200],['Energy Drain','Total Drain'],(L,i)=>({mult:r2(0.6+i*0.1),en:r2(0.08+i*0.02),slow:0.5})], // Nanopoint drain
 ['exact','teamsettle','teamheal','💰','life','heal',10,0,[12,55,105,155,205],['Shared Settlement','Grand Settlement'],(L,i)=>({pct:r2(0.12+i*0.025),hot:0.015})], // Trader team heals
 ['exact','shutdown','hex','⛔','void','hex',18,0,[35,120,200],['Skill Shutdown','Total Shutdown'],(L,i)=>({dur:12,amp:r2(1.1+i*0.05),weak:r2(0.3+i*0.1)})],
 // ---- Martial Artist -> Ironpalm ----
 ['fist','ctrldestruct','buff','💥','kinetic','self',90,0,[20,90,160,215],['Controlled Destruction','Perfect Destruction'],BUF(30,(LL,i)=>({crit:6+i*2,power:5+i*2}))],
 ['fist','zazen','dr','🧘','life','self',45,0,[30,110,190],['Zazen Stance','Still Mountain'],(L,i)=>({dur:8+i*2,amt:r2(0.3+i*0.08)})],
 ['fist','sharedbreath','teamheal','🌬️','life','heal',10,0,[15,60,120,180],['Shared Breath','Breath of the Circle'],(L,i)=>({pct:r2(0.12+i*0.03),hot:0.02})],
 ['fist','martialcraft','buff','🥋','kinetic','self',5,0,[8,50,105,165,215],['Way of the Fist','Way of the Master'],BUF(900,(LL,i)=>({melee:Math.round((6+LL*0.5)*(1+i*0.3)),brawl:Math.round((3+LL*0.3)*(1+i*0.3)),dimach:Math.round((3+LL*0.3)*(1+i*0.3))}))],
 // ---- Shade -> Veilblade ----
 ['shade','veilfury','buff','🗡️','void','self',90,0,[25,95,165,215],['Veil Fury','Soul Fury'],BUF(30,(LL,i)=>({power:7+i*3,crit:4+i}))],                    // Shade proc buff
 ['shade','piercecraft','buff','🔪','void','self',5,0,[10,55,115,175],['Needle Discipline','Needle Mastery'],BUF(900,SKB(['melee','wpn'],6,0.5))],
 ['shade','shadowstep','buff','🌫️','void','self',5,0,[15,70,140,205],['Shadowstep','Shadow Dance'],BUF(900,(LL,i)=>({agi:Math.round((4+LL*0.4)*(1+i*0.3)),evade:Math.round((4+LL*0.5)*(1+i*0.3))}))],
 // ---- Enforcer -> Siegebreaker ----
 ['siege','mongo','provoke','🦍','kinetic','erupt',20,0,[20,80,150,210],['Bellow','Thunderous Bellow'],(L,i)=>({mult:0.2,taunt:8+i*2,radius:10+i*2})],         // Mongo (AoE taunt)
 ['siege','challenger','buff','👊','kinetic','self',60,0,[15,75,140,200],['Champion\'s Call','Champion\'s Roar'],BUF(60,(LL,i)=>({power:6+i*3,crit:2+i}))],
 ['siege','infrage','buff','😤','fire','self',120,0,[40,120,200],['Infernal Rage','Unending Rage'],BUF(40,(LL,i)=>({run:20+i*8,minit:Math.round((8+LL*0.6)*(1+i*0.3)),nres:Math.round((6+LL*0.5)*(1+i*0.3)),power:5+i*2}))],
 ['siege','siegecraft','buff','🔨','kinetic','self',5,0,[8,50,105,165,215],['Siege Discipline','Siege Mastery'],BUF(900,SKB(['melee','wpn'],6,0.5))],
 ['siege','concussblow','mez','💫','kinetic','bolt',20,0,[25,100,180],['Concussive Blow','Skull Crusher'],(L,i)=>({dur:2+i})]
];
// new kinds
const W4_ITEMS=[[['stims',2]],[['stims',3],['fakit',2]],[['stims',4],['fakit',3],['treatkit',1]]];
KIND.summonitem=(t,a)=>{const got=[];for(const [k,n] of W4_ITEMS[a.items|0]||W4_ITEMS[0]){if(k==='stims')P.stims+=n;else P.consum[k]=(P.consum[k]||0)+n;got.push(n+'× '+(k==='stims'?'Med-stim':CONSUM[k]?CONSUM[k].name:k));}
  SFX.loot();floatText(tmpV.set(P.pos.x,P.pos.y+2.4,P.pos.z),'📦','info');log('📦 '+esc(a.name)+': '+got.join(', '));save();};
KIND.egrid=(t,a)=>{if(DUN||FLAT){warn('No grid access inside instances');return;}const sp=P.savePoint;const n=sp&&typeof nodeById==='function'?nodeById(sp.id):null;
  const x=n?n.x:(sp&&sp.x)||0,z=n?n.z:(sp&&sp.z)||0;if(P.mount)dismount();for(const e of enemies)if(e.state==='chase'&&foeOf(e)===P)e.state='return';
  ringFx(P.pos.x,P.pos.z,0x7ad8ff,3,0.8);P.pos.x=x+2;P.pos.z=z+2;P.pos.y=heightAt(P.pos.x,P.pos.z);P.lastCombat=-99;ringFx(P.pos.x,P.pos.z,0x7ad8ff,3,0.8);SFX.heal();toast('🆘 Emergency Grid: back at your Save Point');};
const W4_DESC=w=>{const r=w.kind;
  if(r==='provoke')return w.radius?`Taunt: every enemy within ${w.radius} m attacks you for ${w.taunt}s.`:`Taunt: ${pc2(w.mult)} damage and the target attacks you for ${w.taunt}s.`;
  if(r==='drain')return `Drain (${WV2_EL[w.fx.el].n}): ${pc2(w.mult)} damage, heals you and slows the target's attacks.`;
  if(r==='stealth')return `Escape into stealth for ${w.dur}s (enemies lose you); your next hit from stealth deals ×${w.opener}.`;
  if(r==='absorb')return `Absorb shield: soaks ${w.abs.toLocaleString()} damage for ${w.dur}s.`;
  if(r==='reflect')return `Reflect ${pc2(w.pct)} of damage back for ${w.dur}s, and take ${pc2(w.dr)} less.`;
  if(r==='dr')return `Stance: take ${pc2(w.amt)} less damage for ${w.dur}s.`;
  if(r==='mezAoe')return `Mesmerise every enemy within ${w.radius} m for ${w.dur}s (damage wakes them).`;
  if(r==='steal')return `Siphon: ${pc2(w.mult)} damage, the target takes more damage and you gain armour for ${w.dur}s.`;
  if(r==='petbuff')return `Your pet hits ${pc2(w.dmg-1)} harder and gains ${pc2(w.hp)} health for ${Math.round(w.dur/60)} min.`;
  if(r==='summonitem')return 'Summon supplies: '+(W4_ITEMS[w.items|0]||[]).map(([k,n])=>n+'× '+(k==='stims'?'Med-stim':CONSUM[k]?CONSUM[k].name:k)).join(', ')+'.';
  if(r==='egrid')return 'Emergency Grid: jump straight back to your Save Point from anywhere outside instances, even mid-fight.';
  return '';};
(function(){const skip=[];const names=new Set(Object.values(WEAVES).map(w=>w.name));const REF=Object.assign({},typeof WV3_REF!=='undefined'?WV3_REF:{},WV2_REF);
  for(const [prof,line,kind,icon,el,st,cd,k,lvs,nm,ex,cls] of WV4_LINES){
    if(!PROFS[prof]){skip.push('prof '+prof);continue;}const ref=REF[prof]||WV2_REF.vanguard;
    const cl=cls||(['aoeT','aoeSelf','cone','field','barrage'].includes(kind)?'a':'n');const refLine=cl==='a'?ref[1]:ref[0];const f0=ref[2];
    lvs.forEach((L,i)=>{const id=i?line+(i+1):line;if(WEAVES[id]){skip.push('id '+id);return;}
      const name=i===0?nm[0]:(i===lvs.length-1&&nm[1]?nm[1]:nm[0]+' '+WV2_ROM[i]);if(names.has(name)){skip.push('name '+name);return;}names.add(name);
      const R=wv2Ref(refLine,L);const w={id,line,tier:i+1,prof,lvl:L,name,icon,cd,kind,color:WV2_EL[el].c,fx:{el,st},w4:1};
      Object.assign(w,ex?ex(L,i):{});
      const dmgK=['nuke','aoeT','aoeSelf','cone','dot','field','barrage'].includes(kind);
      if(dmgK){const tot=R.r*cd*k*f0;w.mult=r2(kind==='dot'||kind==='field'?tot/w.dur:kind==='barrage'?tot/w.waves:tot);w.cost=Math.max(10,Math.round(R.cost*Math.pow(cd/R.cd,0.8)*Math.max(0.5,k)));}
      else if(!w.cost)w.cost=Math.round((kind==='buff'?18:kind==='teambuff'?22:14)+L*(kind==='heal'||kind==='hot'||kind==='teamheal'?1.3:1.0)*(1+i*0.05));
      w.range=kind==='aoeSelf'?(w.radius||8):kind==='cone'?w.range:(WV2_RANGE[kind]||(['provoke','drain','steal','mezAoe','mez'].includes(kind)?(kind==='provoke'&&w.radius?0:24):0));
      w.needTarget=!!w.range&&!(kind==='provoke'&&w.radius);if(kind==='provoke'&&w.radius)w.needTarget=false;
      w.req=wreq(prof,L);w.desc=(wv2Desc(w)||W4_DESC(w))+(i===lvs.length-1&&lvs.length>2?' Top rank.':'');WEAVES[id]=w;WV4_IDS.push(id);});}
  if(skip.length)console.warn('W4 weaves skipped: '+skip.join(', '));
  const dV=w=>(w.mult||1)*(w.shots||1)*(w.waves||1)*(w.radius||w.kind==='cone'?1.25:1)*(w.kind==='dot'||w.kind==='field'?(w.dur||6)*0.7:1)/Math.max(1.2,w.cd||1.2);
  for(const id of WV4_IDS){const w=WEAVES[id];if(SIM_KIND[w.kind]!=='dmg'){w.simSkip=1;continue;}w.simSkip=1;
    const best={};for(const o of Object.values(WEAVES)){if(o.w2||o.w4||o.excl||o.rare||(o.prof!==w.prof&&o.prof!=='any')||(o.lvl||1)>w.lvl||SIM_KIND[o.kind]!=='dmg'||o.kind==='taunt')continue;const k=o.line||o.id;if(!best[k]||o.tier>best[k].tier)best[k]=o;}
    const ex=Object.values(best).map(dV).sort((a,b)=>b-a);const cap=ex.length?ex[0]*(w.prof==='mender'?0.4:0.55):0;
    const v=dV(w);if(cap&&v>cap){w.mult=r2(w.mult*cap/v);w.capped=1;w.desc=wv2Desc(w)+(w.desc.endsWith(' Top rank.')?' Top rank.':'');}}
})();
function w4Exports(){return {WV4_IDS,WV4_LINES,W4_ITEMS};}
