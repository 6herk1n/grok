/* ================= Build EV (2026-12-14, Claude): Title levels + profession rank titles (AO TL1-7) =================
   AO groups levels into Title Levels: TL1 1-14, TL2 15-49, TL3 50-99, TL4 100-149, TL5 150-189, TL6 190-204, TL7 205-220,
   and every profession has a rank title for each. The HUD shows "Lv 120 · TL4"; reaching a TL unlocks that rank title in
   P.titles, and the Journal gets a 🏅 Titles tab to pick which title shows under your name (rank titles, allegiance title,
   arena titles and any title earned elsewhere). Old characters get every rank title up to their TL on load. */
const TL_LV=[0,1,15,50,100,150,190,205];
const tlOf=L=>{let t=1;for(let i=1;i<TL_LV.length;i++)if((L||1)>=TL_LV[i])t=i;return t;};
const TL_RANK={
  vanguard:['Recruit','Trooper','Sergeant','Lieutenant','Captain','Commander','Warlord'],
  weaver:['Operative','Field Agent','Shadow Agent','Special Agent','Senior Agent','Master Spy','Phantom'],
  mender:['Orderly','Field Medic','Surgeon','Physician','Chief Surgeon','Lifebinder','Saint of Mercy'],
  flux:['Spark','Arc Adept','Fluxcaster','Lattice Mage','Archflux','Stormwright','Living Storm'],
  runner:['Courier','Smuggler','Runner','Glint Dealer','Shadow Broker','Gridmaster','Ghost of the Glint'],
  wright:['Tinker','Mechanic','Engineer','Dronesmith','Chief Engineer','Master Wright','Machine Lord'],
  wild:['Wanderer','Tracker','Pathfinder','Wildheart','Beastcaller','Warden of the Wild','Primal'],
  binder:['Novice Binder','Conjurer','Riftcaller','Summoner','Grand Summoner','Rift Lord','Archbinder'],
  mind:['Dreamer','Mesmer','Mindweaver','Illusionist','Dreamlord','Master of Minds','Waking Dream'],
  harm:['Squire','Sworn','Knight','Oathkeeper','Paladin','Lord Protector','Avatar of the Oath'],
  exact:['Clerk','Assessor','Auditor','Exactor','High Exactor','Grand Tithe-master','Bane of Ledgers'],
  fist:['Student','Brawler','Fighter','Ironpalm','Master','Grandmaster','Iron Sage'],
  shade:['Cutthroat','Stalker','Nightblade','Veilblade','Shadowlord','Soul Reaver','Veil Incarnate'],
  siege:['Grunt','Bruiser','Breacher','Siegebreaker','Juggernaut','Warbringer','Living Siege']};
const tlRank=(prof,t)=>(TL_RANK[prof]||TL_RANK.vanguard)[clamp(t,1,7)-1];
function tlGrant(quiet){if(!P||!P.prof)return;P.titles=P.titles||[];const T0=tlOf(P.level);let got=null;
  for(let t=1;t<=T0;t++){const n=tlRank(P.prof,t);if(!P.titles.includes(n)){P.titles.push(n);got=n;}}
  if(got&&!quiet){banner('🏅 TITLE LEVEL '+T0,'New title: «'+got+'» · pick it in 📜 Journal › 🏅 Titles');log('🏅 <b>Title Level '+T0+'</b> · new title «'+esc(got)+'»');}}
{const _gx=gainXp;gainXp=function(){const L0=P.level;const r=_gx.apply(this,arguments);try{if(P.level!==L0&&tlOf(P.level)!==tlOf(L0))tlGrant(false);}catch(e){}return r;};}
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{tlGrant(true);}catch(e){}return r;};}
function tlTitlesHtml(){const T0=tlOf(P.level);const own=P.titles||[];let h=`<div class="stats">Title Level <b>TL${T0}</b> (AO's TL1-7: levels 1 / 15 / 50 / 100 / 150 / 190 / 205). Tap a title to show it under your name.</div>`;
  h+=`<div class="h4">${esc(PROFS[P.prof]?PROFS[P.prof].name:'')} ranks</div>`+[1,2,3,4,5,6,7].map(t=>{const n=tlRank(P.prof,t),have=own.includes(n);
    return `<div class="jrow${have?' done':''}"><span class="jn">${have?'🏅':'🔒'}</span><span style="flex:1"><b>TL${t}</b> · ${esc(n)} <span style="opacity:.7">· Lv ${TL_LV[t]}+</span></span>${have?`<button class="chip${P.title===n?' on':''}" data-act="tlshow" data-n="${esc(n)}">${P.title===n?'✔ Showing':'Show'}</button>`:''}</div>`;}).join('');
  const rankSet=new Set(Object.values(TL_RANK).flat());const other=own.filter(n=>!rankSet.has(n));
  if(typeof rxsTitle==='function'&&rxi().al){const n=rxsTitle();if(n!=='Unsworn')other.unshift(n);}
  if(other.length)h+=`<div class="h4" style="margin-top:8px">Other titles</div><div class="chips">${[...new Set(other)].map(n=>`<button class="chip${P.title===n?' on':''}" data-act="tlshow" data-n="${esc(n)}">«${esc(n)}»</button>`).join('')}</div>`;
  if(P.title)h+=`<button class="sbtn alt" data-act="tlshow" data-n="" style="margin-top:8px">Hide title</button>`;
  return h;}
{const _oj=openJournal;openJournal=function(tab){if(tab)jTab=tab;if(jTab!=='titles'){_oj.apply(this,arguments);const t=pbody.querySelector('.tabs');if(t)t.insertAdjacentHTML('beforeend','<button data-act="jtab" data-t="titles">🏅 Titles</button>');return;}
  jTab='story';_oj();jTab='titles';const t=pbody.querySelector('.tabs');if(t){t.querySelectorAll('button').forEach(b=>b.classList.remove('on'));t.insertAdjacentHTML('beforeend','<button data-act="jtab" data-t="titles" class="on">🏅 Titles</button>');
    while(t.nextSibling)t.nextSibling.remove();t.insertAdjacentHTML('afterend',tlTitlesHtml());}};}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='tlshow'){const n=b.dataset.n;if(!n)P.title=null;else{P.titles=P.titles||[];if(!P.titles.includes(n))P.titles.push(n);P.title=P.title===n?null:n;}save();openJournal('titles');return true;}return _s3(a,b);};}
function tlvExports(){return {TL_LV,TL_RANK,tlOf,tlRank,tlGrant,tlTitlesHtml};}
