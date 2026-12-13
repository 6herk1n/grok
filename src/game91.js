/* ================= Build DL2 (2026-12-13, Claude): three new general perk lines =================
   With Build DK2's rate (126 points by Lv 220) every profession could buy every rank of its 4 lines (~127), so there was no choice
   left by the end. AO gave more perks than points, so you picked a build. Three new lines for everyone, built the same way as the
   old ones (T1 5 ranks, T2 3 ranks, T3 1-rank active perk, T4 Mastery 3 ranks, then T5 Resolve / T6 Dominion / T7 Apotheosis like
   game33's xmPerks and T8-T10 like game70's xnPerks), 32 ranks each: 7 lines (~223 ranks) for 126 points, so a character can max about 4 of them.
   - Vigilance 🛡️: Weave Resist, Parry, damage reduction, health. Active "Unbroken": +25% damage reduction, +40 Weave Resist, 10s.
   - Battle Tempo ⏱️: attack speed, Agility, crit. Active "Adrenaline": +20% attack speed, +20% run speed, 10s.
   - Vyre Arcana 🔮: Weave Craft, energy, power, Intelligence. Active "Surge": +20% power, +15 Weave Craft, 10s.
   Also fixes the tier 8-10 perks of every line, which needed more points in the line than it had (see the bottom).
   Uses only existing stat keys (bonus values through statsFor) and the existing buff-style active perk path. Nothing new is saved
   (ranks live in P.perks as before). */
Object.assign(PERK_LINES,{
  vigil:{n:'Vigilance',ic:'🛡️',d:'Steady nerves: resist Weaves, parry blows, shrug off damage.'},
  tempo:{n:'Battle Tempo',ic:'⏱️',d:'Speed and rhythm: faster attacks, quicker hands, sharper crits.'},
  arcana:{n:'Vyre Arcana',ic:'🔮',d:'Vyre mastery: Weave Craft, energy and raw power.'}});
(function(){const L=c=>(c&&c.level)||1,R=Math.round;
  const def=(id,line,tier,name,icon,ranks,mods,txt,ab)=>{PERKS[id]={id,line,tier,name,icon,ranks,mods,txt,ab:ab?'pk_'+id:null};
    if(ab){ab.id='pk_'+id;ab.name=name;ab.icon=icon;ab.perk=id;ab.prof='perk';ab.line='pk_'+id;ab.tier=1;ab.req=[];PERK_AB[ab.id]=ab;}};
  const mast=(id,line,name,icon,mods,txt)=>{PERKS[id]={id,line,tier:4,name,icon,ranks:3,mods,txt,ab:null,tierReq:3};};
  def('nerves','vigil',1,'Hardened Nerves','🧘',5,r=>({nres:3*r,parry:3*r}),'+{nres} Weave Resist, +{parry} Parry');
  def('ironwill','vigil',2,'Iron Will','⚓',3,(r,c)=>({dr:r,hp:R(r*(4+L(c)/2))}),'+{dr}% damage reduction, +{hp} max health');
  def('unbroken','vigil',3,'Unbroken','🛡️',1,()=>({}),'Active: +25% damage reduction and +40 Weave Resist for 10s.',{buff:{dur:10,mods:()=>({dr:25,nres:40})},cost:15,cd:120,range:0,needTarget:false,desc:'Perk: +25% damage reduction, +40 Weave Resist for 10s.'});
  def('quickhands','tempo',1,'Quick Hands','🤹',5,r=>({aspd:r,agi:r}),'+{aspd}% attack speed, +{agi} Agility');
  def('rhythm','tempo',2,'Combat Rhythm','🥁',3,r=>({crit:r,sen:2*r}),'+{crit}% crit, +{sen} Sense');
  def('adrenaline','tempo',3,'Adrenaline','💉',1,()=>({}),'Active: +20% attack speed and +20% run speed for 10s.',{buff:{dur:10,mods:()=>({aspd:20,spd:20})},cost:15,cd:90,range:0,needTarget:false,desc:'Perk: +20% attack speed, +20% run speed for 10s.'});
  def('latticesense','arcana',1,'Lattice Sense','🕸️',5,(r,c)=>({weave:3*r,en:R(r*(3+L(c)/2))}),'+{weave} Weave Craft, +{en} max energy');
  def('channelled','arcana',2,'Channelled Power','🌀',3,r=>({power:r,int:2*r}),'+{power}% power, +{int} Intelligence');
  def('surge','arcana',3,'Surge','✨',1,()=>({}),'Active: +20% power and +15 Weave Craft for 10s.',{buff:{dur:10,mods:()=>({power:20,weave:15})},cost:20,cd:120,range:0,needTarget:false,desc:'Perk: +20% power, +15 Weave Craft for 10s.'});
  mast('m_vigil','vigil','Sentinel Mastery','🗼',(r,c)=>({dr:r,nres:4*r}),'+{dr}% damage reduction, +{nres} Weave Resist');
  mast('m_tempo','tempo','Tempo Mastery','⏳',r=>({aspd:Math.round(r/2),crit:r}),'+{aspd}% attack speed, +{crit}% crit');
  mast('m_arcana','arcana','Arcanist Mastery','📿',r=>({power:2*r,weave:3*r}),'+{power}% power, +{weave} Weave Craft');
  // T5-T7, same shape as game33 xmPerks
  for(const line of ['vigil','tempo','arcana']){const m=PERKS['m_'+line];const X=m.name.replace(/\s+Mastery$/,''),base=line;
    PERKS['t5_'+base]={id:'t5_'+base,line,tier:5,name:X+' Resolve',icon:m.icon,ranks:3,mods:(r,c)=>m.mods(2*r,c),txt:m.txt,ab:null,tierReq:5,need:9,rstep:5};
    PERKS['t6_'+base]={id:'t6_'+base,line,tier:6,name:X+' Dominion',icon:m.icon,ranks:5,mods:(r,c)=>m.mods(2*r,c),txt:m.txt,ab:null,tierReq:6,need:12,rstep:4};
    const k6=m.mods(6,null);const ex=k6.power==null?'power':k6.crit==null?'crit':'dr';const exv=ex==='power'?6:3;
    PERKS['t7_'+base]={id:'t7_'+base,line,tier:7,name:X+' Apotheosis',icon:'✴️',ranks:1,mods:(r,c)=>{const o=m.mods(6*r,c);o[ex]=(o[ex]||0)+exv*r;return o;},
      txt:m.txt+', +{'+ex+'}'+(ex==='dr'?'% damage reduction':ex==='power'?'% power':'% crit'),ab:null,tierReq:7,need:17,rstep:5};
    // T8-T10, same shape as game70 xnPerks
    PERKS['t8_'+base]={id:'t8_'+base,line,tier:8,name:X+' Ascendance',icon:m.icon,ranks:5,mods:(r,c)=>m.mods(2*r,c),txt:m.txt,ab:null,tierReq:8,need:22,rstep:5};
    PERKS['t9_'+base]={id:'t9_'+base,line,tier:9,name:X+' Transcendence',icon:m.icon,ranks:5,mods:(r,c)=>m.mods(2*r,c),txt:m.txt,ab:null,tierReq:9,need:27,rstep:5};
    const exw=ex==='power'?8:4;
    PERKS['t10_'+base]={id:'t10_'+base,line,tier:10,name:X+' Paragon',icon:'🌟',ranks:1,mods:(r,c)=>{const o=m.mods(8*r,c);o[ex]=(o[ex]||0)+exw*r;return o;},
      txt:m.txt+', +{'+ex+'}'+(ex==='dr'?'% damage reduction':ex==='power'?'% power':'% crit'),ab:null,tierReq:11,need:32,rstep:5};}})();
/* Fix: T8 / T9 / T10 (game70) asked for 22 / 27 / 32 points in the line, but T1-T7 only hold 21 ranks (Dustrunner 20), so the top
   11 ranks of every line could never be bought. Each tier 8+ perk now needs at most the ranks that exist below it in its line. */
(function(){for(const id in PERKS){const p=PERKS[id];if(!(p.tier>=8)||!p.need)continue;let below=0;for(const k in PERKS){const q=PERKS[k];if(q.line===p.line&&q.tier<p.tier)below+=q.ranks;}
  p.need=Math.min(p.need,below);}})();
function pk3Exports(){return {PERK_LINES,PERKS,PERK_AB};}
