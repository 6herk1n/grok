/* ================= Build FR (2026-12-19, Claude): 📖 Quest Book, the Umbral Reach saga, saga accessories =================
   Quest Book: a Journal tab listing every side quest in the game (SQ) except dailies, from the first minute you play.
     A quest's area is where its giver stands: world givers = the 20 m explore cell at the giver (game13 EXP/exIdx, plus
     the 8 cells around it), Reach givers (virtual, game108 aoGiverR) = their zone, discovered once you have entered it
     (P.qb.rz, filled by an rxEnter wrapper; backfilled from quests done/active there and rxi().at).
     Rows: 🔒 area not discovered · ✋ available (Accept straight from the journal, same acceptQuest as the giver) ·
     ⏳ not yet (level, story gate, earlier quest, side, profession: aoqWhy for AO quests) · ▶ active · ✔ done.
     Rewards are still claimed from the giver, like before. A 4 s check toasts when newly discovered givers add quests
     (P.qb.g = discovered giver ids; the first check after load is silent).
   The Umbral Reach saga: a 15-chapter story chain (quests ao_rs1..ao_rs15, flag saga:1, each `after` the previous one)
     from the Umbral Gate in Halden's Rest (Corin Vale, Sela Marr's field partner) through every zone's Keyguardian,
     dynas and zone dungeon to the Hunger at the bottom of the Maw, then home. Oru the Passage-Warden gives the zone
     chapters. Outros (RS_OUT) open as a story panel when you claim. The Story tab shows the saga's progress.
   Saga accessories: rewards fill the end-game accessory slots (neck, rings, back, shoulders, sleeves, wrists, utility,
     HUD), Relic → Mythic → Ascendant → Paragon. QI ids rs_*; a qiMake wrapper builds them at your level (not the
     quest's), with full-strength bonuses (sf 1, RS_Q by rarity) plus your profession's main attribute (and, Mythic and up, its damage skill).
   State P.qb {rz:[], g:[]} via futureFields. Exports qbExports. */

// ---------- saga accessories ----------
Object.assign(QI,{
  rs_sig1:['Corin\'s Gate-Sigil','neck',5,['hp','power','en']],
  rs_ring1:['Ring of the Thin Places','rfinger',5,['crit','hp','power']],
  rs_cloak1:['Heartlock Cloak','back',5,['hp','dr','power']],
  rs_pad1:['Lumen-Truth Pauldron','rshoulder',5,['hp','crit','power']],
  rs_sleeve1:['Seraph-Judged Sleeve','rarm',6,['power','crit','hp']],
  rs_band1:['Psalmbreaker Band','rwrist',6,['power','hp','crit']],
  rs_ring2:['Ring of the First Fire','lfinger',6,['power','crit','en']],
  rs_util1:['Bellkeeper\'s Tally','util1',6,['hp','power','en']],
  rs_hud1:['Titan\'s Rest Visor','hud1',7,['crit','power','hp']],
  rs_pad2:['Duskward Pauldron','lshoulder',7,['hp','power','crit']],
  rs_sleeve2:['Sleeve of the First Shadow','larm',7,['power','crit','hp']],
  rs_band2:['Queen\'s End Band','lwrist',7,['power','hp','crit']],
  rs_util2:['Ember of the Last Flame','util2',7,['power','crit','en']],
  rs_heart:['Heart of the Quiet Reach','neck',8,['power','crit','hp','en']],
  rs_ring3:['Reachwalker\'s Oath (Dawn)','rfinger',8,['power','crit','hp']],
  rs_ring4:['Reachwalker\'s Oath (Dusk)','lfinger',8,['power','crit','hp']]});
const RS_Q={5:1.25,6:1.33,7:1.42,8:1.55};
function rsMain(p){const A=(PROFS[p]||{}).attrs||{};let best='str',bv=-1;for(const k in A)if(A[k]>bv){bv=A[k];best=k;}return best;}
function rsSkill(p){const s=(PROFS[p]||{}).dmgSkill||'wpn';return s==='wpn'&&typeof Z_AFF!=='undefined'&&Z_AFF[p]==='melee'?'melee':s==='wpn'&&typeof Z_AFF!=='undefined'&&Z_AFF[p]==='ranged'?'ranged':s;}
{const _qm=qiMake;qiMake=function(id,L,src){if(!/^rs_/.test(id))return _qm.apply(this,arguments);
  const lv=clamp(Math.max(L||1,typeof P!=='undefined'&&P?P.level:1),1,MAXLVL);const it=_qm.call(this,id,lv,src);if(!it)return it;
  const D=QI[id],rar=D[2],q=RS_Q[rar]||1.4,st=[...D[3]];const ex=rar>=6?[rsMain(P.prof),rsSkill(P.prof)]:[rsMain(P.prof)];for(const s of ex)if(!st.includes(s))st.push(s);
  const bon=[];for(const s of st){if(bon.some(b=>b.s===s))continue;let v;try{v=s==='dr'?2+Math.floor(rar/2):Math.max(1,Math.round(bonusVal(s,lv,q)*(s==='run'?0.6:1)));}catch(e){continue;}if(v)bon.push({s,v});}
  if(bon.length)it.bonus=bon;it.r=rar;it.saga=1;it.value=Math.round((it.value||30)*2);return it;};}

// ---------- the Umbral Reach saga ----------
aoGiverW({id:'rs_corin',name:'Corin Vale',role:"Sela Marr's field partner, by the Umbral Gate",at:[-1,21],c:'soc'});
const RS=[
 AQ('rs1','rs_corin','Saga I: A Second Singing',150,'"Sela sends her regards, and a warning. The Vyre seams are singing again, only this time the song isn\'t coming from under Kessra. It\'s coming from behind the Umbral Gate. Go through, find Oru the Passage-Warden in the Threshold Sanctuary, and tell him Sela Marr remembers the Hush."',
   [Vz('threshold'),Tk('th_oru','"Sela Marr. The one who silenced Queen Ysra. Then you already know what the Hush was: an echo of this place, leaking into yours. Sit. There is a great deal to tell."')],{x:0.5,c:1.5,qi:'rs_sig1',marks:10}),
 AQ('rs2','th_oru','Saga II: Where the World Thins',152,'"Every crossing thins the wall between the Reach and your world. The Gate-Wraith feeds on the thin places and grows. Thin out the shades it herds, then put the Wraith down. The Threshold will hold, for a while."',
   [Ki('wanderingshade',8),Sl('gatewraith',1,'The Gate-Wraith (Threshold Keyguardian)')],{x:0.55,c:1.5,qi:'rs_ring1',marks:10},{after:'ao_rs1'}),
 AQ('rs3','th_oru','Saga III: The First Door',155,'"Beneath this Sanctuary sleeps the Umbral Heart. It is the first lock on a very long chain, and something on the far side has been pulling that chain for longer than Kessra has had a name."',
   [Vd('umbravault'),Sl('umbraheart',1,'The Umbral Heart (the Umbral Vault)')],{x:0.65,c:1.8,qi:'rs_cloak1',marks:15},{after:'ao_rs2'}),
 AQ('rs4','lu_oru','Saga IV: Light That Lies',161,'"The Lumen Fields shine so that no one looks closely. The Lumen Keeper hides the path onward, and Old Ama sows the grass with false light. Show the Fields what is underneath."',
   [Vz('lumen'),Sl('lumenkeeper',1,'The Lumen Keeper'),Sl('grasswitch',1,'Old Grass-Witch Ama')],{x:0.65,c:1.8,qi:'rs_pad1',marks:15},{after:'ao_rs3'}),
 AQ('rs5','lu_oru','Saga V: Judgement',166,'"The Radiant Seraph judges every soul that crosses. Long ago it weighed your world, and it did not find it wanting. It found it edible. Go to the Lumen Temple and contest the verdict."',
   [Vd('lumentemple'),Sl('radiantseraph',1,'The Radiant Seraph (the Lumen Temple)')],{x:0.7,c:2,qi:'rs_sleeve1',marks:15},{after:'ao_rs4'}),
 AQ('rs6','as_oru','Saga VI: Ash Psalm',176,'"Listen. Do you hear it? The Burning Abbot sings the same psalm the Hush sang to you in the Stillvault. Silence him, and the Ash Warden who keeps the Deep."',
   [Vz('ashen'),Sl('ashwarden',1,'The Ash Warden'),Sl('burningabbot',1,'The Burning Abbot')],{x:0.7,c:2,qi:'rs_band1',marks:20},{after:'ao_rs5'}),
 AQ('rs7','as_oru','Saga VII: The Crypt Saint',181,'"In the Ashen Crypt lies the Pyre Saint, who lit the first fire that still burns at the end of the Reach. Ask it who that fire was lit for. Then end it."',
   [Vd('ashencrypt'),Sl('pyresaint',1,'The Pyre Saint (the Ashen Crypt)')],{x:0.75,c:2.2,qi:'rs_ring2',marks:20},{after:'ao_rs6'}),
 AQ('rs8','td_oru','Saga VIII: Drowned Bells',188,'"Every bell in the Tidewracks rings for a world the Hunger has already eaten. The Siren Queen keeps the count. The Wreck-Captain keeps the door. Take both, before a new bell is hung for Kessra."',
   [Vz('tidewrack'),Sl('wreckcaptain',1,'The Wreck-Captain'),Sl('sirenqueen',1,'The Siren Queen')],{x:0.75,c:2.2,qi:'rs_util1',marks:20},{after:'ao_rs7'}),
 AQ('rs9','td_oru','Saga IX: The Drowned Titan',191,'"The Titan in the Sunken Hold was a guardian like you, from a world that lost. It still stands its watch, though there is nothing left to guard. Grant it the rest it earned."',
   [Vd('wreckhold'),Sl('drownedtitan',1,'The Drowned Titan (the Sunken Hold)')],{x:0.8,c:2.4,qi:'rs_hud1',marks:25},{after:'ao_rs8'}),
 AQ('rs10','pn_oru','Saga X: Night Without End',197,'"The Penumbral Wood still remembers your sun. The Wood-Warden and the Dusk Mother would teach it to forget, and a wood that forgets the sun lets the Hunger walk through it."',
   [Vz('penumbra'),Sl('woodwarden',1,'The Wood-Warden'),Sl('duskmother',1,'The Dusk Mother')],{x:0.8,c:2.4,qi:'rs_pad2',marks:25},{after:'ao_rs9'}),
 AQ('rs11','pn_oru','Saga XI: The First Shadow',202,'"Five Garden Keys open the Hidden Sanctum. Inside waits the First Shadow, the Hunger\'s oldest servant. It knows the true name of the Maw, and it will tell you, one way or another."',
   [Vd('hiddensanctum'),Sl('firstshadow',1,'The First Shadow (the Hidden Sanctum)')],{x:0.9,c:2.6,qi:'rs_sleeve2',marks:30},{after:'ao_rs10'}),
 AQ('rs12','py_oru','Saga XII: Queen of Ends',207,'"This is the Pyre of Ends, where worlds come to burn before the Maw swallows the ash. The Pyre Keeper tends it. The Queen of Ends rules it. Neither will see you coming twice."',
   [Vz('pyre'),Sl('pyrekeeper',1,'The Pyre Keeper'),Sl('ashqueen',1,'The Queen of Ends')],{x:0.9,c:2.6,qi:'rs_band2',marks:30},{after:'ao_rs11'}),
 AQ('rs13','py_oru','Saga XIII: The Last Flame',211,'"The Last Flame in the Pyre Citadel is a sun. Your sun, stolen a piece at a time, every time the Vyre sang. Put it out, and the Maw goes blind."',
   [Vd('pyrecitadel'),Sl('lastflame',1,'The Last Flame (the Pyre Citadel)')],{x:1,c:3,qi:'rs_util2',marks:35},{after:'ao_rs12'}),
 AQ('rs14','py_oru','Saga XIV: Into the Maw',218,'"The Maw opens at last, and the Hunger waits at its bottom. Bring friends. The Maw was made for armies. End it, and Kessra stays on the map."',
   [Sl('hunger',1,'The Hunger (the Maw raid)')],{x:1.4,c:4,qi:'rs_heart',marks:50},{after:'ao_rs13'}),
 AQ('rs15','rs_corin','Saga XV: The Quiet After',218,'"Oru\'s word reached us before you were back through the Gate. Sela wants to hear it from you. So do I. Sit down and tell me how it ended."',
   [Tk('rs_corin','"So the singing stops. Sela says the seams went silent at dawn, all of them, for the first time in her life. Kessra owes you, Reachwalker. Here: she had these made for whoever came back."')],{x:0.8,c:3,qi:['rs_ring3','rs_ring4'],title:'Reachwalker',marks:25},{after:'ao_rs14'})
];
RS.forEach(d=>d.saga=1);aoqAdd(RS);
const RS_OUT={
 ao_rs1:[['Oru','Your world and mine were once one coast. The Hunger at the bottom of the Maw has been eating its way along that coast for an age. Kessra is next.'],['Oru','The Vyre is not a crystal. It is a scar, where the Hunger has already bitten. When it sings, it is the Hunger calling home.']],
 ao_rs2:[['Oru','Good. The wall thickens a little. Now we go down, to the first lock.']],
 ao_rs3:[['Oru','The Heart is still. Feel that? The chain went slack, and something far off noticed. The Lumen Fields next.']],
 ao_rs4:[['Oru','Ama\'s light was a lure. The Fields were baited, and your people were the catch.']],
 ao_rs5:[['Oru','The Seraph\'s verdict is broken. The Hunger will have to fight for its meal now.']],
 ao_rs6:[['Oru','Quiet at last. The Abbot was the voice of the Hush. You have silenced it twice now, in two worlds.']],
 ao_rs7:[['Oru','The Saint confessed before it died: the first fire was lit to cook the first world. It has burned ever since, and it was meant for yours.']],
 ao_rs8:[['Oru','The bells are silent. The Siren Queen\'s count ended at four hundred and eleven worlds. Kessra was to be the four hundred and twelfth.']],
 ao_rs9:[['Oru','It knelt before the end. It said: tell them the Maw has a bottom.']],
 ao_rs10:[['Oru','The Wood remembers again. Light finds the paths. You will need it where you are going.']],
 ao_rs11:[['Oru','The First Shadow gave up the name with its last breath. The Maw is not a place. It is a mouth, and the Hunger is the thing behind it.']],
 ao_rs12:[['Oru','The Queen is gone and her fires gutter. Only the Last Flame still burns.']],
 ao_rs13:[['Oru','Dark. Truly dark, for the first time since the Reach began. The Maw is blind, and it is opening wide to find you.']],
 ao_rs14:[['Oru','It is done. The coast is still. Go home, Reachwalker. Someone is waiting to hear how it ended.']],
 ao_rs15:[['Corin Vale','When you\'re ready there\'s always more out there. The Reach doesn\'t forget a friend.']]};
{const _cq=claimQuest;claimQuest=function(id){const q=(P.quests||[]).find(x=>x.id===id);const qid=q&&q.qid;const ok=_cq.apply(this,arguments);
  if(ok&&qid&&RS_OUT[qid]&&!SIMP){const d=SQD[qid];setTimeout(()=>{try{openPanel('📜 THE UMBRAL REACH',`<div class="sdlg"><div class="sbadge">SAGA</div><div class="stitle">${esc(d.t)}</div>${RS_OUT[qid].map(([w,l])=>`<p><b>${esc(w)}:</b> ${esc(l)}</p>`).join('')}<button class="sbtn sbig" data-act="jtab" data-t="story">📜 Journal</button></div>`,'story');}catch(e){}},60);}
  return ok;};}
function rsState(d){if((P.qdone||{})[d.id])return 'done';const q=(P.quests||[]).find(x=>x.qid===d.id);if(q)return q.stage==='return'?'ret':'act';return qAvail(d)?'avail':'lock';}
function rsHtml(){const n=RS.filter(d=>(P.qdone||{})[d.id]).length;const nx=RS.find(d=>rsState(d)!=='done');
  let h=`<div class="h4" style="margin-top:14px">🌑 The Umbral Reach saga · ${n}/${RS.length}</div><div class="stats">The story beyond the Umbral Gate (Lv 150-220). Each chapter's reward is an end-game accessory made at your level: neck, rings, back, shoulders, sleeves, wrists, utility and HUD, ending in Paragon.</div>`;
  if(nx){const st=rsState(nx),g=GV[nx.g];h+=`<div class="mis story cur"><span class="sbadge">SAGA · ${st==='act'?'ACTIVE':st==='ret'?'RETURN':'NEXT'}</span><b>${esc(nx.t)}</b><p>${st==='act'||st==='ret'?'In your missions list.':st==='avail'?'Ready: take it from <b>'+esc(g.name)+'</b> or the 📖 Quest Book.':P.level<nx.lv-1?'Reach level '+(nx.lv-1)+'.':'Finish the chapter before it.'}</p><button class="sbtn alt" data-act="jtab" data-t="qbook">📖 Quest Book</button></div>`;}
  else h+=`<div class="mis story"><b>The Reach is quiet.</b><p>The saga is complete.</p></div>`;
  h+=RS.map(d=>{const s=rsState(d);return `<div class="jrow${s==='done'?' done':s==='act'||s==='ret'?' cur':''}"><span class="jn">${s==='done'?'✔':s==='act'||s==='ret'?'▶':s==='avail'?'•':'🔒'}</span><span style="flex:1"><b>${esc(d.t)}</b> <span style="opacity:.7">· Lv ${d.lv} · ${esc(GV[d.g].name)}</span></span></div>`;}).join('');return h;}

// ---------- Quest Book ----------
function qbi(){P.qb=P.qb||{rz:[],g:[]};if(!Array.isArray(P.qb.rz))P.qb.rz=[];if(!Array.isArray(P.qb.g))P.qb.g=[];return P.qb;}
function normQb(s){const o=s&&typeof s==='object'?s:{};return {rz:Array.isArray(o.rz)?o.rz.filter(z=>typeof z==='string'):[],g:Array.isArray(o.g)?o.g.filter(z=>typeof z==='string'):[],init:!!o.init};}
{const _ff=futureFields;futureFields=function(s){s=s||{};return Object.assign(_ff.apply(this,arguments),{qb:normQb(s.qb)});};}
{const _re=rxEnter;rxEnter=function(zid){const ok=_re.apply(this,arguments);if(ok){const B=qbi();if(!B.rz.includes(zid)){B.rz.push(zid);try{qbCheck();}catch(e){}}}return ok;};}
function qbRxSeen(z){const B=qbi();if(B.rz.includes(z))return true;
  try{if(typeof rxi==='function'){const R=rxi();if(R.at===z||(R.keys&&R.keys[z])){B.rz.push(z);return true;}}}catch(e){}
  for(const d of SQ){const g=GV[d.g];if(!g||!g.virt||g.rx!==z)continue;if((P.qdone||{})[d.id]||(P.quests||[]).some(q=>q.qid===d.id)){B.rz.push(z);return true;}}return false;}
function qbCellSeen(x,z){if(typeof EXP==='undefined'||typeof exIdx!=='function')return true;for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const i=exIdx(x+dx*EX_C,z+dz*EX_C);if(i>=0&&EXP[i])return true;}return false;}
function qbArea(g){if(!g)return {k:'?',n:'Unknown',lv:0,seen:false};
  if(g.virt){const Z=RXZ[g.rx];return {k:'rx:'+g.rx,n:'🌑 '+(Z?Z.name:g.rx)+(g.spot==='garden'?' (Garden)':''),lv:Z?Z.lv[0]:150,seen:qbRxSeen(g.rx)};}
  if(g.x==null)return {k:'?',n:'Unknown',lv:0,seen:false};let r={id:'?',name:'The wilds'};try{r=regionAt(g.x,g.z)||r;}catch(e){}
  return {k:'w:'+r.id,n:r.name,lv:0,seen:qbCellSeen(g.x,g.z)};}
function qbWhy(d){if(d.aoq){const w=aoqWhy(d);if(w)return w;}if(P.level<d.lv-1)return 'Level '+(d.lv-1);
  if(d.gate&&typeof gateOpen==='function'&&!gateOpen(d.gate))return 'Story: '+(GATES[d.gate]?GATES[d.gate].name:d.gate);
  if(d.after&&!(P.qdone||{})[d.after])return 'After «'+(SQD[d.after]?SQD[d.after].t:d.after)+'»';if(d.mx&&P.level>d.mx)return 'Only up to level '+d.mx;return 'Not available';}
function qbRows(){const out=[];for(const d of SQ){if(d.daily)continue;const g=GV[d.g];if(!g)continue;const A=qbArea(g);
  const done=!!(P.qdone||{})[d.id],act=(P.quests||[]).find(q=>q.qid===d.id);let st;
  if(act)st=act.stage==='return'?'ret':'act';else if(done&&!d.rep)st='done';else if(!A.seen)st='hid';else if(qAvail(d))st='avail';else st='lock';
  out.push({d,g,A,st});}return out;}
const QB={f:'avail',q:'',open:{}};
function qbHtml(){const rows=qbRows();const cnt={avail:0,act:0,hid:0,lock:0,done:0};for(const r of rows){const k=r.st==='ret'?'act':r.st;cnt[k]++;}
  const F=QB.f,qs=QB.q.trim().toLowerCase();
  const pass=r=>(F==='all'||(F==='act'?(r.st==='act'||r.st==='ret'):r.st===F))&&(!qs||(r.d.t+' '+r.g.name+' '+r.A.n).toLowerCase().includes(qs));
  let h=`<div class="stats">Every side quest in the game (dailies aside). A quest opens once you have discovered the place its giver stands; then you can accept it here or from the giver. Rewards are claimed from the giver. ${rows.length} quests · ✔ ${cnt.done} done.</div>`;
  h+=`<div class="tabs qbf" style="flex-wrap:wrap">${[['avail','✋ Available',cnt.avail],['act','▶ Active',cnt.act],['lock','⏳ Not yet',cnt.lock],['hid','🔒 Undiscovered',cnt.hid],['done','✔ Done',cnt.done],['all','All',rows.length]].map(([k,l,n])=>`<button data-act="qbf" data-f="${k}" class="${F===k?'on':''}">${l} ${n}</button>`).join('')}</div>`;
  h+=`<input id="qbSearch" type="search" placeholder="Search quest, giver or area" value="${esc(QB.q)}" style="width:100%;margin:6px 0">`;
  const groups={};for(const r of rows){if(!pass(r))continue;const k=r.d.saga?'saga':r.A.k;(groups[k]=groups[k]||{n:r.d.saga?'🌑 The Umbral Reach saga':r.A.n,lv:r.d.saga?-1:Math.min(r.A.lv||r.d.lv,r.d.lv),rows:[]}).rows.push(r);}
  const G=Object.entries(groups).sort((a,b)=>a[1].lv-b[1].lv);if(!G.length)h+='<div style="opacity:.7;padding:10px">Nothing here.</div>';
  for(const [k,gr] of G){gr.rows.sort((a,b)=>a.d.lv-b.d.lv);const op=QB.open[k]!=null?QB.open[k]:(G.length<=3||qs||k==='saga');
    h+=`<details class="qbg" data-k="${esc(k)}"${op?' open':''}><summary><b>${esc(gr.n)}</b> <span style="opacity:.7">· ${gr.rows.length}</span></summary>`+gr.rows.map(r=>{const d=r.d;
      const ic={avail:'✋',act:'▶',ret:'✔',hid:'🔒',lock:'⏳',done:'✔'}[r.st];
      const sub=r.st==='hid'?'Discover '+esc(r.A.n.replace(/^🌑 /,''))+' to open this quest':r.st==='lock'?esc(qbWhy(d)):r.st==='act'?'Active · in your missions':r.st==='ret'?'Done · claim from '+esc(r.g.name):r.st==='done'?'Completed':esc(r.g.name)+(r.g.role?' · '+esc(r.g.role):'');
      return `<div class="jrow${r.st==='done'?' done':r.st==='act'||r.st==='ret'?' cur':''}" style="align-items:flex-start${r.st==='hid'?';opacity:.55':''}"><span class="jn">${ic}</span><span style="flex:1"><b>${r.st==='hid'?'???':esc(d.t)}</b> <span style="opacity:.7">· Lv ${d.lv}${d.al?' · '+(d.al==='light'?'Lightbound':'Hollowsworn'):''}</span><br><span class="jun">${sub}</span>${r.st==='avail'&&d.txt?`<div style="opacity:.8;font-size:12px;margin-top:2px">${esc(d.txt)}</div>`:''}</span>`+
        (r.st==='avail'?`<button class="chip" data-act="qbacc" data-q="${esc(d.id)}">Accept</button>`:r.st==='act'||r.st==='ret'?`<button class="chip" data-act="jtab" data-t="missions">Log</button>`:'')+`</div>`;}).join('')+`</details>`;}
  return h;}
{const _oj=openJournal;openJournal=function(tab){if(tab)jTab=tab;
  if(jTab==='qbook'){const keep=panelOpen==='journal'?pbody.scrollTop:0;jTab='missions';_oj.call(this,'missions');jTab='qbook';
    const tb=pbody.querySelector('.tabs');const tabsHtml=tb?tb.outerHTML:'';pbody.innerHTML=tabsHtml+qbHtml();
    pbody.querySelectorAll('.tabs:not(.qbf) button').forEach(b=>b.classList.toggle('on',b.dataset.t==='qbook'));
    const s=pbody.querySelector('#qbSearch');if(s){s.oninput=()=>{QB.q=s.value;const pos=s.selectionStart;openJournal('qbook');const s2=pbody.querySelector('#qbSearch');if(s2){s2.focus();try{s2.setSelectionRange(pos,pos);}catch(e){}}};}
    pbody.querySelectorAll('details.qbg').forEach(el=>el.addEventListener('toggle',()=>{QB.open[el.dataset.k]=el.open;}));pbody.scrollTop=keep;return;}
  _oj.apply(this,arguments);const tb=pbody.querySelector('.tabs');if(tb&&!tb.querySelector('[data-t="qbook"]'))tb.insertAdjacentHTML('beforeend','<button data-act="jtab" data-t="qbook">📖 Quest Book</button>');
  if(jTab==='story'&&!SIMP)try{pbody.insertAdjacentHTML('beforeend',rsHtml());}catch(e){}};}
{const _sa=stage3Act;stage3Act=function(a,b){if(a==='qbf'){QB.f=b.dataset.f;openJournal('qbook');return true;}
  if(a==='qbacc'){const d=SQD[b.dataset.q];if(d){const A=qbArea(GV[d.g]);if(!A.seen){warn('Discover '+A.n+' first');return true;}if(acceptQuest(d.id))openJournal('qbook');}return true;}
  return _sa.apply(this,arguments);};}
// newly discovered quest givers -> toast
function qbCheck(){if(typeof state==='undefined'||state!=='play'||SIMP||!P||!P.name)return;const B=qbi();const known=new Set(B.g);const fresh={};let changed=false;
  for(const d of SQ){if(d.daily||known.has(d.g))continue;const g=GV[d.g];if(!g)continue;const A=qbArea(g);if(!A.seen)continue;known.add(d.g);B.g.push(d.g);changed=true;
    if((P.qdone||{})[d.id])continue;(fresh[A.n]=fresh[A.n]||new Set()).add(d.g);}
  if(!changed)return;if(!B.init){B.init=true;return;}
  const areas=Object.keys(fresh);if(areas.length){const n=SQ.filter(d=>!d.daily&&areas.some(a=>fresh[a].has(d.g))&&!(P.qdone||{})[d.id]).length;if(n)toast('📖 '+n+' quest'+(n>1?'s':'')+' added to your Quest Book: '+areas.map(a=>a.replace(/^🌑 /,'')).join(', '));}}
setInterval(()=>{try{qbCheck();}catch(e){}},4000);
function qbExports(){return {QB,qbRows,qbArea,qbHtml,qbCheck,qbi,RS,RS_OUT,RS_Q,rsHtml,rsState,rsMain,rsSkill};}
// Build FR2: every Reach zone has its own Oru. Any Oru counts for a saga "talk to Oru" step, and a finished saga chapter
// can be claimed from any Oru or from Corin Vale, so you never have to walk back to an earlier zone.
const rsOru=g=>/_oru$/.test(g||'');const rsHand=g=>rsOru(g)||g==='rs_corin';
{const _gt=giverTalk;giverTalk=function(gid){if(rsOru(gid)){const said=[];
    for(const q of (P.quests||[]).filter(x=>x.src==='side')){const st=curStep(q);if(q.stage!=='active'||!st||st.k!=='talk'||st.to===gid||!rsOru(st.to))continue;said.push(st.line);qAdvance(q);}
    if(said.length){_gt.call(this,gid);const box=pbody.querySelector('.mis.story');if(box)box.insertAdjacentHTML('beforeend',said.map(s=>`<p>${esc(s)}</p>`).join(''));return;}}
  return _gt.apply(this,arguments);};}
{const _og=openGiver;openGiver=function(gid,said){_og.apply(this,arguments);if(!rsHand(gid))return;try{
  const L=(P.quests||[]).filter(q=>q.src==='side'&&q.stage==='return'&&q.giver!==gid&&SQD[q.qid]&&SQD[q.qid].saga&&rsHand(q.giver));if(!L.length)return;
  const box=pbody.querySelector('.mis.story');const h=L.map(q=>`<div class="mis"><span class="obadge">Ready</span> <b>${esc(q.title)}</b><p>Saga chapter done: claim it here.</p><button class="sbtn" data-act="qclaim" data-q="${q.id}" data-g="${gid}">Claim reward</button></div>`).join('');
  if(box)box.insertAdjacentHTML('afterend',h);else pbody.insertAdjacentHTML('afterbegin',h);}catch(e){}};}
{const _gs=giverState;giverState=function(g){const s=_gs.apply(this,arguments);if(s==='return'||!g||!rsHand(g.id))return s;
  return (P.quests||[]).some(q=>q.src==='side'&&q.stage==='return'&&SQD[q.qid]&&SQD[q.qid].saga&&rsHand(q.giver))?'return':s;};}
{const _ot=objText;objText=function(q){const t=_ot.apply(this,arguments);try{const d=q&&q.src==='side'&&SQD[q.qid];if(!d||!d.saga)return t;
  if(q.stage==='return')return 'Done: claim from any Oru or Corin Vale';const st=curStep(q);if(st&&st.k==='talk'&&rsOru(st.to))return 'Talk to Oru, the Passage-Warden (any Reach Sanctuary)';}catch(e){}return t;};}
// Build FR4: an active side quest (the Umbral Reach saga above all) that needs a dungeon you have out-levelled gets a scaled story run, like main-story steps (game5 dunEntryCheck → storyDunStep)
function qDunStep(id){const D=typeof DUNGEONS!=='undefined'&&DUNGEONS[id];if(!D)return null;for(const q of P.quests||[]){if(!q||q.src!=='side'||q.stage!=='active')continue;
  if(stepsOf(q).some(s=>s&&s.dun===id))return {id:'q:'+q.qid,n:q.title,obj:{label:D.name}};}return null;}
{const _sd=storyDunStep;storyDunStep=function(id){return _sd.apply(this,arguments)||qDunStep(id);};}
{const _sb=storyRunBanner;storyRunBanner=function(D,m){if(!(m&&typeof m.story==='string'&&m.story.startsWith('q:')))return _sb.apply(this,arguments);const q=SQD[m.story.slice(2)];
  banner('📜 QUEST RUN · '+D.name.toUpperCase(),'Over the level cap: enemies raised '+m.storyLift+' levels to match you');
  log('📜 <b>Quest run</b> of <b>'+esc(D.name)+'</b>: you out-levelled it, so it is scaled to you (+'+m.storyLift+' levels) for "'+esc(q?q.t:'')+'". Normal loot.');};}
