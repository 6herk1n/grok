/* ================= Build DM2 (2026-12-13, Claude): perks rebuilt the AO way =================
   Replaces the tiered perk lines (game26 / game30 / game31 / game33 / game64 / game70) with AO-style perk lines:
   - Every line is ONE perk of 10 ranks. Each rank unlocks at a character level (PK_LV per kind of line), each rank adds a tenth
     of the line's full bonus, and most lines grant a perk ACTION (goes on the action bar) once a set rank is reached.
   - Four kinds of line, like AO's general / professional / breed perks:
       General (everyone, ranks at Lv 10-100), Shared (a group of professions, ranks at Lv 30-165),
       Profession (one per profession, its old line's bonuses and active perk, ranks at Lv 10-190), Breed (Lv 20-200).
     A character sees about 14 lines (~140 ranks).
   - Perk points like AO: 1 at level 10 and 1 every 5 levels after (39 at Lv 200, 43 at Lv 220), plus the team-dungeon bonus
     points, so you can max about 4 lines and have to choose a build.
   - Bonuses are sized so a maxed line is about as strong as a maxed old line; profession lines are built straight from the old
     line's perks (same stats, same level scaling, same active perk, same Weave Deck rule for Deckcraft).
   - Old saves: every old perk id is gone, so normPerks drops them and every point comes back (points are derived from level);
     the next reset is free and the character gets a one-time note. Action bars drop the old perk actions (perkAbOk).
   Exports `aoPkExports`. */
const PK_LV={gen:[10,20,30,40,50,60,70,80,90,100],grp:[30,45,60,75,90,105,120,135,150,165],prof:[10,30,50,70,90,110,130,150,170,190],breed:[20,40,60,80,100,120,140,160,180,200]};
const PK_KIND={gen:'General',grp:'Shared',prof:'Profession',breed:'Breed'};
const PK_SN={hp:' max health',en:' max energy',dr:'% damage reduction',power:'% power',crit:'% crit',spd:'% run speed',aspd:'% attack speed'};
const pkStatTxt=s=>PK_SN[s]||(' '+(STATN[s]||s));
var PK_OLD={lines:{},perks:{},ab:{}};
(function aoPerks(){
  // keep the old profession lines (their perks and active perk) to rebuild them as AO lines
  for(const k in PERK_LINES)if(PERK_LINES[k].prof)PK_OLD.lines[k]=Object.assign({},PERK_LINES[k]);
  for(const id in PERKS)PK_OLD.perks[id]=PERKS[id];for(const id in PERK_AB)PK_OLD.ab[id]=PERK_AB[id];
  for(const k in PERK_LINES)delete PERK_LINES[k];for(const id in PERKS)delete PERKS[id];for(const id in PERK_AB)delete PERK_AB[id];
  const R=Math.round,L=c=>(c&&c.level)||1;
  const mkAb=(line,rank,name,icon,cfg)=>{const ab=Object.assign({},cfg,{id:'pk_'+line,name,icon,perk:line,minRank:rank,prof:'perk',line:'pk_'+line,tier:1,req:[]});PERK_AB[ab.id]=ab;return ab.id;};
  // stats: {stat: total at rank 10} (a number, or a function of the character for level-scaled health/energy)
  const line=(id,kind,n,ic,d,o)=>{const st=o.st||{};PERK_LINES[id]={n,ic,d,kind,profs:o.profs||null,breed:o.breed||null,deck:!!o.deck};
    const mods=o.mods||((r,c)=>{const m={};for(const s in st){const t=typeof st[s]==='function'?st[s](c):st[s];const v=R(t*r/10);if(v)m[s]=v;}return m;});
    const txt=o.txt||Object.keys(st).map(s=>'+{'+s+'}'+pkStatTxt(s)).join(', ');
    PERKS[id]={id,line:id,tier:1,ao:1,kind,name:n,icon:ic,ranks:10,lv:PK_LV[kind],mods,txt,deckOnly:o.deck?1:0,ab:o.act?mkAb(id,o.act[0],o.act[1],o.act[2],o.act[3]):null};};
  const oldAb=id=>{const a=PK_OLD.ab[id];if(!a)return null;const c=Object.assign({},a);for(const k of ['id','name','icon','perk','prof','line','tier','req'])delete c[k];return c;};
  // ---- General: everyone ----
  line('tough','gen','Hardened Body','🪨','Health, Body Development and Stamina. Rank 4: Last Stand.',{st:{hp:c=>30*L(c)+200,body:120,sta:40},act:[4,'Last Stand','🛡️',oldAb('pk_laststand')]});
  line('fleet','gen','Fleet of Foot','👟','Run speed, Evasion and Run. Rank 3: Slipstream.',{st:{spd:12,evade:220,run:120},act:[3,'Slipstream','🌪️',oldAb('pk_slipstream')]});
  line('reservoir','gen','Vyre Reservoir','💧','Energy, Vyre Pool and Psychic. Rank 4: Overcharge (restores energy).',{st:{en:c=>15*L(c)+150,pool:120,psy:40},act:[4,'Overcharge','⚡',oldAb('pk_overcharge')]});
  line('senses','gen','Keen Senses','👁️','Sense, crit and Perception.',{st:{sen:120,crit:30,percep:150}});
  line('steel','gen','Steel Nerves','🧘','Weave Resist, damage reduction and Parry. Rank 6: Unbroken.',{st:{nres:220,dr:25,parry:80},
    act:[6,'Unbroken','🛡️',{buff:{dur:10,mods:()=>({dr:25,nres:40})},cost:15,cd:120,range:0,needTarget:false,desc:'Perk: +25% damage reduction, +40 Weave Resist for 10s.'}]});
  line('rhythm','gen','Battle Rhythm','⏱️','Attack speed, crit and Agility. Rank 6: Adrenaline.',{st:{aspd:20,crit:25,agi:80},
    act:[6,'Adrenaline','💉',{buff:{dur:10,mods:()=>({aspd:20,spd:20})},cost:15,cd:90,range:0,needTarget:false,desc:'Perk: +20% attack speed, +20% run speed for 10s.'}]});
  line('survival','gen','Survivalist','⛺','First Aid, Trap Disarm, health and Treatment.',{st:{faid:200,trapd:150,hp:c=>8*L(c),treat:80}});
  // ---- Shared: groups of professions ----
  const G=(id,n,ic,d,profs,st,act)=>line(id,'grp',n,ic,d,{profs,st,act});
  G('heavyarm','Heavy Armour','🧱','Damage reduction, health and Body Development. Rank 5: Brace.',['vanguard','siege','harm','fist','wild'],{dr:40,hp:c=>12*L(c),body:100},
    [5,'Brace','🧱',{buff:{dur:8,mods:()=>({dr:30})},cost:15,cd:90,range:0,needTarget:false,desc:'Perk: +30% damage reduction for 8s.'}]);
  G('marksman','Marksmanship','🎯','Ranged, Aimed Shot and crit. Rank 5: Called Shot.',['vanguard','weaver','wild','exact','runner','siege','mender'],{ranged:220,aimed:180,crit:20},
    [5,'Called Shot','🎯',{kind:'nuke',mult:2.8,color:0xffe08a,cost:25,cd:30,range:30,needTarget:true,desc:'Perk: a 280% damage shot.'}]);
  G('blade','Bladework','🗡️','Melee, Fast Attack and Parry. Rank 5: Whirling Edge.',['shade','harm','siege','vanguard','runner','mender'],{melee:220,fast:180,parry:120},
    [5,'Whirling Edge','🌀',{kind:'flurry',hits:4,mult:0.85,cost:20,cd:30,range:4,needTarget:true,desc:'Perk: 4 strikes at 85%.'}]);
  G('gunsling','Gunslinger','🔫','Ranged, Multi Ranged and attack speed. Rank 5: Fan Fire.',['runner','mender','exact','wright','weaver'],{ranged:150,mranged:200,aspd:10},
    [5,'Fan Fire','💥',{kind:'rattle',shots:5,mult:0.6,color:0x9fe8ff,cost:20,cd:25,range:20,needTarget:true,desc:'Perk: 5 quick shots at 60%.'}]);
  G('brawler','Brawler','👊','Strength, Brawl, Dimach and Multi Melee. Rank 5: Haymaker.',['fist','siege','harm','vanguard','wild'],{str:120,brawl:180,dimach:120,mmelee:150},
    [5,'Haymaker','🤜',{kind:'nuke',mult:3,root:2,color:0xd8e0e8,cost:20,cd:35,range:4,needTarget:true,desc:'Perk: a 300% blow that pins the target for 2s.'}]);
  G('weavecraft','Weave Scholar','🔮','Weave Craft, Intelligence and power. Rank 6: Surge.',['flux','binder','mind','wright','exact','mender','weaver','harm'],{weave:220,int:100,power:50},
    [6,'Surge','✨',{buff:{dur:10,mods:()=>({power:20,weave:15})},cost:20,cd:120,range:0,needTarget:false,desc:'Perk: +20% power, +15 Weave Craft for 10s.'}]);
  G('shadow','Shadow Arts','🌘','Concealment, Sneak Attack, crit and Evasion. Rank 6: Fade.',['shade','runner','weaver','mind'],{conceal:200,sneak:200,crit:30,evade:120},
    [6,'Fade','🌫️',{buff:{dur:8,mods:()=>({crit:25,evade:80})},cost:15,cd:90,range:0,needTarget:false,desc:'Perk: +25% crit, +80 Evasion for 8s.'}]);
  G('healer','Lifebinding','💗','Treatment, health and First Aid. Rank 5: Mending Touch.',['mender','harm','wild','exact','fist'],{treat:220,hp:c=>10*L(c),faid:100},
    [5,'Mending Touch','💚',{kind:'heal',pct:0.25,cost:20,cd:60,range:0,needTarget:false,desc:'Perk: heal 25% of max health.'}]);
  G('tactician','Tactician','♟️','Psychic, Weave Resist and power. Rank 6: Battle Plan.',['exact','mind','vanguard','harm','weaver','binder'],{psy:120,nres:150,power:40},
    [6,'Battle Plan','📜',{buff:{dur:12,mods:()=>({power:15,crit:8})},cost:20,cd:120,range:0,needTarget:false,desc:'Perk: +15% power, +8% crit for 12s.'}]);
  G('mechanist','Mechanist','⚙️','Fabrication, Intelligence and damage reduction. Rank 5: Charge Burst.',['wright','binder','siege','flux','exact'],{fab:220,int:80,dr:20},
    [5,'Charge Burst','💣',{kind:'aoeSelf',radius:6,mult:1.6,color:0xffb347,cost:25,cd:40,range:0,needTarget:false,desc:'Perk: 160% damage to every enemy within 6m.'}]);
  G('scavenger','Scavenger','🧭','Breaking & Entry, Trap Disarm, Map Navigation, Vehicle Piloting and Perception.',['runner','shade','wright','weaver','exact','wild'],{bne:200,trapd:150,mapnav:150,vehic:120,percep:100});
  // ---- Profession: one line each, rebuilt from the old line (rank r = that share of every old perk's ranks) ----
  for(const k in PK_OLD.lines){const ol=PK_OLD.lines[k];const ps=Object.values(PK_OLD.perks).filter(p=>p.line===k).sort((a,b)=>a.tier-b.tier);if(!ps.length)continue;
    const act=ps.find(p=>p.ab&&PK_OLD.ab[p.ab]);
    const mods=(r,c)=>{const m={};for(const p of ps){if(p.ab)continue;const k2=Math.round(p.ranks*r/10);if(k2<=0)continue;const o=p.mods(k2,c)||{};for(const s in o)m[s]=(m[s]||0)+o[s];}return m;};
    const keys=Object.keys((()=>{const m={};for(const p of ps){if(p.ab)continue;Object.assign(m,p.mods(p.ranks,Object.assign({level:100},k==='deckcraft'?{eq:{weapon:{wt:'deck'}}}:{}))||{});}return m;})());
    line(k,'prof',ol.n,ol.ic,ol.d+(act?' Rank 4: '+act.name+'.':''),{profs:[ol.prof],deck:k==='deckcraft',mods,txt:keys.map(s=>'+{'+s+'}'+pkStatTxt(s)).join(', '),act:act?[4,act.name,act.icon,oldAb(act.ab)]:null});}
  // ---- Breed ----
  line('br_settler','breed','Frontier Stock','🤠','Settlers: a little of everything.',{breed:'settler',st:{str:25,agi:25,sta:25,int:25,sen:25,psy:25,hp:c=>5*L(c)}});
  line('br_dunebred','breed','Dune Hide','🐂','Dunebred: raw Strength, Stamina and health.',{breed:'dunebred',st:{str:70,sta:80,hp:c=>12*L(c),body:60}});
  line('br_vyrekin','breed','Vyre Blood','⚡','Vyrekin: Intelligence, Psychic, energy and Weave Craft.',{breed:'vyrekin',st:{int:70,psy:80,en:c=>8*L(c),weave:80}});
  line('br_glassborn','breed','Salt Reflexes','🦎','Glassborn: Agility, Sense, Evasion and attack speed.',{breed:'glassborn',st:{agi:80,sen:60,evade:150,aspd:6}});
})();
// ---- rules ----
ppTotal=function(lv){lv=lv|0;return lv<PERK_START?0:1+Math.floor((lv-PERK_START)/5);};
ppTotalOld=ppTotal;// the grandfather rule of Build DK2 no longer applies: every old perk id is gone, so nothing old is kept
{const _pl=perkLvl;perkLvl=function(p,r){return p&&p.ao?p.lv[clamp((r|0)-1,0,9)]:_pl(p,r);};}
perkLinesFor=function(prof){return Object.keys(PERK_LINES).filter(k=>{const l=PERK_LINES[k];return !l.profs||l.profs.includes(prof);});};
const pkBreedOk=(l,c)=>!l.breed||(((c&&c.breed)||'settler')===l.breed);
{const _pc=perkCan;perkCan=function(id,c){c=c||P;const p=PERKS[id];if(!p||!p.ao)return _pc.apply(this,arguments);const l=PERK_LINES[p.line];
  if(l.profs&&!l.profs.includes(c.prof))return 'Not for your profession';if(!pkBreedOk(l,c))return 'Only for '+(BREEDS[l.breed]?BREEDS[l.breed].name:l.breed)+' characters';
  const r=(c.perks&&c.perks[id])|0;if(r>=p.ranks)return 'Max rank';if(p.deckOnly&&(c.level|0)<DECK_LVL)return 'Needs level '+DECK_LVL+' (Weave Decks)';
  if((c.level|0)<p.lv[r])return 'Rank '+(r+1)+' needs level '+p.lv[r];if(ppAvail(c)<1)return 'No perk points';return '';};}
{const _ok=perkAbOk;perkAbOk=function(s,id){const a=PERK_AB[id];if(a&&a.minRank)return !!(s&&s.perks&&(s.perks[a.perk]|0)>=a.minRank);return _ok.apply(this,arguments);};}
{const _al=abLv;abLv=function(ab){if(ab&&ab.minRank&&PERKS[ab.perk])return perkLvl(PERKS[ab.perk],ab.minRank);return _al.apply(this,arguments);};}
learnPerk=function(id){const why=perkCan(id);if(why){warn(why);return false;}P.perks=P.perks||{};P.perks[id]=(P.perks[id]|0)+1;P.pp=ppAvail();const p=PERKS[id],r=P.perks[id];
  calcStats();SFX.quest();toast(p.icon+' '+p.name+' rank '+r);const a=p.ab&&PERK_AB[p.ab];
  if(a&&r===a.minRank){log(p.icon+' <b>'+esc(p.name)+'</b> rank '+r+': perk action <b>'+esc(a.name)+'</b> unlocked');if(!P.slots.includes(a.id)){const e=P.slots.findIndex(x=>!x);if(e>=0){P.slots[e]=a.id;log(a.icon+' '+esc(a.name)+' added to action slot '+(e+1));}}}
  setupHud();save();return true;};
{const _ts=perkToSlot;perkToSlot=function(id,i){const p=PERKS[id];if(p&&p.ao){const a=p.ab&&PERK_AB[p.ab];if(!a||((P.perks&&P.perks[id])|0)<a.minRank)return false;}return _ts.apply(this,arguments);};}
// one-time note for characters whose old perks were refunded
{const _nc=normalizeChar;normalizeChar=function(s){let had=false;try{had=!!(s&&s.perks&&Object.keys(s.perks).some(k=>!PERKS[k]&&(+s.perks[k]|0)>0));}catch(e){}
  const r=_nc.apply(this,arguments);if(had&&r){r._pkAo=1;}return r;};}
{const _pb=perkBadges;perkBadges=function(){try{if(P&&P._pkAo&&state==='play'){delete P._pkAo;const m=perkMeta();m.resets=0;m.next=0;
  log('⭐ <b>Perks rebuilt the AO way:</b> every perk is now a 10-rank line (General, Shared, Profession and Breed). All your perk points were refunded: open ⋯ → ⭐ Perks to choose again.');
  toast('⭐ Perks rebuilt: all '+ppAvail()+' points refunded');save();}}catch(e){}return _pb.apply(this,arguments);};}
// ---- Perks panel ----
var PKUI={tab:'gen',only:false};
openPerks=function(){const av=ppAvail(),tot=ppTotal(P.level)+(P.ppBonus|0),nx=ppNextLv(P.level);
  const lines=perkLinesFor(P.prof).filter(k=>pkBreedOk(PERK_LINES[k],P));const by=k=>lines.filter(x=>PERK_LINES[x].kind===k);
  if(!by(PKUI.tab).length)PKUI.tab='gen';
  let h=`<div class="pkhead"><div class="pkpts"><b>${av}</b><span>perk point${av===1?'':'s'}</span></div><div class="pkinfo">${tot} earned: 1 at level ${PERK_START}, then 1 every 5 levels${nx<=MAXLVL?' · next at Lv '+nx:''}. Every line has 10 ranks, each unlocked at a level; actions go on your action bar.</div></div>`;
  h+='<div class="pktabs">'+['gen','grp','prof','breed'].filter(k=>by(k).length).map(k=>{const sp=by(k).reduce((n,x)=>n+((P.perks[x]|0)),0);
    return `<button class="pktab${k===PKUI.tab?' on':''}${k==='prof'?' prof':''}" data-pk="tab" data-l="${k}"><span class="tn">${PK_KIND[k]}</span><span class="tc">${by(k).length} line${by(k).length===1?'':'s'}${sp?' · '+sp+' pts':''}</span></button>`;}).join('')+'</div>';
  h+=`<div class="pkld">${PKUI.tab==='gen'?'General perks: open to every profession.':PKUI.tab==='grp'?'Shared perks: each line is open to a group of professions.':PKUI.tab==='prof'?'Your profession\'s own perks.':'Your breed\'s perks.'}</div><div class="pklist">`;
  for(const id of by(PKUI.tab)){const p=PERKS[id],l=PERK_LINES[id],r=(P.perks[id]|0),why=perkCan(id),a=p.ab&&PERK_AB[p.ab];
    const pips=Array.from({length:p.ranks},(_,i)=>`<i class="${i<r?'on':''}${a&&i===a.minRank-1?' act':''}" title="Rank ${i+1}: level ${p.lv[i]}${a&&i===a.minRank-1?' · '+esc(a.name):''}"></i>`).join('');
    const now=r>0?`<div class="pknow">Now: ${perkFill(p,r,P)}</div>`:'';const nxt=r<p.ranks?`<div class="pknext">Rank ${r+1} (Lv ${p.lv[r]}): ${perkFill(p,r+1,P)}</div>`:'';
    const req=r<p.ranks&&why&&why!=='No perk points'?`<div class="pkreq">🔒 ${esc(why)}</div>`:'';
    const who=l.profs&&l.kind==='grp'?`<div class="pkwho">${l.profs.map(x=>PROFS[x]?esc(PROFS[x].name):x).join(' · ')}</div>`:'';
    let ab='';if(a){const on=r>=a.minRank;ab=`<div class="pkab">${a.icon} <b>${esc(a.name)}</b> ${on?'':'<span style="opacity:.75">(rank '+a.minRank+')</span>'} · ${esc(a.desc||'')} · ⏱ ${a.cd}s · ${a.cost} energy</div>`;
      if(on){const at=P.slots.indexOf(a.id);ab+=`<div class="pkslots"><span>${at>=0?'On bar: slot '+(at+1):'Put on bar:'}</span>${P.slots.map((sid,i)=>{const w=abDef(sid);return `<button class="pks${sid===a.id?' on':''}" data-pk="slot" data-id="${id}" data-i="${i}" title="Slot ${i+1}${w?': '+esc(w.name):''}">${w?w.icon:i+1}</button>`;}).join('')}</div>`;}}
    const act=r<p.ranks?`<button class="sbtn pkbuy" data-pk="buy" data-id="${id}" ${why?'disabled':''}>+1 rank</button>`:'';
    h+=`<div class="pkcard${r>=p.ranks?' max':''}${a&&r>=a.minRank?' active':''}"><div class="pkic">${p.icon}</div><div class="pkbody"><div class="pkn"><b>${esc(p.name)}</b> <span class="pkr">${r}/10</span><span class="pkpips">${pips}</span></div><div class="pkdesc">${esc(l.d)}</div>${who}${now}${nxt}${req}${ab}</div>${act}</div>`;}
  h+='</div>';const sp=ppSpent(P.perks),w=perkResetWait(),pr=perkResetPrice();
  h+=`<div class="pkfoot"><button class="sbtn alt" data-pk="reset" ${!sp||w>0?'disabled':''}>${perkConfirm>performance.now()?'Tap again to reset all perks':'↺ Reset all perks'}</button><span>${!sp?'Nothing to reset.':w>0?'Reset recharging: '+Math.ceil(w/60000)+' min':(pr?'Costs '+pr+'¢':'Next reset is free')+' · refunds '+(sp===1?'your 1 point':'all '+sp+' points')+' · then a 30 min cooldown'}</span></div>`;
  openPanel('PERKS · '+PROFS[P.prof].name.toUpperCase(),h,'perks');};
// the shared click handler (game26) sets perkTab on a tab tap: mirror it into PKUI before the panel redraws
pbody.addEventListener('click',e=>{const b=e.target.closest('[data-pk="tab"]');if(b&&panelOpen==='perks')PKUI.tab=b.dataset.l;},true);
(function(){const st=document.createElement('style');st.id='pkaocss';st.textContent='.pkpips i.act{box-shadow:0 0 0 2px #ffc85a inset}.pkdesc{font-size:12px;opacity:.8;margin:2px 0}.pkwho{font-size:11px;color:#9fd3ff;margin:2px 0}.pkr{font-size:12px;opacity:.75;margin:0 6px}';document.head.appendChild(st);})();
function aoPkExports(){return {PK_LV,PK_KIND,PK_OLD,PKUI,ppTotal,perkLvl,perkCan,learnPerk};}
