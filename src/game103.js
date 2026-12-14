/* ================= Build FA (2026-12-14, Claude): holiday events (AO holiday encounters, own names) =================
   Real-calendar events (device clock):
   - Hallowtide (20 Oct - 7 Nov): pumpkins in Halden's Rest; world boss "The Gourd-Headed Uncle" (AO Uncle Pumpkin-Head);
     enemies sometimes drop Candied Gourds (+10% XP for 30 min).
   - Frostfall (8 Dec - 6 Jan): a decorated tree in Halden's Rest; world boss "Grimsnow the Gift-Thief" (AO Skroog'd /
     Return the Stolen Gifts); enemies drop Gift Boxes that open at once (credits, ✦ writs, consumables, sometimes gear).
   - Dustreach Birthday (16-23 Nov): world boss "The Candlewick Colossus" (AO birthday world bosses), birthday cake buff.
   The world boss stands a short walk east of Halden's Rest, scales to your level, and returns 10 minutes after it falls.
   It drops an Epic piece named for the event and a pile of event treats. __dr.holOverride forces an event (tests). */
const HOL_DEF={
  hallow:{n:'Hallowtide',ic:'🎃',boss:'The Gourd-Headed Uncle',t:'mauler',col:0xff8a1a,glow:0xffb347,pre:'Hallowed',treat:'gourd'},
  frost:{n:'Frostfall',ic:'🎄',boss:'Grimsnow the Gift-Thief',t:'raider',col:0xe8f4ff,glow:0x7ad8ff,pre:'Frostgift',treat:'cocoa'},
  bday:{n:'Dustreach Birthday',ic:'🎂',boss:'The Candlewick Colossus',t:'mauler',col:0xffd25a,glow:0xff7ad8,pre:'Candlelit',treat:'cake'}};
Object.assign(CONSUM,{
  gourd:{name:'Candied Gourd',icon:'🎃',dur:1800,craftOnly:true,mods:L=>({}),price:L=>0,desc:'+10% XP for 30 min (Hallowtide)'},
  cocoa:{name:'Frostfall Cocoa',icon:'☕',dur:1800,craftOnly:true,mods:L=>({run:15,hp:10+L*3}),price:L=>0,desc:'+run speed and +health for 30 min (Frostfall)'},
  cake:{name:'Birthday Cake',icon:'🎂',dur:1800,craftOnly:true,mods:L=>({power:5,crit:2}),price:L=>0,desc:'+5% power and +2% crit for 30 min (Dustreach Birthday)'}});
const HOL={live:null,next:0,acc:0,deco:null};
function hol(){if(typeof window!=='undefined'&&window.__dr&&window.__dr.holOverride!==undefined)return window.__dr.holOverride||null;
  const d=new Date(),m=d.getMonth()+1,day=d.getDate();
  if((m===10&&day>=20)||(m===11&&day<=7))return 'hallow';if((m===12&&day>=8)||(m===1&&day<=6))return 'frost';if(m===11&&day>=16&&day<=23)return 'bday';return null;}
const HOL_AT={x:TOWN+34,z:6};
function holSpawn(k){const H=HOL_DEF[k],lv=clamp(P.level,1,MAXLVL);const e=makeElite(H.t,HOL_AT.x,HOL_AT.z,lv,H.boss,H.col,{hp:6,dmg:1.3,scale:2.2,glow:H.glow,xp:8});
  e.hol=k;e.leash=45;HOL.live=e;log(H.ic+' <b>'+esc(H.boss)+'</b> has appeared east of Halden\'s Rest!');banner(H.ic+' '+H.n.toUpperCase(),H.boss+' is east of Halden\'s Rest');}
function holTick(dt){if(state!=='play'||SIMST||SIMP)return;HOL.acc+=dt;if(HOL.acc<2)return;HOL.acc=0;const k=hol();holDeco(k);
  if(HOL.live&&(HOL.live.dead||!enemies.includes(HOL.live)))HOL.live=null;
  if(!k||DUN||FLAT||HOL.live||T<HOL.next)return;if(Math.hypot(P.pos.x-HOL_AT.x,P.pos.z-HOL_AT.z)>150)return;holSpawn(k);}
{const _up=updProfK;updProfK=function(dt){const r=_up.apply(this,arguments);try{holTick(dt);}catch(e){}return r;};}
function holGift(){const L=P.level,r=Math.random();let t;
  if(r<0.35){const c=30+L*12;P.credits+=c;t='+'+c+'¢';}else if(r<0.6){rmi().writs+=2;t='+2 ✦ writs';}
  else if(r<0.85){const k=pick(['cocoa','vigor','keen','ward','fakit']);P.consum[k]=(P.consum[k]||0)+1;t=CONSUM[k].name;}
  else{const it=genItem(L,null,Math.max(2,rollRarity(30)));if(P.inv.length<24)P.inv.push(it);else dropLoot(P.pos.x+1,P.pos.z,it);t=it.name;}
  log('🎁 <b>Gift Box</b>: '+esc(t));floatText(tmpV.set(P.pos.x,P.pos.y+2.8,P.pos.z),'🎁','xp');}
function holOnKill(e){if(SIMP||SIMST||!e||e.ally||e.guard)return;const k=hol();if(!k)return;
  if(e.hol){HOL.live=null;HOL.next=T+600;const H=HOL_DEF[k];const it=genItem(P.level,Math.random()<0.4?'weapon':pick(ASLOTS),3);it.name=H.pre+' '+it.name;it.hol=k;dropLoot(e.pos.x,e.pos.z,it);
    P.consum[H.treat]=(P.consum[H.treat]||0)+3;if(k==='frost')for(let i=0;i<3;i++)holGift();SFX.level();log(H.ic+' <b>'+esc(H.boss)+'</b> falls · '+esc(it.name)+' · 3× '+CONSUM[H.treat].name+'. Back in 10 minutes.');return;}
  if(k==='frost'&&Math.random()<0.03)holGift();
  else if(k!=='frost'&&Math.random()<0.02){const H=HOL_DEF[k];P.consum[H.treat]=(P.consum[H.treat]||0)+1;log(CONSUM[H.treat].icon+' '+CONSUM[H.treat].name);}}
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;_ke(e);if(e&&!was&&e.dead)try{holOnKill(e);}catch(x){}};}
// Candied Gourd: +10% XP while it lasts
{const _gx=gainXp;gainXp=function(v){if(v>0&&P&&(P.buffs||[]).some(b=>b.id==='c_gourd'&&b.until>T))v=Math.round(v*1.1);return _gx.call(this,v,...[].slice.call(arguments,1));};}
// decorations in Halden's Rest
function holDeco(k){if(HOL.deco&&HOL.deco.k===k)return;if(HOL.deco){scene.remove(HOL.deco.g);HOL.deco=null;}if(!k||SIMP)return;const g=new THREE.Group();
  if(k==='frost'){const y=heightAt(8,-8);part(g,geoBox,MB(0x5a3a22),8,y+0.6,-8,0.3,1.2,0.3);for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(1.6-i*0.32,1.3,8),MB(0x1f6a3a));c.position.set(8,y+1.4+i*0.75,-8);g.add(c);}
    for(let i=0;i<14;i++){const a=i*2.4,r=1.2-(i%4)*0.25;part(g,geoIco,MB([0xff4a4a,0xffd25a,0x7ad8ff,0xff7ad8][i%4]),8+Math.cos(a)*r,y+1.4+(i%4)*0.75,-8+Math.sin(a)*r,0.13,0.13,0.13);}
    part(g,geoIco,MB(0xffe08a),8,y+4.3,-8,0.28,0.28,0.28);}
  else{const pts=k==='hallow'?[[6,-6],[-6,-6],[10,4],[-10,4],[0,10]]:[[4,-4],[-4,-4]];for(const [x,z] of pts){const y=heightAt(x,z);
    const m=new THREE.Mesh(new THREE.SphereGeometry(0.45,10,8),MB(k==='hallow'?0xff8a1a:0xffd25a));m.scale.set(1.2,0.85,1.2);m.position.set(x,y+0.38,z);g.add(m);part(g,geoBox,MB(k==='hallow'?0x3a6a2a:0xff7ad8),x,y+0.82,z,0.08,0.22,0.08);}}
  scene.add(g);HOL.deco={k,g};}
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);try{const k=hol();if(k){const H=HOL_DEF[k];setTimeout(()=>{try{toast(H.ic+' '+H.n+' is on: '+H.boss+' east of Halden\'s Rest');}catch(e){}},2500);}}catch(e){}return r;};}
function holExports(){return {HOL_DEF,HOL,hol,holSpawn,holGift,holOnKill,holTick};}
