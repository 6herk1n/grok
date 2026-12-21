/* ================= Build FS (2026-12-21, Claude): alien XP bar, the Umbral Reach map =================
   - AXP bar: a third bar under the XP bar for Legion levels (game73, AO's alien levels): level, % and, at the cap, the character level
     that opens the next one. Shown from level 5. Tap it for the 👾 Legion panel.
   - Reach map (`openReachMap`; M, or any waystone): the zone's ground, landmarks, camps you have been near, bosses, services and
     waystones, with travel buttons for the ones you have woken. `dunMini` also draws the services on the minimap. */
const AXB={el:null,acc:0};
function axpHud(){if(!AXB.el){const pf=$('#pframe'),un=$('#unsaved');if(!pf||!un)return;const b=document.createElement('div');b.className='bar axp';b.id='axpBar';b.title='Alien XP (Legion level)';b.innerHTML='<i></i><span></span>';pf.insertBefore(b,un);
    b.addEventListener('click',()=>{if(state==='play')openLegion('ov');});AXB.el=b;}
  const on=state==='play'&&P.level>=LEG_GATE[0];AXB.el.style.display=on?'':'none';if(!on)return;const L=legi(),cap=legCap(),max=L.lv>=LEG_MAX,need=legNeed(L.lv);
  const capped=!max&&L.lv>=cap,pc=max?100:Math.floor(L.xp/need*1000)/10,free=legPts()-legUsed();
  setBar(AXB.el,max?1:L.xp,max?1:need,'👾 '+L.lv+'/'+LEG_MAX+' · '+(max?'MAX':capped?'next at Lv '+LEG_GATE[L.lv]:pc+'% AXP')+(free>0?' · '+free+' ★':''));AXB.el.classList.toggle('capped',capped);}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);AXB.acc+=dt;if(AXB.acc>=0.3){AXB.acc=0;try{axpHud();}catch(e){}}return r;};}
(function(){const st=document.createElement('style');st.textContent=`.bar.axp{height:13px;cursor:pointer;pointer-events:auto}.bar.axp i{background:linear-gradient(180deg,#d29bff,#7a35c8)}.bar.axp span{font-size:9px;line-height:12px}
.bar.axp.capped i{background:repeating-linear-gradient(135deg,#c88aff 0 6px,#7a35c8 6px 12px)}`;document.head.appendChild(st);})();
/* ---------- the zone map ---------- */
const RXM_SV=()=>{const L=RX_LAY,Z=RXZ[DUN.reach],R=rxi();return [[L.sanct,'🏠','Sanctuary'],[L.garden,R.keys[Z.id]?'🌳':'🔒','Garden'],[L.keyg,'🗝️',Z.keyg.name],[L.dyna[0],'💀',Z.dynas[0].name],[L.dyna[1],'💀',Z.dynas[1].name],[L.door,'🚪',Z.dun.name]].concat(Z.id==='pyre'?[[MAW_GATE,'🕳','The Maw']]:[]);};
function openReachMap(){const d=DUN;if(!d||!d.reach)return;if(panelOpen==='rxmap'){closePanel();return;}const Z=RXZ[d.reach];
  const wb=(i,n,ok)=>`<button class="sbtn${ok?'':' locked'}" data-act="rxwarp" data-i="${i}" style="margin:3px">${n}${ok?'':' (asleep)'}</button>`;
  openPanel('🗺 '+Z.name.toUpperCase(),`<div style="text-align:center"><canvas id="rxMapC" width="760" height="760" style="width:100%;max-width:62vh;border-radius:10px"></canvas></div>
    <div style="text-align:center">${wb(-1,'🏠 Sanctuary',true)}${RX_LAY.way.map((q,i)=>wb(i,'🗿 Waystone '+(i+1),rxWay(Z.id,i))).join('')}</div>
    <div class="stats">Levels climb from ${Z.lv[0]} in the south to ${Z.lv[1]} in the north. <b style="color:#ff8a6a">●</b> camp · <b style="color:#ffd25a">●</b> led by an Elder · <b style="color:#c88aff">●</b> Legion landing camp (AXP) · hollow: cleared. Walk up to a waystone once to wake it.</div>`,'rxmap');
  const cv=document.getElementById('rxMapC');if(!cv)return;const c=cv.getContext('2d'),W=760,k=W/RX_SIZE,X=x=>(x+RX_H)*k,Y=z=>(z+RX_H)*k,st=8;
  const c1=new THREE.Color(Z.pal.g1),c2=new THREE.Color(Z.pal.g2),q=new THREE.Color();
  for(let y=0;y<W;y+=st)for(let x=0;x<W;x+=st){const h=d.hAt((x+4)/k-RX_H,(y+4)/k-RX_H),f=clamp(0.5+h/Math.max(8,Z.hf.amp*1.6),0,1);q.copy(c1).lerp(c2,f).multiplyScalar(0.75+0.7*f);c.fillStyle='#'+q.getHexString();c.fillRect(x,y,st,st);}
  for(const s of d.rxCamps){if(s.pat)continue;c.beginPath();c.arc(X(s.x),Y(s.z),s.mk!=null?6:4.5,0,7);c.lineWidth=2;const col=s.leg?'#c88aff':s.el?'#ffd25a':'#ff8a6a';const n=s.on?rxAlive(s).length:s.resp&&T<s.resp?s.live:s.n;c.strokeStyle=col;c.fillStyle=col;n?c.fill():c.stroke();}
  c.textAlign='center';c.textBaseline='middle';const txt=(t,x,y,f,col)=>{c.font=f;c.lineWidth=3.5;c.strokeStyle='#000';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);};
  RX_LAY.marks.forEach((m,i)=>txt(RX_MARKS[Z.id][i],clamp(X(m.x),80,W-80),Y(m.z)-15,'italic 15px sans-serif','#fff2c8'));
  for(const [p,ic,n] of RXM_SV()){txt(ic,X(p.x),Y(p.z),'22px sans-serif','#fff');txt(n,clamp(X(p.x),90,W-90),Y(p.z)+20,'13px sans-serif','#dfe8ff');}
  RX_LAY.way.forEach((p,i)=>{c.globalAlpha=rxWay(Z.id,i)?1:0.55;txt('🗿',X(p.x),Y(p.z),'20px sans-serif','#fff');txt(String(i+1),X(p.x)+15,Y(p.z)+4,'bold 14px sans-serif','#7ff6ff');c.globalAlpha=1;});
  c.save();c.translate(X(P.pos.x),Y(P.pos.z));c.rotate(-P.rotY+Math.PI);c.fillStyle='#7ff6ff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(0,-11);c.lineTo(8,9);c.lineTo(0,4);c.lineTo(-8,9);c.closePath();c.fill();c.stroke();c.restore();}
{const _om=openMap;openMap=function(){if(state==='play'&&DUN&&DUN.reach){openReachMap();return;}return _om.apply(this,arguments);};}
{const _sa=stage3Act;stage3Act=function(a,b){if(a==='rxwarp'){const i=+b.dataset.i;if(i>=0&&!rxWay(DUN&&DUN.reach,i)){warn('Walk up to that waystone once to wake it');return true;}if(rxWarp(i))closePanel();return true;}return _sa.apply(this,arguments);};}
{const _dm=dunMini;dunMini=function(c,tf,sc){const r=_dm.apply(this,arguments);if(!DUN||!DUN.reach)return r;c.save();c.textAlign='center';c.textBaseline='middle';c.font='17px sans-serif';c.fillStyle='#fff';
  for(const [p,ic] of RXM_SV().concat(RX_LAY.way.map(q=>[q,'🗿'])))if(Math.hypot(p.x-P.pos.x,p.z-P.pos.z)<110){const q=tf(p.x,p.z);c.fillText(ic,q[0],q[1]);}c.restore();return r;};}
function fsExports(){return {axpHud,openReachMap,AXB,xpMig};}
