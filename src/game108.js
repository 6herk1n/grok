/* ================= Build FF (2026-12-14, Claude): AO quest lines, engine (DR versions of every quest guide on ao-universe.com) =================
   Runs on the side-quest engine in game16 (SQ / SQD / GV / GIVERS): every quest here is an SQ entry flagged aoq:1, pushed in by aoqAdd().
   Givers:
     - world givers (aoGiverW): a normal game16 giver standing at a region hub (OUTPOSTS id) or in Halden's Rest, with the usual ❗ marker.
     - Reach givers (aoGiverR): stand in a Reach zone's Sanctuary or Garden (rxBuild wrapper, rxObjs k 'aoqg'); they are in GV but not in
       GIVERS (no overworld mesh, no map dot), and talking to them opens the same giver panel.
   Extra quest fields: al ('light'/'hollow' Reach allegiance), fac ('combine'/'ashborn'/'neutral'), prof [profession keys], mx (max level),
     daily (once a day), rep (repeatable), after (needs that quest done), need() (extra check).
   New step kinds (text/targets through game37's rmStepText/rmStepTarget fallbacks):
     slay {t: etype or list, n, lbl}  kill named bosses, dynas, Keyguardians, dungeon or raid bosses anywhere (overworld, dungeons, the Reach)
     visit {z: Reach zone id | dun: dungeon id, lbl}  enter that zone / dungeon
     inv {n}  win n Hollow Legion invasions (game46) from now on
     keys {n} / key {z}  hold n Garden Keys / that zone's Garden Key
   Extra rewards (rew): qi (quest-only item id or list), qiP {prof: item id}, key (zone id: its Garden Key), marks, writs, vp, title,
     pass (zone id: you may enter the NEXT Reach zone 10 levels early, AO's Ergo rings), book (Specialisation n manual: that spec costs no
     Umbral Marks), chap [spec, chapter] (three chapters make the manual).
   Quest-only items (QI): built at the quest's level like the Profession Armoury's (game107), flagged it.qi, and their tooltip says which
   quest gives them. Nothing sells or drops them.
   State P.aoq {v, pass, book, ch, day} via futureFields. Exports aoqExports. */
const AOQ_VER=1;
function normAoq(o){o=o&&typeof o==='object'?o:{};const ob=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};return {v:AOQ_VER,pass:ob(o.pass),book:ob(o.book),ch:ob(o.ch),day:ob(o.day)};}
function aoqi(c){c=c||P;if(!c.aoq||c.aoq.v!==AOQ_VER)c.aoq=normAoq(c.aoq);return c.aoq;}
{const _ff=futureFields;futureFields=function(s){return Object.assign(_ff.apply(this,arguments),{aoq:normAoq(s.aoq)});};}
const aoqDay=()=>periodStart(Date.now(),'day').getTime();
/* ---------- quest-only items: id -> [name, slot, rarity, stats, weapon type] ---------- */
const QI={};
function qiMake(id,L,src){const D=QI[id];if(!D)return null;const [n,slot,rar,st,wt]=D;let it=null;
  if(slot==='weapon')it=genItem(L,'weapon',rar,{wt:wt&&WTYPES[wt]?wt:PROF_WT[P.prof]});
  else if(ASLOTS.includes(slot))it=genItem(L,slot,rar,{fam:PROF_FAM[P.prof]});
  else it=genX(L,slot,rar);
  if(!it)return null;it.name=n;it.qi=id;it.qsrc=src||'';
  const main=slot==='weapon'||ASLOTS.includes(slot),sf=main?0.9:0.6,q=[1,1.1,1.2,1.3,1.4,1.5,1.55,1.4][rar]||1.3,bon=[];
  for(const s of st||[]){if(bon.some(b=>b.s===s))continue;const v=s==='dr'?1+Math.floor(rar/2):Math.max(1,Math.round(bonusVal(s,L,q)*sf*(s==='run'?0.6:1)));bon.push({s,v});}
  if(bon.length)it.bonus=bon;if(it.dmg)it.dmg=Math.round(it.dmg*1.04);it.value=Math.round((it.value||30)*1.5);return it;}
function qiGive(id,L,src){const it=qiMake(id,L,src);if(!it)return null;if(P.inv.length<24)P.inv.push(it);else dropLoot(P.pos.x,P.pos.z,it);return it;}
{const _il=itemLines;itemLines=function(it){const L=_il.apply(this,arguments);try{if(it&&it.qi)L.unshift('📜 Quest reward'+(it.qsrc?' from «'+it.qsrc+'»':'')+' · not sold or dropped anywhere');}catch(e){}return L;};}
/* ---------- givers ---------- */
const AOG_R={};// Reach givers by zone: [{id,spot,i}]
const AOG_COL={soc:[0xd8d8d0,0x3a4a5a,0x7ff6ff],hush:[0xb8b0a0,0x5a5048,0xfff2c8],light:[0xe8d8a8,0x8a6a2a,0xffe08a],hollow:[0x3a2e4a,0x1a1424,0xb46aff],
  oru:[0x4a4a58,0x22222a,0x5affb0],ind:[0x8a6a4a,0x3a2a1a,0xffb347],leg:[0x3a5a4a,0x1a2a22,0x9affc8],fac:[0x5a6a7a,0x2a3440,0xffd25a]};
function aoGiverW(g){if(GV[g.id])return GV[g.id];const c=AOG_COL[g.c]||AOG_COL.ind;let x,z;
  if(g.at){const s=freeSpot(g.at[0],g.at[1],1.6,true);x=s[0];z=s[1];}else{const H=OUTPOSTS.find(o=>o.id===g.hub)||{x:0,z:0,r:10};const a=(g.a||0)*Math.PI/180,r=(H.r||11)+(g.d||2);const s=freeSpot(H.x+Math.cos(a)*r,H.z+Math.sin(a)*r,1.6);x=s[0];z=s[1];g.hx=H.x;g.hz=H.z;}
  g.x=x;g.z=z;GV[g.id]=g;g.R=buildHumanoid(c[0],c[1],c[2],null,{npc:1});g.R.g.position.set(x,heightAt(x,z),z);g.R.g.rotation.y=Math.atan2((g.hx||0)-x,(g.hz||0)-z);
  g.mk=part(g.R.g,geoBox,MB(0xffd25a),0,3.25,0,0.14,0.46,0.14);g.mk2=part(g.R.g,geoBox,MB(0xffd25a),0,2.9,0,0.14,0.14,0.14);
  scene.add(g.R.g);circles.push({x,z,r:0.6});GIVERS.push(g);return g;}
function aoGiverR(g){if(GV[g.id])return GV[g.id];g.virt=1;g.x=null;g.z=null;GV[g.id]=g;const L=AOG_R[g.rx]||(AOG_R[g.rx]=[]);g.i=L.filter(o=>o.spot===g.spot).length;L.push(g);return g;}
const AOG_SPOTS={sanct:[[10,-2],[4,-13],[-4,-13],[12,-9],[-12,-9],[7,9],[-7,9],[0,-15],[14,1],[-14,-2],[9,-15],[-9,-15]],garden:[[0,7],[7,-7],[-7,-7],[8,5],[-8,5]]};
{const _rb=rxBuild;rxBuild=function(d,Z){const r=_rb.apply(this,arguments);try{for(const g of AOG_R[Z.id]||[]){const base=g.spot==='garden'?RX_LAY.garden:RX_LAY.sanct,o=AOG_SPOTS[g.spot][g.i%AOG_SPOTS[g.spot].length];
    const c=AOG_COL[g.c]||AOG_COL.hush;rxNpc(d,d.group,base.x+o[0],base.z+o[1],c,'aoqg','💬 '+g.name,base);const ob=d.rxObjs[d.rxObjs.length-1];ob.gid=g.id;}}catch(e){console.warn('aoq rxBuild',e);}return r;};}
{const _do=rxDo;rxDo=function(n){if(n&&n.k==='aoqg'){giverTalk(n.o&&n.o.gid||n.gid);return true;}
  if(n&&n.k==='rxlink'&&n.o){const T2=RXZ[n.o.to];if(T2&&P.level<T2.lv[0]&&aoqPassOk(T2)){rxEnter(T2.id);return true;}}return _do.apply(this,arguments);};}
// Reach givers' k is 'aoqg', which game71's stage2Do wrapper (k starting 'rx' only) never passes to rxDo: route it here
{const _s2=stage2Do;stage2Do=function(n){if(n&&n.k==='aoqg'&&rxDo(n))return true;return _s2.apply(this,arguments);};}
// AO's Ergo rings: the passage quest of a zone lets you into the next zone 10 levels early
function aoqPassOk(Z){if(!Z||!Z.i)return false;const prev=RX_ZONES[Z.i-1];return !!(prev&&aoqi().pass[prev.id])&&P.level>=Z.lv[0]-10;}
{const _ce=rxCanEnter;rxCanEnter=function(Z){const w=_ce.apply(this,arguments);return w&&aoqPassOk(Z)?'':w;};}
// Specialisation manuals: the spec costs no Umbral Marks
{const _sc=rxsSpecCheck;rxsSpecCheck=function(){const c=_sc.apply(this,arguments);if(!c||!aoqi().book[c.n])return c;const S0=Object.assign({},c.S0,{marks:0});
  const L=c.L.map(x=>/Umbral Marks/.test(x[1])?[true,'📖 '+S0.n+' manual (from a quest): no Umbral Marks needed']:x);return {n:c.n,S0,L,ok:L.every(x=>x[0])};};}
/* ---------- quests ---------- */
const AOQ=[];
function aoqAdd(L){for(const d of L){if(SQD[d.id]){console.warn('aoq: duplicate quest',d.id);continue;}if(!GV[d.g]){console.warn('aoq: no giver',d.g,d.id);continue;}
  d.aoq=1;d.gate=null;d.rew=d.rew||{};SQ.push(d);SQD[d.id]=d;AOQ.push(d);}}
{const _qa=qAvail;qAvail=function(d){if(!d||!d.aoq)return _qa.apply(this,arguments);if((P.quests||[]).some(q=>q.qid===d.id))return false;
  const done=(P.qdone||{})[d.id];if(done){if(d.daily){if(aoqi().day[d.id]===aoqDay())return false;}else if(!d.rep)return false;}
  if(d.after&&!(P.qdone||{})[d.after])return false;if(P.level<d.lv-1)return false;if(d.mx&&P.level>d.mx)return false;
  if(d.al&&(typeof rxi!=='function'||rxi().al!==d.al))return false;if(d.fac){const s=fac().side||'neutral';if(!(Array.isArray(d.fac)?d.fac:[d.fac]).includes(s))return false;}
  if(d.prof&&!d.prof.includes(P.prof))return false;if(d.need&&!d.need())return false;return true;};}
function aoqWhy(d){if(P.level<d.lv-1)return 'Level '+(d.lv-1);if(d.mx&&P.level>d.mx)return 'Only up to level '+d.mx;if(d.after&&!(P.qdone||{})[d.after])return 'After «'+(SQD[d.after]?SQD[d.after].t:d.after)+'»';
  if(d.al&&(typeof rxi!=='function'||rxi().al!==d.al))return d.al==='light'?'Lightbound only':'Hollowsworn only';if(d.fac)return 'Faction: '+[].concat(d.fac).join(' / ');if(d.prof)return d.prof.map(p=>PROFS[p]?PROFS[p].name:p).join(' / ')+' only';return '';}
// rewards
{const _cq=claimQuest;claimQuest=function(id){const q=(P.quests||[]).find(x=>x.id===id&&x.src==='side');const d=q&&SQD[q.qid];const lv=q&&q.lv;
  const ok=_cq.apply(this,arguments);if(ok&&d&&d.aoq)try{aoqReward(d,lv);}catch(e){console.warn('aoqReward',e);}return ok;};}
function aoqReward(d,qlv){const R=d.rew,A=aoqi(),L=clamp(Math.max(qlv||d.lv,Math.min(P.level,(qlv||d.lv)+3)),1,MAXLVL);const got=[];
  if(d.daily)A.day[d.id]=aoqDay();
  const ids=[].concat(R.qi||[]);if(R.qiP&&R.qiP[P.prof])ids.push(R.qiP[P.prof]);
  for(const id of ids){const it=qiGive(id,L,d.t);if(it)got.push('<b>'+esc(it.name)+'</b>');}
  if(R.key&&typeof rxi==='function'){const Rx=rxi();if(!Rx.keys[R.key]){Rx.keys[R.key]=1;const Z=RXZ[R.key];got.push('🗝️ '+esc(Z?Z.name:R.key)+' Garden Key');if(DUN&&DUN.reach===R.key&&Z)try{rxGardenDome(DUN,Z);}catch(e){}}}
  if(R.marks&&typeof rxMarks==='function')rxMarks(R.marks,'quest');
  if(R.writs){const r=rmi();r.writs=(r.writs|0)+R.writs;got.push('+'+R.writs+' ✦');}
  if(R.vp&&typeof le==='function'){le().vp+=R.vp;got.push('+'+R.vp+' 🎖 VP');}
  if(R.title){P.titles=P.titles||[];if(!P.titles.includes(R.title)){P.titles.push(R.title);got.push('title «'+esc(R.title)+'»');}}
  if(R.pass){A.pass[R.pass]=1;const Z=RXZ[R.pass],N=Z&&RX_ZONES[Z.i+1];if(N)got.push('🌀 you may enter '+esc(N.name)+' from level '+(N.lv[0]-10));}
  if(R.book){A.book[R.book]=1;got.push('📖 Specialisation '+['','I','II','III','IV'][R.book]+' manual');}
  if(R.chap){const [n,c]=R.chap;const s=A.ch[n]||(A.ch[n]=[]);if(!s.includes(c))s.push(c);got.push('📖 chapter '+c+'/3');if(s.length>=3&&!A.book[n]){A.book[n]=1;got.push('📖 Specialisation '+['','I','II','III','IV'][n]+' manual complete');}}
  if(got.length){log('📜 '+esc(d.t)+': '+got.join(' · '));toast('📜 '+got.map(s=>s.replace(/<[^>]+>/g,'')).join(' · '));}save();}
/* ---------- new step kinds ---------- */
Object.assign(KIND_ICON,{slay:'💀',visit:'🧭',inv:'👽',keys:'🗝️',key:'🗝️',dyna:'💀',arena:'🏟️'});
const aoqSlayN=t=>[].concat(t).map(eName).join(' / ');
{const _st=rmStepText;rmStepText=function(q,st,s){switch(st.k){
  case 'slay':return `Defeat ${st.lbl||aoqSlayN(st.t)} ${s.have|0}/${st.n||1}`;
  case 'visit':return st.dun?`Enter ${DUNGEONS[st.dun]?DUNGEONS[st.dun].name:st.dun}`:`Travel to ${st.lbl||(RXZ[st.z]?RXZ[st.z].name+' (Umbral Reach)':st.z)}`;
  case 'inv':return `Win Legion invasions ${Math.max(0,invi().won-(s.base|0))}/${st.n}`;
  case 'keys':return `Hold ${st.n} Garden Keys (${Object.keys(rxi().keys).length}/${st.n})`;
  case 'key':return `Hold the ${RXZ[st.z]?RXZ[st.z].name:st.z} Garden Key`;
  case 'dyna':return `Defeat dyna bosses near your level ${s.have|0}/${st.n}`;
  case 'arena':return `Win arena duels ${Math.max(0,((P.arena&&P.arena.w)|0)-(s.base|0))}/${st.n}`;}
  return _st.apply(this,arguments);};}
{const _tg=rmStepTarget;rmStepTarget=function(q,st){if(['slay','visit','inv','keys','key','dyna','arena'].includes(st.k))return null;return _tg.apply(this,arguments);};}
// Reach givers have no overworld position: no waypoint for them
{const _qt=qTarget;qTarget=function(q){try{if(q&&q.src==='side'){const g=GV[q.giver];if(q.stage==='return'&&g&&g.virt)return null;const st=curStep(q);if(st&&(st.k==='talk'||st.k==='deliver')&&GV[st.to]&&GV[st.to].virt)return null;}}catch(e){}return _qt.apply(this,arguments);};}
{const _ot=objText;objText=function(q){let t=_ot.apply(this,arguments);try{if(q&&q.src==='side'){const st=q.stage==='return'?null:curStep(q);const g=q.stage==='return'?GV[q.giver]:st&&(st.k==='talk'||st.k==='deliver')?GV[st.to]:null;
  if(st&&q.stage==='active'&&Array.isArray(st.t)&&(st.k==='loot'||st.k==='kill')){const s=q.s||{},nm=st.t.map(eName).join(' / ');t=st.k==='loot'?`${st.item} ${s.have|0}/${st.n} (drops from ${nm}, ~${Math.round(st.p*100)}%)`:`${nm} ${s.have|0}/${st.n}`;if(s.left!=null)t+=' · ⏱ '+fmtClock(s.left);}
  if(g&&g.virt&&RXZ[g.rx])t+=' ('+(g.spot==='garden'?'Garden':'Sanctuary')+', '+RXZ[g.rx].name+')';}}catch(e){}return t;};}
{const _ss=qStartStep;qStartStep=function(q){_ss.apply(this,arguments);const st=curStep(q);if(st&&st.k==='inv'&&typeof invi==='function')q.s.base=invi().won;if(st&&st.k==='slay')q.s.have=0;if(st&&st.k==='arena')q.s.base=(P.arena&&P.arena.w)|0;};}
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;const r=_ke.apply(this,arguments);if(e&&!was&&e.dead&&!SIMP&&!SIMST)try{aoqOnKill(e);}catch(x){console.warn('aoqOnKill',x);}return r;};}
function aoqOnKill(e){for(const q of sides()){if(q.stage!=='active')continue;const st=curStep(q);if(!st||st.k!=='slay')continue;
  if(!([].concat(st.t).includes(e.type)||(e.boss&&[].concat(st.t).includes(e.boss.key))))continue;q.s.have=(q.s.have|0)+1;toast('💀 '+(st.lbl||eName(e.type))+' '+q.s.have+'/'+(st.n||1));
  if(q.s.have>=(st.n||1))qAdvance(q,(st.lbl||eName(e.type))+' is down');else save();}}
const AOQS={acc:0};
function aoqTick(dt){AOQS.acc+=dt;if(AOQS.acc<0.5)return;AOQS.acc=0;
  for(const q of sides()){if(q.stage!=='active')continue;const st=curStep(q);if(!st)continue;
    if(st.k==='visit'){if(st.dun?(DUN&&DUN.D&&DUN.D.id===st.dun):(DUN&&DUN.reach===st.z))qAdvance(q,'you made it');}
    else if(st.k==='inv'){if(invi().won-(q.s.base|0)>=st.n)qAdvance(q,'the Legion is beaten back');}
    else if(st.k==='keys'){if(Object.keys(rxi().keys).length>=st.n)qAdvance(q);}
    else if(st.k==='key'){if(rxi().keys[st.z])qAdvance(q);}
    else if(st.k==='arena'){if(((P.arena&&P.arena.w)|0)-(q.s.base|0)>=st.n)qAdvance(q,'the crowd approves');}}}
// any overworld dyna (AO's daily "The Hunt"): within 15 levels below you
{const _qd=questOnDyna;questOnDyna=function(id){const r=_qd.apply(this,arguments);try{const D=DYNAS[id];for(const q of sides()){const st=curStep(q);if(q.stage!=='active'||!st||st.k!=='dyna'||!D||D.lv<P.level-15)continue;q.s.have=(q.s.have|0)+1;if(q.s.have>=st.n)qAdvance(q,D.name+' is down');else save();}}catch(e){}return r;};}
{const _uq=updQuests;updQuests=function(dt){const r=_uq.apply(this,arguments);try{if(state==='play')aoqTick(dt);}catch(e){console.warn('aoqTick',e);}return r;};}
// giver markers: game16 checks every giver against every quest twice a second; with ~380 quests, look only at each giver's own
const SQBY={n:-1,m:{}};
{const _gs=giverState;giverState=function(g){if(SQBY.n!==SQ.length){SQBY.n=SQ.length;SQBY.m={};for(const d of SQ)(SQBY.m[d.g]=SQBY.m[d.g]||[]).push(d);}
  const L=sides();if(L.some(q=>q.giver===g.id&&q.stage==='return'))return 'return';
  if(L.some(q=>{const st=curStep(q);return q.stage==='active'&&st&&(st.k==='deliver'||st.k==='talk')&&st.to===g.id;}))return 'step';
  return (SQBY.m[g.id]||[]).some(qAvail)?'offer':'none';};}
// giver panel: show why a locked AO quest is locked
{const _og=openGiver;openGiver=function(gid,said){_og.apply(this,arguments);try{const L=SQ.filter(d=>d.g===gid&&d.aoq&&!qAvail(d)&&!(P.quests||[]).some(q=>q.qid===d.id)&&!((P.qdone||{})[d.id]&&!d.rep&&!d.daily));
  if(!L.length)return;const h='<div class="h4" style="margin-top:8px">Not yet</div>'+L.map(d=>`<div class="mis" style="opacity:.7"><b>${esc(d.t)}</b> <span>· ${esc(aoqWhy(d)||((P.qdone||{})[d.id]&&d.daily?'Again tomorrow':''))}</span></div>`).join('');
  pbody.insertAdjacentHTML('beforeend',h);}catch(e){}};}
/* ---------- step helpers (game16 has F Lt Dl Tk Es Df Sc Hu Hd Ex Ki Ch) ---------- */
const Sl=(t,n,lbl)=>({k:'slay',t,n:n||1,lbl:lbl||null});
const Vz=(z,lbl)=>({k:'visit',z,lbl:lbl||null});
const Vd=(dun)=>({k:'visit',dun});
const Iv=n=>({k:'inv',n});
const Ky=n=>({k:'keys',n});
const Dy=n=>({k:'dyna',n:n||1});
const Ar=n=>({k:'arena',n:n||1});
// a free spot near a hub (OUTPOSTS id) or Halden's Rest ('town'): objectives away from the quest giver
function hubAt(id,d,deg,noCamp){const H=id==='town'?{x:0,z:0}:OUTPOSTS.find(o=>o.id===id)||{x:0,z:0};const a=(deg||0)*Math.PI/180;return freeSpot(H.x+Math.cos(a)*(d||0),H.z+Math.sin(a)*(d||0),1.5,noCamp);}
const AQ=(id,g,t,lv,txt,steps,rew,o)=>Object.assign({id:'ao_'+id,g,t,lv,txt,steps,rew:rew||{x:0.3,c:1}},o||{});
function aoqExports(){return {AOQ,QI,AOG_R,aoqi,normAoq,qiMake,qiGive,aoGiverW,aoGiverR,aoqAdd,aoqReward,aoqTick,aoqOnKill,aoqPassOk,aoqWhy,rxCanEnter,rxsSpecCheck};}
