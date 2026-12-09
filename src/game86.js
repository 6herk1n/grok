/* ================= Build DD2 (2026-12-09): AO-style nights: moonlight, a night brightness setting, target ring and mob names =================
   Nights were close to black (sun 0.12, sky light 0.28, near-black fog), so on a phone you couldn't see your own character. AO's Rubi-Ka
   nights were bluish and dim, never blind, with a gamma slider, overhead names coloured by con and a highlight on your target. So:
   - Moonlight: an applySky wrapper lifts the night light, sky light, fog/background and sky dome towards a pale blue moonlit night,
     scaled by how dark it is (1 - day), so day and dusk look exactly as before. Outdoors only (dungeons have their own lights).
   - Night setting (Menu → Graphics → 🌙 Night): Dark (the old look), Moonlit (default) or Bright. Saved on this device (NIGHT_KEY).
   - Target ring: a ring under your current target in its con colour (the same colours as the target frame), day and night, in
     dungeons too. A faint cyan ring under you fades in at night.
   - Mob names: name and level over nearby enemies in con colour (fog-free sprites, so they read in the dark), nearest NP_MAX within
     NP_R m. Setting: Off / At night (default) / Always. Sprites are built once per enemy and freed when it's removed.
   Runtime only; nothing goes into the save. */
const NIGHT_KEY='dustreach_night_v1';
const NV={mode:'moon',names:'night'};
try{const v=JSON.parse(localStorage.getItem(NIGHT_KEY)||'{}');if(['dark','moon','bright'].includes(v.mode))NV.mode=v.mode;if(['off','night','always'].includes(v.names))NV.names=v.names;}catch(e){}
function nvSave(){lsSet(NIGHT_KEY,JSON.stringify(NV));}
const NVP={moon:{sun:0.42,hemi:0.62,sunC:new THREE.Color(0xa8b8e8),hemiC:new THREE.Color(0x8a9ac8),fog:new THREE.Color(0x2c3652),fk:0.6,sky:new THREE.Color(0.3,0.34,0.52),sk:0.7},
  bright:{sun:0.62,hemi:0.88,sunC:new THREE.Color(0xc0ccf0),hemiC:new THREE.Color(0xa4b2d8),fog:new THREE.Color(0x44506e),fk:0.75,sky:new THREE.Color(0.42,0.46,0.64),sk:0.8}};
const nvTmp=new THREE.Color();
function nightK(){if(DUN)return 0;try{return clamp(1-dayInfo().day,0,1);}catch(e){return 0;}}
{const _as=applySky;applySky=function(dt){_as.apply(this,arguments);try{
  if(DUN||NV.mode==='dark')return;const p=NVP[NV.mode],n=nightK();if(n<0.01)return;
  sun.intensity=Math.max(sun.intensity,sun.intensity+(p.sun-sun.intensity)*n);sun.color.lerp(p.sunC,n*0.6);
  hemi.intensity=Math.max(hemi.intensity,hemi.intensity+(p.hemi-hemi.intensity)*n);hemi.color.lerp(p.hemiC,n*0.6);
  nvTmp.copy(colFog).lerp(p.fog,n*p.fk);scene.fog.color.copy(nvTmp);scene.background.copy(nvTmp);
  window.__sky.material.color.lerp(p.sky,n*p.sk);}catch(e){}};}
/* ---- rings ---- */
const nvRingMat=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:0,depthWrite:false,fog:false,side:THREE.DoubleSide});
const NVR={me:null,tg:null};
function nvRings(){if(NVR.me)return;const g1=new THREE.RingGeometry(0.62,0.8,40);g1.rotateX(-Math.PI/2);NVR.me=new THREE.Mesh(g1,nvRingMat(0x9fe8ff));
  const g2=new THREE.RingGeometry(0.86,1,48);g2.rotateX(-Math.PI/2);NVR.tg=new THREE.Mesh(g2,nvRingMat(0xffffff));
  NVR.me.renderOrder=NVR.tg.renderOrder=3;scene.add(NVR.me);scene.add(NVR.tg);}
function conCol(t){const d=t.lv-P.level;return d>=3?'#ff5a4a':d<=-4?'#aaaaaa':t.lv>P.level?'#ffb347':'#ffffff';}
function nvRingTick(){nvRings();const play=state==='play'&&!P.dead;const n=nightK();
  NVR.me.visible=play&&n>0.05;if(NVR.me.visible){NVR.me.position.set(P.pos.x,P.pos.y+0.12,P.pos.z);NVR.me.material.opacity=0.5*n;}
  const t=play?validTarget():null;NVR.tg.visible=!!t;if(t){const s=Math.max(0.9,(t.hitR||1)*1.15);NVR.tg.scale.set(s,1,s);NVR.tg.position.set(t.pos.x,t.pos.y+0.14,t.pos.z);
    NVR.tg.material.color.set(conCol(t));NVR.tg.material.opacity=0.75+0.2*Math.sin(T*5);}}
/* ---- mob names ---- */
const NP_R=45,NP_MAX=12;let npAcc=1;const npShown=new Set();
function npMake(e){const c=document.createElement('canvas');c.width=256;c.height=64;const tex=new THREE.CanvasTexture(c);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false}));sp.scale.set(3.2,0.8,1);sp.renderOrder=4;sp.visible=false;scene.add(sp);e._np={sp,c,tex,key:''};return e._np;}
function npDraw(e){const np=e._np||npMake(e);const col=conCol(e),txt=(e.T&&e.T.name||'Enemy')+'  '+e.lv,key=txt+col;if(np.key===key)return np;np.key=key;
  const x=np.c.getContext('2d');x.clearRect(0,0,256,64);x.font='bold 26px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=6;x.strokeStyle='rgba(0,0,0,.85)';
  let s=txt;while(x.measureText(s).width>244&&s.length>4)s=s.slice(0,-2);x.strokeText(s,128,32);x.fillStyle=col;x.fillText(s,128,32);np.tex.needsUpdate=true;return np;}
function npOn(){if(NV.names==='off'||state!=='play')return false;if(NV.names==='always')return true;return nightK()>0.5;}
function npTick(dt){npAcc+=dt;if(npAcc>=0.25){npAcc=0;const want=new Set();
    if(npOn()){const R=GFXC.lvl==='low'?30:NP_R,M=GFXC.lvl==='low'?6:NP_MAX;const L=[];
      for(const e of enemies){if(e.dead||!e.R||!e.R.g.visible)continue;const d=dist2D(e.pos,P.pos);if(d<R)L.push([d,e]);}
      L.sort((a,b)=>a[0]-b[0]);for(let i=0;i<L.length&&i<M;i++)want.add(L[i][1]);}
    for(const e of npShown)if(!want.has(e)&&e._np)e._np.sp.visible=false;npShown.clear();for(const e of want){npDraw(e).sp.visible=true;npShown.add(e);}}
  for(const e of npShown)if(e._np)e._np.sp.position.set(e.pos.x,e.pos.y+(e.h||2)+0.7,e.pos.z);}
function npFree(e){if(!e||!e._np)return;scene.remove(e._np.sp);e._np.tex.dispose();e._np.sp.material.dispose();npShown.delete(e);e._np=null;}
{const _re=removeEnemy;removeEnemy=function(e){npFree(e);return _re.apply(this,arguments);};}
{const _uw=updWorld;updWorld=function(dt){const r=_uw.apply(this,arguments);try{nvRingTick();npTick(dt);}catch(e){}return r;};}
/* ---- settings ---- */
{const _gm=gfxMenuHtml;gfxMenuHtml=function(){const b=(act,m,cur,l)=>`<button data-act="${act}" data-m="${m}" class="${cur===m?'on':''}">${l}</button>`;
  return _gm.apply(this,arguments)+`<div class="h4" style="margin-top:14px">🌙 Night</div><div class="tabs" style="margin:0">${b('nvmode','dark',NV.mode,'Dark')}${b('nvmode','moon',NV.mode,'Moonlit')}${b('nvmode','bright',NV.mode,'Bright')}</div>
  <div style="opacity:.75;font-size:12px;margin-top:4px">How bright nights are outdoors. Dark is the old look; Moonlit is like AO's Rubi-Ka nights; Bright is for playing on a phone in a dark room.</div>
  <div class="h4" style="margin-top:10px">🏷 Names over enemies</div><div class="tabs" style="margin:0">${b('nvnames','off',NV.names,'Off')}${b('nvnames','night',NV.names,'At night')}${b('nvnames','always',NV.names,'Always')}</div>
  <div style="opacity:.75;font-size:12px;margin-top:4px">Name and level over the nearest enemies, coloured like the target frame (red = much higher, orange = higher, white = even, grey = much lower). Your target always gets a ring in the same colour.</div>`;};}
{const _s3=stage3Act;stage3Act=function(a,b){if(a==='nvmode'||a==='nvnames'){const m=b.dataset.m;if(a==='nvmode'&&(NVP[m]||m==='dark'))NV.mode=m;else if(a==='nvnames'&&['off','night','always'].includes(m))NV.names=m;
  nvSave();try{applySky(0);}catch(e){}npAcc=1;openMenu();return true;}return _s3(a,b);};}
function nvExports(){return {NV,NVP,NIGHT_KEY,nightK,conCol,npTick,nvRingTick,NVR,npShown};}
