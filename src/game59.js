/* ================= Build CO (2026-11-29): shared story credit for the team + skill point suggestions =================
   Story: when the character you play completes a story step, every roster companion on the team (not mercenaries, within 45 m, like
   the XP share) who has reached that exact step (all earlier steps done, level high enough, not done yet) gets it marked done too,
   with the step's XP (through sheetGainXp, so band caps still apply), credits and gear reward. A companion who is behind or ahead is
   left alone and the log says so. Gates read stepDone, so areas open for them as well.
   Skills: a "⭐ Suggested" card at the top of the Skills panel (recoSkills): skills that are short of a requirement on an upgrade in the
   pack, the profession's damage skill (melee/ranged from the equipped weapon, or Weave Craft), the role's skill (tank: Body
   Development, healer: Treatment, casters/support/pets: Vyre Pool, damage: Evasion), Treatment for blocked implants, and the
   attribute that feeds the damage skill most. Each row has a +N button using the normal raise action. Advice only: nothing is spent. */
function storyShare(s){if(!s||!teamActive()||inRaid())return;const got=[],skip=[];
  for(const a of comps()){if(a.merc)continue;const c=roster.chars.find(x=>x.id===a.snapId);if(!c||dist2D(a.pos,P.pos)>45)continue;
    const st=c.story&&typeof c.story==='object'?c.story:(c.story={done:[],cur:null});st.done=Array.isArray(st.done)?st.done:[];
    if(st.done.includes(s.id))continue;
    const behind=STORY.slice(0,s.i).find(x=>!st.done.includes(x.id));
    if(behind||(c.level||1)<s.lvl){skip.push(c.name+(behind?' (still on "'+behind.n+'")':' (needs level '+s.lvl+')'));continue;}
    st.done.push(s.id);if(st.cur&&st.cur.id===s.id)st.cur=null;
    const r=s.rew||{};if(r.xp)sheetGainXp(c,r.xp);if(r.cr)c.credits=(c.credits||0)+r.cr;
    if(r.gear)sheetGive(c,genItem(Math.max(1,s.lvl),r.gear==='weapon'?'weapon':'gear',2,r.gear==='weapon'?{wt:PROF_WT[c.prof]}:{fam:PROF_FAM[c.prof]}));
    got.push(c.name);}
  if(got.length){log('📜 Team story credit: <b>'+esc(got.join(', '))+'</b> also completed <b style="color:#ffd25a">'+esc(s.n)+'</b>.');TDS.dirty=true;}
  if(skip.length)log('📜 No story credit for '+esc(skip.join(', '))+': they must be on the same step.');
  if(got.length)save();}
{const _cs=completeStep;completeStep=function(){const c=sto().cur;const s=c&&STEP[c.id];_cs();try{storyShare(s);}catch(e){}};}
/* ---------- skill point suggestions ---------- */
function recoMain(){const pr=PROFS[P.prof];if(pr.dmgSkill!=='wpn')return pr.dmgSkill;const wt=P.eq&&P.eq.weapon&&P.eq.weapon.wt;
  return (typeof zWpnSk==='function'&&(zWpnSk(wt)||zPri(P.prof)))||'wpn';}
const RECO_ROLE={tank:['body','Your health pool: tanks take the hits'],healer:['treat','Heals and implant installs scale with it'],control:['pool','Energy for your Weaves'],support:['pool','Energy for your Weaves'],pet:['pool','Energy for your Weaves'],dps:['evade','Dodge more hits']};
function recoSkills(){const out=[],seen=new Set();const trainable=s=>SKILLS.includes(s)||ATTRS.includes(s);
  const room=s=>{const isA=ATTRS.includes(s);const cap=isA?attrCap(s):skillCap(s);const tb=isA?P.ab:P.sb;return Math.max(0,cap-(tb[s]||0));};
  const add=(s,why,want)=>{if(!s||seen.has(s)||!trainable(s))return;const r=room(s);if(!r)return;seen.add(s);const c=costOf(s);const n=Math.max(1,Math.min(r,want||10,Math.floor(P.sp/c)||1));out.push({s,why,n,c,afford:P.sp>=c});};
  let base=null;try{base=statsFor(P);}catch(e){}
  // 1. requirements on upgrades already in the pack
  for(const it of P.inv){if(!invcCmpable(it)||reqMet(it))continue;const v=invcVerdict(invcDiff(it,base));if(v!=='up'&&v!=='mix')continue;const m=firstMiss(it);if(!m)continue;const need=m.v-eff(m.s);
    if(need>0&&need<=25)add(m.s,'Need +'+need+' for '+it.name+(v==='up'?' (an upgrade)':''),need);}
  // 2. damage skill, 3. role skill
  const main=recoMain();add(main,'Your damage scales with '+STATN[main]);
  const rr=RECO_ROLE[ROLE[P.prof]||'dps'];if(rr)add(rr[0],rr[1]);
  // 4. treatment for blocked implants
  if(P.inv.some(it=>isImp(it)&&!reqMet(it)&&(it.req||[]).some(r=>r.s==='treat'&&eff('treat')<r.v)))add('treat','Unlocks implants in your pack');
  // 5. the attribute that feeds the damage skill most
  const tr=TRICKLE[main];if(tr){const a=Object.keys(tr).sort((x,y)=>tr[y]-tr[x])[0];add(a,'Raises '+STATN[main]+' and more');}
  return out.slice(0,5);}
function recoHtml(){const L=recoSkills();if(!L.length)return '';
  return `<div class="mis reco"><b>⭐ Suggested next</b> <span style="opacity:.75;font-size:12px">· based on your profession, weapon and the gear in your pack. Nothing is spent until you tap.</span>
    ${L.map(x=>`<div class="recorow"><span><b>${esc(STATN[x.s])}</b> <span class="cst c${x.c}">${x.c} SP</span> <span style="font-size:12px;opacity:.85">${esc(x.why)}</span></span><button class="sbtn${x.afford?'':' locked'}" data-act="raise" data-s="${x.s}" data-n="${x.n}" ${x.afford?'':'disabled'}>+${x.n}</button></div>`).join('')}</div>`;}
{const _os=openSkills;openSkills=function(){_os.apply(this,arguments);try{const h=recoHtml();if(!h)return;const sp=pbody.querySelector('.sphead');if(sp)sp.insertAdjacentHTML('afterend',h);}catch(e){}};}
(function(){if(document.getElementById('recocss'))return;const st=document.createElement('style');st.id='recocss';
  st.textContent='.reco{border-color:#ffc85a;margin:8px 0}.recorow{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:5px 0;border-top:1px solid rgba(255,255,255,.07)}.recorow:first-of-type{border-top:0}.recorow .sbtn{min-width:64px}';document.head.appendChild(st);})();
function recoExports(){return {storyShare,recoSkills,recoHtml};}
