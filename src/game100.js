/* ================= Build EX (2026-12-14, Claude): Lost Eden extras: Victory Points, Attunement Devices, mechs, air and orbital strikes =================
   From the ao-universe.com Lost Eden guides, own names where it matters:
   - Victory Points (VP): invasion wins (+60), repelled tower assaults (+40), invasion enemies (+1 each).
   - Attunement Devices (AO: 200 VP each, bought at level 1, upgraded to 2/3 with global research + character level): seven
     permanent devices (Combat, Defence, Health, Medical, Weave, Offence, Tradeskill). Upgrade 2 needs Lv 100 and 10 research
     ranks, upgrade 3 needs Lv 180 and 30 research ranks, 300 / 600 VP. Bonuses are AO's numbers.
   - Mechs (AO's mechanized vehicles): Personal / Scout / Assault frames unlocked with VP; summoned outside towns and dungeons
     (12 s), they stay until you climb out; 5 min before you can board again. Big health, armour and power, no healing.
   - Air and orbital strikes (AO: org-owned city + 1000 VP Laser Tagging Device): needs your org city (City Controller tier 1+)
     and the Tagger. Airstrike (12 m, 2 s warning) or Orbital Bombardment (18 m, 4 s) at your target; 15 min shared lockout.
   State P.le {v,vp,att{},mech{},tag,mcd,scd,on} via a futureFields wrapper. Panel: ⋯ menu entry "🛰 Lost Eden" (openLE). */
const LE_VER=1;
const LE_ATT={
  combat:{n:'Combat Attunement',ic:'⚔️',b:[{wpn:10,ranged:10,melee:10},{wpn:30,ranged:30,melee:30},{wpn:75,ranged:75,melee:75}],d:'+combat skills'},
  defense:{n:'Defence Attunement',ic:'🛡️',b:[{evade:10,dr:1},{evade:50,dr:2},{evade:100,dr:4}],d:'+evades, damage reduction'},
  health:{n:'Health Attunement',ic:'❤️',b:[{hp:150,str:5,agi:5,sta:5,int:5,psy:5,sen:5,body:5,pool:5},{hp:500,str:15,agi:15,sta:15,int:15,psy:15,sen:15,body:15,pool:15},{hp:1000,str:25,agi:25,sta:25,int:25,psy:25,sen:25,body:25,pool:25}],d:'+health, all attributes, Body Dev, energy pool'},
  medical:{n:'Medical Attunement',ic:'🩺',b:[{treat:10,faid:10},{treat:50,faid:50},{treat:100,faid:100}],d:'+Treatment, +First Aid'},
  weave:{n:'Weave Attunement',ic:'🌀',b:[{weave:10},{weave:30},{weave:75}],d:'+Weave Craft'},
  offense:{n:'Offence Attunement',ic:'💥',b:[{power:1},{power:4},{power:6}],d:'+power'},
  trade:{n:'Tradeskill Attunement',ic:'🛠️',b:[{fab:10,ia:10,bne:10},{fab:40,ia:40,bne:40},{fab:60,ia:60,bne:60}],d:'+Fabrication, Implant Assembly, B&E'}};
const LE_ATT_UP=[null,{cost:200},{cost:300,lv:100,rs:10},{cost:600,lv:180,rs:30}];
const LE_MECH={
  personal:{n:'Personal Mech',ic:'🤖',vp:300,hp:2.2,ar:1.5,pw:20,run:0,d:'Decent speed, light armour, good guns'},
  scout:{n:'Scout Mech',ic:'🦿',vp:500,hp:2.0,ar:1.7,pw:15,run:25,d:'Fastest, medium armour, lighter guns'},
  assault:{n:'Assault Mech',ic:'🦾',vp:800,hp:3.0,ar:2.2,pw:35,run:-15,d:'Slowest, toughest, most firepower'}};
const LE_STRIKE={air:{n:'Airstrike',ic:'✈️',r:12,warn:2,k:5,col:0xffb347},orb:{n:'Orbital Bombardment',ic:'🛰️',r:18,warn:4,k:8,col:0x7ad8ff}};
function normLE(o){o=o&&typeof o==='object'?o:{};const att={},mech={};for(const k in LE_ATT)if(o.att&&o.att[k])att[k]=clamp(o.att[k]|0,0,3);for(const k in LE_MECH)if(o.mech&&o.mech[k])mech[k]=1;
  return {v:LE_VER,vp:Math.max(0,o.vp|0),att,mech,tag:!!o.tag,mcd:+o.mcd||0,scd:+o.scd||0,on:null};}
function le(c){c=c||P;if(!c.le||c.le.v!==LE_VER)c.le=normLE(c.le);return c.le;}
{const _ff=futureFields;futureFields=function(s){const L=normLE((s||{}).le);return Object.assign(_ff.apply(this,arguments),{le:L});};}
function leVP(n,why){if(!(n>0))return;le().vp+=n;if(why)log('🎖 <b>+'+n+' Victory Points</b> ('+esc(why)+') · '+le().vp+' held');}
// earning
{const _ie=invEnd;invEnd=function(won){const r=_ie.apply(this,arguments);try{if(won&&!SIMST)leVP(60,'invasion repelled');}catch(e){}return r;};}
{const _ea=endAssault;endAssault=function(res){const r=_ea.apply(this,arguments);try{if(res==='repelled'&&!SIMST)leVP(40,'tower held');}catch(e){}return r;};}
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;_ke(e);try{if(e&&!was&&e.dead&&e.inv&&!SIMST)le().vp++;}catch(x){}};}
// stats: attunements + mech
const rschTotal=()=>RSCH_KEYS.reduce((a,k)=>a+rschRank(k),0);
{const _sf=statsFor;statsFor=function(c){const s=_sf.apply(this,arguments);const L=c&&c.le;if(!L)return s;s.E=s.E||{};
  for(const k in L.att){const lv=L.att[k];if(!lv)continue;const B=LE_ATT[k].b[lv-1];for(const st in B){const v=B[st];
    if(st==='hp')s.maxHp=Math.round(s.maxHp+v);else if(st==='dr')s.dr=Math.min(60,(s.dr||0)+v);else if(st==='power')s.power=(s.power||0)+v;else s.E[st]=(s.E[st]||0)+v;}}
  const M=L.on&&LE_MECH[L.on];if(M){s.maxHp=Math.round(s.maxHp*M.hp);if(s.armor)s.armor=Math.round(s.armor*M.ar);s.power=(s.power||0)+M.pw;if(M.run)s.E.run=(s.E.run||0)+M.run;}
  return s;};}
// mech piloting
let LEM=null;// {g} visual
function leMechVis(on){if(LEM){scene.remove(LEM.g);LEM=null;}if(!on||SIMP)return;const g=new THREE.Group();const M=MB(0x5a6470),A=MB(0xffb347);
  part(g,geoBox,M,0,2.2,0,1.6,1.1,1.2);part(g,geoBox,A,0,2.4,0.62,0.9,0.3,0.06);for(const sx of [-0.55,0.55]){part(g,geoBox,M,sx,1.0,0,0.38,1.6,0.5);part(g,geoBox,M,sx*1.6,2.3,0.3,0.3,0.3,1.2);}
  scene.add(g);LEM={g};}
function leCanSummon(){if(DUN||FLAT)return 'Not inside dungeons or instances';const g=regionAt(P.pos.x,P.pos.z);if(g.id==='town'||OUTPOSTS.some(o=>o.id===g.id))return 'Not inside towns or outposts';if(P.dead)return 'You are dead';return null;}
function leMechSummon(k){const L=le(),M=LE_MECH[k];if(!M||!L.mech[k]){warn('Unlock that mech first');return false;}if(L.on){warn('Already piloting a mech');return false;}
  const why=leCanSummon();if(why){warn(why);return false;}if(Date.now()<L.mcd){warn('You can board a mech again in '+Math.ceil((L.mcd-Date.now())/1000)+'s');return false;}
  if(P.mount)dismount();startCast(M.ic+' '+M.n,12,()=>{L.on=k;calcStats();P.hp=S.maxHp;leMechVis(true);SFX.level();banner(M.ic+' '+M.n.toUpperCase(),'Piloting · climb out from 🛰 Lost Eden');save();},{still:true});closePanel();return true;}
function leMechLeave(dead){const L=le();if(!L.on)return;const M=LE_MECH[L.on];L.on=null;L.mcd=Date.now()+5*60e3;calcStats();P.hp=Math.min(P.hp,S.maxHp);leMechVis(false);
  log(M.ic+' '+(dead?'Your <b>'+M.n+'</b> was destroyed':'You climb out of the <b>'+M.n+'</b>')+' · 5 min before you can board again');save();}
{const _hp=healPlayer;healPlayer=function(v){if(P&&P.le&&P.le.on)return 0;return _hp.apply(this,arguments);};}
{const _pd=playerDie;playerDie=function(){if(P&&P.le&&P.le.on){leMechLeave(true);}return _pd.apply(this,arguments);};}
function leTick(){if(!LEM||!P)return;LEM.g.position.set(P.pos.x,P.pos.y,P.pos.z);LEM.g.rotation.y=P.rotY||0;if((DUN||FLAT)&&P.le&&P.le.on)leMechLeave(false);}
{const _up=updProfK;updProfK=function(dt){const r=_up.apply(this,arguments);try{leTick();}catch(e){}return r;};}
// strikes
function leStrikeOk(){const L=le();if(!L.tag)return 'Buy the Laser Tagging Device first';let o=null;try{o=orgLoad();}catch(e){}if(!o||!o.t||!(o.t.ctrl>0))return 'Your org needs a city (City Controller tier 1+)';
  if(Date.now()<L.scd)return 'Strike lockout: '+Math.ceil((L.scd-Date.now())/60000)+' min';const e=validTarget();if(!e||e.dead)return 'Target an enemy first';return null;}
function leStrike(k){const why=leStrikeOk();if(why){warn(why);return false;}const S0=LE_STRIKE[k],e=validTarget(),x=e.pos.x,z=e.pos.z,L=le();L.scd=Date.now()+15*60e3;
  ringFx(x,z,S0.col,S0.r,S0.warn);banner(S0.ic+' '+S0.n.toUpperCase(),'Impact in '+S0.warn+' s');closePanel();save();
  setTimeout(()=>{try{let n=0;for(const q of enemies.slice())if(!q.dead&&!q.ally&&Math.hypot(q.pos.x-x,q.pos.z-z)<S0.r){dmgEnemy(q,S0.k*((basicAb().mult)||1));n++;}
    ringFx(x,z,0xffffff,S0.r,0.6);SFX.level&&SFX.level();log(S0.ic+' <b>'+S0.n+'</b> hit '+n+' enem'+(n===1?'y':'ies'));}catch(err){}},S0.warn*1000);return true;}
// purchases
function leBuyAtt(k){const L=le(),cur=L.att[k]|0,U=LE_ATT_UP[cur+1];if(!U){warn('Already at level 3');return false;}
  if(U.lv&&P.level<U.lv){warn('Needs level '+U.lv);return false;}if(U.rs&&rschTotal()<U.rs){warn('Needs '+U.rs+' research ranks');return false;}if(L.vp<U.cost){warn('Needs '+U.cost+' VP');return false;}
  L.vp-=U.cost;L.att[k]=cur+1;calcStats();SFX.level();toast(LE_ATT[k].ic+' '+LE_ATT[k].n+' level '+(cur+1));save();return true;}
function leBuyMech(k){const L=le(),M=LE_MECH[k];if(L.mech[k])return false;if(L.vp<M.vp){warn('Needs '+M.vp+' VP');return false;}L.vp-=M.vp;L.mech[k]=1;SFX.level();toast(M.ic+' '+M.n+' unlocked');save();return true;}
function leBuyTag(){const L=le();if(L.tag)return false;if(L.vp<1000){warn('Needs 1000 VP');return false;}L.vp-=1000;L.tag=true;SFX.level();toast('🛰 Laser Tagging Device');save();return true;}
function openLE(){const L=le();let h=`<div class="stats">🎖 <b>${L.vp}</b> Victory Points · from invasion wins (+60), tower assaults you hold (+40) and invasion enemies (+1). Research ranks: ${rschTotal()}.</div>`;
  h+=`<div class="h4">Attunement Devices (permanent)</div>`+Object.keys(LE_ATT).map(k=>{const A=LE_ATT[k],lv=L.att[k]|0,U=LE_ATT_UP[lv+1],B=lv?A.b[lv-1]:null;
    return `<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>${A.ic} <b>${A.n}</b> <small>level ${lv}/3 · ${esc(A.d)}${B?' · now '+Object.entries(B).map(([s,v])=>'+'+v+' '+(STATN[s]||s)).join(', '):''}</small>${U?`<br><small style="opacity:.75">Next: ${U.cost} VP${U.lv?' · Lv '+U.lv:''}${U.rs?' · '+U.rs+' research ranks':''}</small>`:''}</div>${U?`<button class="sbtn" data-act="leatt" data-k="${k}">${lv?'Upgrade':'Buy'}</button>`:''}</div>`;}).join('');
  h+=`<div class="h4" style="margin-top:8px">Mechs</div>`+(L.on?`<button class="sbtn" data-act="leout">Climb out of the ${LE_MECH[L.on].n}</button>`:'')+Object.keys(LE_MECH).map(k=>{const M=LE_MECH[k];
    return `<div class="item" style="display:flex;justify-content:space-between;align-items:center;cursor:default"><div>${M.ic} <b>${M.n}</b> <small>${esc(M.d)} · ×${M.hp} health, ×${M.ar} armour, +${M.pw}% power</small></div>${L.mech[k]?`<button class="sbtn" data-act="lemech" data-k="${k}">Summon</button>`:`<button class="sbtn alt" data-act="lebuym" data-k="${k}">${M.vp} VP</button>`}</div>`;}).join('')+
    `<div class="stats" style="opacity:.8">Summoning takes 12 s and only works outside towns, outposts and dungeons. Mechs can't be healed; if yours is destroyed you climb out alive. 5 min wait after leaving one.</div>`;
  h+=`<div class="h4" style="margin-top:8px">Air and orbital strikes</div>`+(L.tag?Object.keys(LE_STRIKE).map(k=>`<button class="sbtn" data-act="lestrike" data-k="${k}" style="margin:2px">${LE_STRIKE[k].ic} ${LE_STRIKE[k].n} (${LE_STRIKE[k].r} m)</button>`).join('')+`<div class="stats" style="opacity:.8">At your current target. Needs your org city. 15 min lockout shared by both.${Date.now()<L.scd?' Ready in '+Math.ceil((L.scd-Date.now())/60000)+' min.':''}</div>`
    :`<button class="sbtn alt" data-act="letag">Laser Tagging Device · 1000 VP</button>`);
  openPanel('🛰 LOST EDEN',h,'le');}
{const _s3=stage3Act;stage3Act=function(a,b){const D=b.dataset;
  if(a==='leatt'){leBuyAtt(D.k);openLE();return true;}if(a==='lebuym'){leBuyMech(D.k);openLE();return true;}if(a==='lemech'){leMechSummon(D.k);return true;}
  if(a==='leout'){leMechLeave(false);openLE();return true;}if(a==='letag'){leBuyTag();openLE();return true;}if(a==='lestrike'){leStrike(D.k);return true;}if(a==='openle'){openLE();return true;}return _s3(a,b);};}
// ⋯ menu entry
function menuAdd(id,label,fn){try{const m=document.getElementById('moreDrop');if(!m||document.getElementById(id.slice(1)))return;const b=document.createElement('button');b.className='mdi';b.id=id.slice(1);b.textContent=label;m.appendChild(b);btn(id,fn);}catch(e){}}
menuAdd('#bLE','🛰 Lost Eden',()=>openLE());
function leExports(){return {LE_ATT,LE_MECH,LE_STRIKE,le,leVP,openLE,leBuyAtt,leBuyMech,leBuyTag,leMechSummon,leMechLeave,leStrike,leStrikeOk,rschTotal};}
