/* ================= Build DB (2026-12-01, Claude): absorb shields and damage shields for every profession (AO-style) =================
   Two new Weave lines per profession (`SH_LINES`, generated like the W2 library: ids `<line>`, `<line>2`…, normal disc drops and traders):
   - Absorb shield (kind 'absorb'): a pool of `w.abs` damage soaked before your health, for `w.dur` s. It soaks what is left AFTER
     armour, so it stacks with armour by type (Build DA). Implemented in an outermost dmgPlayer wrapper: health is lifted by the pool for
     the length of the hit, then the unused part is taken back, so death checks inside the hit see the real result.
   - Damage shield (kind 'dshield'): for `w.dur` s every enemy that hits you takes `w.dsk` × your basic hit back (flat, never crits,
     no opener). Ironpalm, Veilblade and the tanks get the strongest ones; tanks and Menders the biggest absorbs (`SH_POT`).
   Both show a buff chip and the shield bubble (game31 `shieldFx`, also used by the Vanguard's Mirror Shield). They're support Weaves
   (`simSkip`), so the reference balance bars are unchanged. State is transient (`P.abs`, `P.dsUntil`, `P.dsK`): nothing new is saved.
   Exports `shExports`. */
const SH_POT={vanguard:[1.3,1.1],weaver:[0.9,0.8],mender:[1.15,0.8],flux:[0.8,0.85],runner:[0.85,0.9],wright:[1.0,0.85],wild:[1.0,1.0],
  binder:[1.0,0.8],mind:[0.9,0.8],harm:[0.95,0.85],exact:[0.9,0.9],fist:[1.1,1.3],shade:[0.85,1.15],siege:[1.3,1.0]};
// [prof, absorb line, icon, [names], damage-shield line, icon, [names]]
const SH_NAMES=[['vanguard','kinbarrier','🛡️',['Kinetic Barrier','Bulwark Field'],'spikeplate','📌',['Spiked Plating','Razorplate Mantle']],
  ['weaver','vyreveil','🫥',['Reflex Screen','Ghost Screen'],'staticmantle','📌',['Trapwire Coat','Razorwire Coat']],
  ['mender','mendshell','🥚',['Mending Shell','Sanctified Shell'],'gracethorn','🌹',['Thorned Grace','Briar of Mercy']],
  ['flux','heatsink','♨️',['Heat Sink','Thermal Bastion'],'cinderaura','🔥',['Cinder Aura','Pyre Aura']],
  ['runner','slipshield','💨',['Slipshield','Ghostshield'],'shocklattice','⚡',['Shock Lattice','Arc Lattice']],
  ['wright','deflcell','🔋',['Deflector Cell','Fortress Cell'],'arcplate','🔌',['Arc Plating','Tesla Plating']],
  ['wild','barkskin','🌳',['Barkskin','Ironbark Hide'],'briarhide','🌵',['Briar Hide','Thornwall Hide']],
  ['binder','runeshell','🔷',['Rune Shell','Covenant Shell'],'bindbarbs','🪝',['Binding Barbs','Shackle Barbs']],
  ['mind','thoughtshield','💭',['Thought Shield','Dream Bulwark'],'backlash','🧠',['Psychic Backlash','Mind Recoil']],
  ['harm','harmshell','✨',['Hallowed Shield','Sanctified Shield'],'discord','⚔️',['Aura of Reprisal','Aura of Vengeance']],
  ['exact','tollbar','⚖️',['Toll Barrier','Tithe Barrier'],'debtspike','🧾',['Debt Spikes','Usury Spikes']],
  ['fist','ironbreath','🫁',['Iron Breath','Mountain Breath'],'retpalm','🤚',['Retaliating Palm','Thousand Palms Guard']],
  ['shade','shadmantle','🌑',['Shadow Mantle','Nightfall Mantle'],'shadthorn','🗡️',['Shade Thorns','Umbral Thorns']],
  ['siege','rampart','🪨',['Essence of Stone','Essence of the Behemoth'],'blastplate','🦔',['Spiked Hide','Razorhide']]];
const SH_ABS_LV=[5,22,40,58,76,94],SH_DS_LV=[12,34,56,78,98];
const SH_ROM=['','II','III','IV','V','VI','VII'];
const SH_IDS=[];
const shAbsV=(L,i,pot)=>Math.round(L*(11+L*0.07)*pot*(1+0.06*i));
(function(){const names=new Set(Object.values(WEAVES).map(w=>w.name));
  const mk=(prof,line,icon,nm,lvs,kind,f)=>lvs.forEach((L,i)=>{const id='sh_'+line+(i?i+1:'');if(WEAVES[id])return;
    let name=i===0?nm[0]:(i===lvs.length-1?nm[1]:nm[0]+' '+SH_ROM[i]);if(names.has(name))name+=' ('+PROFS[prof].name+')';names.add(name);
    const w=Object.assign({id,line,tier:i+1,prof,lvl:L,name,icon,kind,fam:'self',simSkip:1,sh:1,range:0,needTarget:false},f(L,i));
    w.req=wreq(prof,L);WEAVES[id]=w;SH_IDS.push(id);});
  for(const [prof,al,ai,an,dl,di,dn] of SH_NAMES){if(!PROFS[prof])continue;const [pa,pd]=SH_POT[prof]||[1,1];
    mk(prof,al,ai,an,SH_ABS_LV,'absorb',(L,i)=>{const v=shAbsV(L,i,pa);return {abs:v,dur:20,cd:Math.max(24,34-i*2),cost:Math.round(14+L*0.9),color:0x7ad8ff,
      desc:`Absorb shield: soaks the next ${v} damage (after armour) for 20s. Recharge ${Math.max(24,34-i*2)}s.`+(i===SH_ABS_LV.length-1?' Top rank.':'')};});
    mk(prof,dl,di,dn,SH_DS_LV,'dshield',(L,i)=>{const k=Math.round(pd*(0.22+0.05*i)*100)/100;return {dsk:k,dur:90,cd:20,cost:Math.round(16+L*0.8),color:0xffa040,
      desc:`Damage shield (90s): every enemy that hits you takes ${Math.round(k*100)}% of your basic hit back.`+(i===SH_DS_LV.length-1?' Top rank.':'')};});}})();
KIND.absorb=(t,a)=>{P.abs={v:a.abs,max:a.abs,until:T+a.dur,id:a.id};addBuff('sh_abs',a.name,a.icon,a.dur,{});shieldFx(true);
  ringFx(P.pos.x,P.pos.z,0x7ad8ff,2.6,0.6);SFX.heal();floatText(tmpV.set(P.pos.x,P.pos.y+2.4,P.pos.z),'Shield '+a.abs,'info');};
KIND.dshield=(t,a)=>{P.dsUntil=T+a.dur;P.dsK=a.dsk;addBuff('sh_ds',a.name,a.icon,a.dur,{});ringFx(P.pos.x,P.pos.z,0xffa040,2.4,0.6);SFX.heal();
  floatText(tmpV.set(P.pos.x,P.pos.y+2.4,P.pos.z),'Damage shield','info');};
function shAbsLeft(){return P.abs&&T<P.abs.until&&P.abs.v>0?P.abs.v:0;}
function shEnd(){P.abs=null;P.buffs=(P.buffs||[]).filter(b=>b.id!=='sh_abs');if(T>=(P.reflUntil||0))shieldFx(false);}
function shDsHit(){return Math.max(1,Math.round(S.dmg*(1+0.08*(effLvP()-1))*skillF()*(1+S.power/100)*(P.dsK||0)*(basicAb().mult||1)*profDmgK(P.prof,effLvP())));}
{const _dp=dmgPlayer;dmgPlayer=function(amt,src){if(P.dead)return _dp.apply(this,arguments);const A=shAbsLeft();const hp0=P.hp;let took=0;
  if(A)P.hp+=A;let r;try{r=_dp.apply(this,arguments);}finally{took=hp0+A-P.hp;if(A){const used=Math.min(A,Math.max(0,took));if(!P.dead)P.hp=Math.max(0,P.hp-(A-used));
    if(used>0){P.abs.v-=used;if(SIMST)SIMST.abs=(SIMST.abs||0)+used;if(P.abs.v<=0){shEnd();floatText(tmpV.set(P.pos.x,P.pos.y+2.6,P.pos.z),'Shield down','info');}}}}
  try{if(took>0&&src&&src.T&&!src.dead&&T<(P.dsUntil||0)&&enemies.includes(src)&&src.state!=='return'&&!(src.immune&&src.immune())){const v=shDsHit();src.hp-=v;src.hitT=0.15;
    floatText(entChest(src,tmpV),v+'✹','hit');if(SIMST)SIMST.ds=(SIMST.ds||0)+v;if(src.hp<=0)killEnemy(src);}}catch(e){}
  return r;};}
{const _up=updProfK;updProfK=function(dt){const r=_up.apply(this,arguments);if(P.abs&&T>=P.abs.until)shEnd();if(P.dsUntil&&T>=P.dsUntil){P.dsUntil=0;P.buffs=(P.buffs||[]).filter(b=>b.id!=='sh_ds');}return r;};}
function shExports(){return {SH_IDS,SH_NAMES,SH_POT,shAbsV,shAbsLeft,shDsHit,shEnd};}
// the W2/W3 library counts (smoke test) are about the generated damage/support library, not these shield lines
wv2Count=function(prof){return Object.values(WEAVES).filter(w=>w.prof===prof&&!w.excl&&!w.sh).length;};
wv3Count=function(prof){return Object.values(WEAVES).filter(w=>w.prof===prof&&!w.excl&&!w.sh).length;};
