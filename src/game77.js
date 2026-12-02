/* ============================================================
   DUSTREACH: Build DK: HD weapon models for the melee AO professions (2026-12-02, Claude)
   The weapons pack has no greatsword or heavy cleaver, so these two are built here from plain
   three.js shapes in the same flat low-poly style:
   - Oathkeeper (harm) blades show the Oathblade: a two-handed greatsword with a gold guard and a glowing fuller.
   - Siegebreaker (siege) blades show the Great Cleaver: a long hafted slab blade with a back spike.
   Same convention as hdWeapons: the weapon points along +Z with the grip at the origin.
   ============================================================ */
const DK_MAT={};
function dkMat(hex,o){const k=hex+':'+JSON.stringify(o||{});return DK_MAT[k]||(DK_MAT[k]=new THREE.MeshStandardMaterial(Object.assign({color:hex,flatShading:true,roughness:0.55,metalness:0.35},o||{})));}
function dkMesh(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.castShadow=false;m.frustumCulled=false;return m;}
// a flat outline (x = width, y = length) extruded to a thin slab, then turned so the length runs along +Z
function dkSlab(pts,thick,bevel){const s=new THREE.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:thick,bevelEnabled:!!bevel,bevelThickness:bevel||0,bevelSize:bevel||0,bevelSegments:1});
  g.translate(0,0,-thick/2);g.rotateX(Math.PI/2);return g;}
function dkCyl(r,len,z0,mat,seg){const g=new THREE.CylinderGeometry(r,r,len,seg||7);g.rotateX(Math.PI/2);return dkMesh(g,mat,0,0,z0+len/2);}
function dkOathblade(){const G=new THREE.Group(),steel=dkMat(0xb4bec8,{metalness:0.6,roughness:0.4}),gold=dkMat(0xa77a2c,{metalness:0.6,roughness:0.5}),
    leather=dkMat(0x3a2418,{metalness:0,roughness:0.9}),glow=new THREE.MeshBasicMaterial({color:0xfff1b0,toneMapped:false});
  G.add(dkMesh(new THREE.OctahedronGeometry(0.045),gold,0,0,-0.3));
  G.add(dkCyl(0.022,0.28,-0.29,leather));
  [-0.2,-0.1].forEach(z=>G.add(dkCyl(0.026,0.02,z,gold)));
  G.add(dkMesh(new THREE.BoxGeometry(0.36,0.05,0.055),gold,0,0,0.035));
  [-1,1].forEach(sx=>G.add(dkMesh(new THREE.OctahedronGeometry(0.03),gold,sx*0.19,0,0.05)));
  G.add(dkMesh(new THREE.BoxGeometry(0.1,0.07,0.07),gold,0,0,0.085));
  G.add(dkMesh(dkSlab([[-0.06,0],[0.06,0],[0.05,0.92],[0,1.08],[-0.05,0.92]],0.018,0.004),steel,0,0,0.1));
  // glowing fuller on both faces
  [-1,1].forEach(sy=>G.add(dkMesh(new THREE.BoxGeometry(0.016,0.004,0.78),glow,0,sy*0.012,0.52)));
  return G;}
function dkCleaver(){const G=new THREE.Group(),steel=dkMat(0x8f979f,{metalness:0.55,roughness:0.45}),edge=dkMat(0xd6dde4,{metalness:0.7,roughness:0.3}),
    wood=dkMat(0x3b2416,{metalness:0,roughness:0.85}),iron=dkMat(0x2c2c30,{metalness:0.6,roughness:0.5});
  G.add(dkCyl(0.027,1.32,-0.34,wood));
  G.add(dkMesh(new THREE.OctahedronGeometry(0.04),iron,0,0,-0.36));
  [-0.14,0.18,0.5].forEach(z=>G.add(dkCyl(0.032,0.035,z,iron)));
  // the slab: hangs off one side of the haft, angled chopping edge
  G.add(dkMesh(dkSlab([[0.02,0.58],[0.3,0.62],[0.38,0.78],[0.36,1.0],[0.02,1.0]],0.032,0.006),steel,0,0,0));
  G.add(dkMesh(dkSlab([[0.3,0.62],[0.38,0.78],[0.36,1.0],[0.33,1.0],[0.35,0.78],[0.28,0.64]],0.036),edge,0,0,0));
  G.add(dkMesh(new THREE.BoxGeometry(0.06,0.05,0.44),iron,0.02,0,0.79));
  // back spike and top spike
  {const g=new THREE.ConeGeometry(0.035,0.16,5);g.rotateZ(Math.PI/2);G.add(dkMesh(g,iron,-0.09,0,0.82));}
  {const g=new THREE.ConeGeometry(0.03,0.12,5);g.rotateX(Math.PI/2);G.add(dkMesh(g,iron,0,0,1.04));}
  return G;}
const DK_HDW={harm:{blade:'oathblade'},siege:{blade:'cleaver'}};
{const _hw=hdWeapons;hdWeapons=function(){const o=_hw.apply(this,arguments);try{o.oathblade=dkOathblade();o.cleaver=dkCleaver();}catch(e){}return o;};}
{const _hg=hdSyncGun;hdSyncGun=function(H){const w=P.eq&&P.eq.weapon,m=w&&DK_HDW[P.prof],k=m&&m[w.wt];
  if(!k||!HD.wpn||!HD.wpn[k])return _hg.apply(this,arguments);
  // a different model under the same weapon type: drop the cached one so the swap shows
  if(H.gun&&H.gun.userData.wt===w.wt&&H.gun.userData.dk!==k){H.gun.parent&&H.gun.parent.remove(H.gun);H.gun=null;}
  const keep=HD.wpn[w.wt];HD.wpn[w.wt]=HD.wpn[k];try{const r=_hg.apply(this,arguments);if(H.gun)H.gun.userData.dk=k;return r;}finally{HD.wpn[w.wt]=keep;}};}
function dkExports(){return {DK_HDW,dkOathblade,dkCleaver};}
