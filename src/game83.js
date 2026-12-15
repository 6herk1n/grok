/* ================= Build DA2 (2026-12-04): missions and the Conduit network on the world map, with a travel suggestion =================
   The world map (M) showed only tracked side missions. A drawMap wrapper now adds:
   - Conduit nodes: towns, outposts and dungeon gates you've linked (🌀, cyan) and ones you haven't (grey), so you can see where the
     network can drop you.
   - Every active mission: the story step (gold ★), tracked missions (already drawn by questMap) and untracked ones (dim diamond).
   - Travel suggestion for the story step and each tracked mission: walking straight there vs walking to your nearest linked node + Conduit
     to the linked node closest to the target + walking the rest (open, non-hostile nodes only). If the Conduit saves at least
     NET_SAVE m, a dashed line runs from that node to the mission with "🌀 Node · n m from there", and the map bar says which node to pick.
   Uses only existing data (CONDUIT, knownNodes, nodeOpen, qTarget, the current story step's objTarget, shown even when the story isn't tracked); nothing saved. */
const NET_SAVE=150;
function netNodes(){const kn=knownNodes();return CONDUIT.filter(n=>kn.includes(n.id)&&nodeOpen(n)&&!(typeof fzById==='function'&&fzById(n.id)&&typeof fzStance==='function'&&fzStance(fzById(n.id))==='hostile'));}
function netRoute(t){if(!t)return null;const walk=Math.hypot(t.x-P.pos.x,t.z-P.pos.z);const L=netNodes();if(L.length<2)return {walk,best:null};
  let a=null,da=1e9;for(const n of L){const d=Math.hypot(n.x-P.pos.x,n.z-P.pos.z);if(d<da){da=d;a=n;}}
  let b=null,db=1e9;for(const n of L){const d=Math.hypot(n.x-t.x,n.z-t.z);if(d<db){db=d;b=n;}}
  if(!a||!b||a===b)return {walk,best:null};const via=da+db;return {walk,via,from:a,to:b,best:walk-via>=NET_SAVE?b:null,after:db,toNode:da};}
function netTargets(){const out=[];try{const st=sto();const s=st.cur&&!DUN?objTarget(STEP[st.cur.id]):null;if(s)out.push({t:s,label:'★ Story: '+(s.label||STEP[st.cur.id].n),story:1});}catch(e){}
  for(const q of (P.quests||[])){if(q.stage==='failed')continue;let t=null;try{t=qTarget(q);}catch(e){}if(t)out.push({t,label:'📋 '+(q.title||t.label||'Mission'),track:!!q.track,q});}return out;}
// "Kill N <type>" / "Collect from <type>" story steps only pointed at an enemy already spawned near you (far camps sleep), so they had no
// location; fall back to the nearest open camp that has that enemy type (helps the HUD waypoint too).
function campWithType(types){let b=null,bd=1e9;for(const c of CAMPS){if(!campOpen(c)||!c.mix||!c.mix.some(t=>types.includes(t)))continue;const d=Math.hypot(c.x-P.pos.x,c.z-P.pos.z);if(d<bd){bd=d;b=c;}}return b;}
{const _ot=objTarget;objTarget=function(st){const r=_ot.apply(this,arguments);if(r||!st||!st.obj)return r;const o=st.obj;if(o.k!=='kill'&&o.k!=='collect')return r;
  const et=o.etype==='foe'?foeTypes():[o.etype];const c=campWithType(et);return c?{x:c.x,z:c.z,label:o.label+' · '+c.name}:r;};}
{const _dm=drawMap;drawMap=function(){_dm.apply(this,arguments);try{netDraw();}catch(e){}};}
function netDraw(){const c=mctx2,w=mapW2S;const lab=(x,z,t,col,dy)=>{const q=w(x,z);c.font='bold 12px sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.8)';c.fillStyle=col||'#fff';c.strokeText(t,q[0],q[1]+(dy==null?-14:dy));c.fillText(t,q[0],q[1]+(dy==null?-14:dy));};
  const kn=knownNodes();
  if(mapLy('conduit'))for(const n of CONDUIT){const q=w(n.x,n.z);const known=kn.includes(n.id)&&nodeOpen(n);c.strokeStyle=known?'#5ff2ff':'rgba(160,160,160,.7)';c.lineWidth=known?3:2;c.beginPath();c.arc(q[0],q[1],known?11:8,0,7);c.stroke();
    if(known){c.fillStyle='#5ff2ff';c.font='bold 11px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('🌀',q[0]+13,q[1]+11);}}
  const T0=netTargets();let tip='';
  for(const m of T0){const q=w(m.t.x,m.t.z);
    if(m.story){c.fillStyle='#ffd25a';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();for(let i=0;i<10;i++){const r=i%2?5:11,a=-Math.PI/2+i*Math.PI/5;c.lineTo(q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r);}c.closePath();c.fill();c.stroke();lab(m.t.x,m.t.z,m.label,'#ffd25a');}
    else if(!m.track&&mapLy('quest')){c.fillStyle='rgba(255,210,90,.45)';c.strokeStyle='#000';c.lineWidth=1.5;c.beginPath();c.moveTo(q[0],q[1]-7);c.lineTo(q[0]+6,q[1]);c.lineTo(q[0],q[1]+7);c.lineTo(q[0]-6,q[1]);c.closePath();c.fill();c.stroke();lab(m.t.x,m.t.z,m.label,'rgba(255,225,160,.85)');}
    if(!(m.story||m.track))continue;const r=netRoute(m.t);if(!r||!r.best)continue;
    const a=w(r.to.x,r.to.z);c.save();c.setLineDash([6,5]);c.strokeStyle='#5ff2ff';c.lineWidth=2.5;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(q[0],q[1]);c.stroke();c.restore();
    lab(r.to.x,r.to.z,'🌀 '+r.to.name+' · '+Math.round(r.after)+' m to '+(m.story?'story':'mission'),'#9ff6ff',24);
    if(!tip)tip=' · '+(m.story?'Story':'Mission')+': Conduit to '+r.to.name+' (~'+Math.round(r.via)+' m total vs '+Math.round(r.walk)+' m walking)';}
  const mi=$('#mapInfo');if(mi&&tip&&!mi.textContent.includes('Conduit to'))mi.textContent+=tip;}
function netExports(){return {netRoute,netTargets,netNodes,NET_SAVE};}
