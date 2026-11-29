(function(){
// ===== STATE, CONSTANTS AND DOM REFERENCES =====
var el=document.getElementById('arcade'),cv=document.getElementById('gc'),c=cv.getContext('2d'),R=Math;
var HL={x:50,y:260},HR={x:750,y:260},rimZ=112,G=900,net=0,rimShake=0,zoom=0,cr=document.createElement('canvas');cr.width=800;cr.height=108;
var TEAMS=[['Magic','#0077c0','#111'],['76ers','#c8102e','#1d428a'],['Celtics','#007a33','#fff'],['Knicks','#f58426','#006bb6'],['Rockets','#ce1141','#c4ced4'],['Bulls','#b3101f','#111'],['Lakers','#552583','#fdb927']];
var sel=document.getElementById('gopp'),gst=document.getElementById('gstart'),gstat=document.getElementById('gstat'),garena=document.getElementById('garena'),gmute=document.getElementById('gmute');
var unl=false;try{unl=localStorage.getItem('hpn-ship')=='1'}catch(e){}
TEAMS.forEach(function(t,i){var o=document.createElement('option');o.value=i;o.textContent=(i+1)+'. '+t[0]+(i==6?' (boss)':'');sel.appendChild(o)});
var K={},TK={},TS={x:0,y:0,t:0},prev={a:0,b:0,s:0,st:0};
var heat=0,shards=[],trail=[],shake=0,brk=0,flash=0,arena=0,snd=true,AC=null,newUnl=false,P=[],ball={x:0,y:0,z:0,vx:0,vy:0,vz:0,st:'held',h:null},score=[0,0],tl=150,ot=false,state='menu',lvl=0,D=0,ctl=1,msg='',mt=0,tm=0,padMode='',winner=-1,wait=0,conc=0;

// ===== HELPERS =====
function clamp(v,a,b){return v<a?a:v>b?b:v}
function dist(a,b){return R.hypot(a.x-b.x,a.y-b.y)}
function lerp(a,b,u){return a+(b-a)*u}
function say(t){msg=t;mt=1.2}
function nearestOf(T,pt){var b=null,bd=1e9;P.forEach(function(q){if(q.t==T){var d=dist(q,pt);if(d<bd){bd=d;b=q}}});return b}
function holderP(){return ball.h||((ball.st=='pass'||ball.st=='lob')?ball.pby:ball.st=='shot'?ball.by:null)}
function nearD(p){var m=1e9;P.forEach(function(q){if(q.t!=p.t)m=R.min(m,dist(p,q))});return m}
function bestMate(p){var att=p.t?HL:HR,b=null,bd=1e9;P.forEach(function(q){if(q.t==p.t&&q!==p&&nearD(q)>60){var d=dist(q,att);if(d<bd){bd=d;b=q}}});return b}
function pick(p,ax,ay){var dx=ax,dy=ay;if(R.hypot(dx,dy)<.3){dx=R.cos(p.face);dy=R.sin(p.face)}var b=null,bs=-9;
 P.forEach(function(q){if(q.t==p.t&&q!==p){var vx=q.x-p.x,vy=q.y-p.y,l=R.hypot(vx,vy)||1,s=(vx*dx+vy*dy)/l-l/700;if(s>bs){bs=s;b=q}}});return b}

// ===== AUDIO AND VISUAL EFFECTS =====
function tone(f,d,ty,sl,v){if(!snd||!AC)return;try{var o=AC.createOscillator(),g=AC.createGain(),n=AC.currentTime;o.type=ty||'square';o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(sl,n+d);g.gain.setValueAtTime(v||.05,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(n+d)}catch(e){}}
function scream(l){var n=R.min(l,6);tone(480+n*70,.3+n*.07,'sawtooth',1000+n*220,.05);if(n>=2)tone(360+n*50,.35+n*.07,'square',800+n*160,.035)}
function shatter(){var S=sc(HR.y),bx=HR.x+24,ry=HR.y-rimZ*S;for(var i=0;i<50;i++)shards.push({x:bx+R.random()*8,y:ry-52*S+R.random()*78*S,vx:-(30+R.random()*260),vy:-160+R.random()*280,l:1+R.random(),s:2+R.random()*5});shake=.6;brk=1;tone(130,.5,'sawtooth',35,.09)}
function fx(dt){if(shake>0)shake=R.max(0,shake-dt);if(flash>0)flash=R.max(0,flash-dt*2);net=R.max(0,net-dt*1.4);rimShake=R.max(0,rimShake-dt*2.5);zoom=R.max(0,zoom-dt*1.6);
 shards=shards.filter(function(s){s.l-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=500*dt;return s.l>0});trail=trail.filter(function(t){t.l-=dt;return t.l>0})}
function fxDraw(){shards.forEach(function(s){c.fillStyle='rgba(200,240,255,'+R.min(1,s.l)+')';c.fillRect(s.x,s.y,s.s,s.s)});
 trail.forEach(function(t){c.globalAlpha=R.min(1,t.l*1.5);c.fillStyle='#1f3bd8';c.beginPath();c.ellipse(t.x,t.y-30,12,28,0,0,7);c.fill();c.globalAlpha=1})}
function saucer(){var g=c.createLinearGradient(0,58,0,420);g.addColorStop(0,'rgba(140,220,255,.35)');g.addColorStop(1,'rgba(140,220,255,.04)');c.fillStyle=g;c.beginPath();c.moveTo(330,62);c.lineTo(470,62);c.lineTo(640,420);c.lineTo(160,420);c.closePath();c.fill();
 c.fillStyle='#39436e';c.beginPath();c.ellipse(400,58,200,28,0,0,7);c.fill();c.fillStyle='rgba(111,168,255,.85)';c.beginPath();c.ellipse(400,46,85,34,0,R.PI,0);c.fill();
 for(var i=0;i<9;i++){var a=i/8;c.fillStyle=(R.floor(tm*4)+i)%2?'#ffd23f':'#7ff0ff';c.beginPath();c.arc(210+a*380,58+R.sin(a*R.PI)*15,4,0,7);c.fill()}
 if(flash>0){c.fillStyle='rgba(180,220,255,'+flash*.5+')';c.fillRect(0,32,800,418)}}

// ===== GAME SETUP AND FLOW =====
function mk(t,i){
 var C=[{n:'Pitts',u:99,sp:150,sh:.8,r:15,h:'#f2c14e',hh:92},{n:'Steele',u:13,sp:192,sh:.62,r:12,h:'#3b2a1a',hh:70},{n:'Adams',u:69,sp:170,sh:.86,r:13,h:'#2a1a12',hh:76}];
 var skin=['#8d5524','#c68642','#f1c27d'];
 var p={t:t,i:i,x:0,y:0,z:0,jt:0,jh:1,st:1,cd:0,cd2:0,blk:0,hold:0,face:t?3.14:0,passReq:null,scd:0,scm:1,stun:0,oop:0,rim:false,ph:0,spd:0,pose:'',shot:null,dk:null};
 if(t==0){var o=C[i];p.n=o.n;p.u=o.u;p.sp=o.sp;p.sh=o.sh;p.r=o.r;p.h=o.h;p.hh=o.hh;p.col='#f7f7fb';p.trim='#d3223a';p.skin='#f0b58a'}
 else{var T=TEAMS[lvl];p.u=[7,23,45][i];p.n='#'+p.u;p.sp=(i==1?172:150)*(.9+.16*D);p.sh=.55+.25*D+(i==2?.1:0);p.r=[13,12,15][i];p.hh=[80,72,90][i];p.h='#1a1a1a';p.col=T[1];p.trim=T[2];p.skin=skin[i]}
 return p}
function setHolder(p){ball.h=p;ball.st='held';p.hold=0;p.imm=1.2;p.passReq=null;ball.x=p.x;ball.y=p.y;ball.z=20;
 if(p.t==0)ctl=p.i;else{var b=0,bd=1e9;for(var i=0;i<3;i++){var d=dist(P[i],p);if(d<bd){bd=d;b=i}}ctl=b}}
function formation(poss){var ys=[170,260,350];
 P.forEach(function(p){if(p.t==0){p.x=[250,200,250][p.i]}else{p.x=[550,600,550][p.i]}p.y=ys[p.i];p.z=0;p.jt=0;p.cd=0;p.hold=0;p.blk=0;p.stun=0;p.oop=0;p.rim=false;p.shot=null;p.dk=null;p.pose=''});brk=0;
 setHolder(poss==0?P[1]:P[4])}
function setup(){P=[];for(var i=0;i<3;i++)P.push(mk(0,i));for(i=0;i<3;i++)P.push(mk(1,i));formation(0)}
function startGame(){lvl=+sel.value;D=lvl/6;arena=+garena.value;buildCrowd();if(touchOn&&coarse)setFs(true);heat=0;shards=[];trail=[];newUnl=false;if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.resume)AC.resume();setup();score=[0,0];tl=150;ot=false;winner=-1;state='play';say('TIP OFF!');gst.textContent='Restart'}
function finish(){state='over';winner=score[0]>score[1]?0:1;if(winner==0&&lvl==6&&!unl){unl=true;newUnl=true;try{localStorage.setItem('hpn-ship','1')}catch(e){}setArena()}if(winner==0&&lvl<6)sel.value=lvl+1;gst.textContent=winner==0&&lvl<6?'Next opponent':'Rematch'}
function setArena(){garena.options[1].disabled=!unl;garena.options[1].textContent=unl?'Spaceship arena':'Spaceship arena (beat the Lakers to unlock)'}
function scored(t,pts,dunk,by,oop){score[t]+=pts;var tx=dunk?'DUNK! +'+pts:pts==3?'FROM DOWNTOWN! +3':'BUCKET! +'+pts;
 if(oop)tx='ALLEY-OOP! +'+pts;
 if(t==0&&by&&by.u==69){heat++;scream(heat);tx=heat==1?'WHOO! +'+pts:heat==2?'WHOOOO!! HEAT x2':heat==3?'ON FIRE!! WHOOOOO!!!':'AAAAAAHHH!!! HEAT x'+heat}
 else tone(700,.12,'square',900,.04);
 if(dunk&&by&&t==0&&by.u==99){shatter();tx=oop?'ALLEY-OOP SHATTER! +'+pts:'BACKBOARD SHATTERED! +'+pts}
 say(tx);buzz(40);if(arena==1)flash=1;
 if(ot||score[t]>=21){finish();return}state='scored';wait=1.4;conc=1-t}

// ===== PLAYER ACTIONS (shoot, pass, steal, special moves) =====
function pass(p,q){if(!q||p.shot||p.dk)return;var att=p.t?HL:HR,dq=dist(q,att);ball.h=null;ball.pby=p;ball.rx=q;p.cd=.35;
 if(p.t==0&&p.u==13&&dq<260&&dq>40){ball.st='lob';ball.lt=0;ball.sx=ball.x;ball.sy=ball.y;ball.sz0=ball.z;ball.tx=att.x;ball.ty=att.y;q.oop=1.2;say('ALLEY-OOP!');tone(500,.4,'sine',900,.05)}
 else{ball.st='pass';ball.z=24}}
function steal(q){var h=ball.h;if(h){h.cd=.5;h.shot=h.dk=null;h.z=0;h.pose=''}setHolder(q);say(q.t?'STOLEN!':'STEAL!')}
function blockedBy(p){var b=false;P.forEach(function(q){if(q.t!=p.t&&dist(q,p)<58){var ch=q.blk>0?.55:.07+(q.t?D*.1:0);if(R.random()<ch)b=true}});return b}
function shoot(p){if(p.shot||p.dk||ball.h!==p)return;var att=p.t?HL:HR,d=dist(p,att);
 if(d<115)p.dk={t:0,T:.8,sx:p.x,sy:p.y,oop:0,bl:blockedBy(p)};else p.shot={t:0,T:.46,rel:0}}
function bpos(p){var dA=R.cos(p.face)<0?-1:1,H=p.hh;
 if(p.dk)return [p.x+dA*H*.34,p.y,p.z+H*1.22];
 if(p.shot){var u=R.min(1,p.shot.t/(p.shot.T*.62));return [p.x+dA*H*.2,p.y,p.z+H*(.62+.62*u)]}
 return [p.x+dA*H*.3,p.y+2,R.abs(R.sin(tm*9+p.i))*H*.4+5]}
function release(p){var att=p.t?HL:HR,b=bpos(p),d=dist(p,att),pr=0;
 P.forEach(function(q){if(q.t!=p.t){var dd=dist(q,p);if(dd<70)pr=R.max(pr,1-dd/70)}});
 var pm=clamp(1.02-d/620,.12,.92)*(.5+p.sh*.5);pm=clamp(pm*(p.t?.78+.2*D:1)-pr*.18,.05,.97);if(p.t==0&&p.u==69)pm=clamp(pm+R.min(heat,4)*.04+(heat>=3?.12:0),.05,.97);
 var bl=blockedBy(p);ball.h=null;ball.by=p;ball.att=att;ball.pts=d>235?3:2;ball.make=!bl&&R.random()<pm;
 var a=R.random()*6.28,off=ball.make?R.random()*4:19+R.random()*10,tx=att.x+R.cos(a)*off,ty=att.y+R.sin(a)*off,T=.55+d/1200;
 ball.x=b[0];ball.y=b[1];ball.z=b[2];ball.vx=(tx-ball.x)/T;ball.vy=(ty-ball.y)/T;ball.vz=(rimZ-ball.z+.5*G*T*T)/T;ball.st='shot';p.cd=.5;
 if(bl){ball.st='loose';ball.vx=(p.t?1:-1)*(120+R.random()*80);ball.vy=(R.random()-.5)*200;ball.vz=240;say('BLOCKED!');if(p.t==0&&p.u==69)heat=0}}
function slam(p,k){var att=p.t?HL:HR;ball.h=null;ball.st='loose';
 if(k.bl){ball.x=p.x;ball.y=p.y;ball.z=p.z+p.hh*1.2;ball.vx=(p.t?1:-1)*200;ball.vy=(R.random()-.5)*160;ball.vz=200;say('REJECTED!');return}
 ball.x=att.x;ball.y=att.y;ball.z=rimZ+10;ball.vx=ball.vy=0;ball.vz=-300;net=1;rimShake=1;zoom=.7;scored(p.t,2,true,p,!!k.oop)}
function seq(p,dt){var att=p.t?HL:HR,dA=att.x>400?1:-1;
 if(p.shot){var s=p.shot,u;s.t+=dt;u=s.t/s.T;p.z=R.sin(R.PI*R.min(1,u))*26;p.face=dA>0?0:R.PI;p.pose='shoot';
  if(!s.rel&&u>=.62){s.rel=1;if(ball.h===p)release(p)}
  if(u>=1){p.shot=null;p.z=0;p.pose=''}}
 else if(p.dk){var k=p.dk,e,jz=R.max(22,rimZ+14-1.22*p.hh),u2;k.t+=dt;u2=k.t/k.T;e=R.min(1,u2/.5);
  p.x=lerp(k.sx,att.x-dA*30,e*e*(3-2*e));p.y=lerp(k.sy,att.y,e);p.z=jz*R.sin(R.PI*R.min(1,u2));p.face=dA>0?0:R.PI;p.pose='dunk';
  if(!k.sl&&u2>=.5&&(!k.oop||ball.h===p)){k.sl=1;slam(p,k)}
  if(u2>=1){p.dk=null;p.z=0;p.pose=''}}
 else p.pose=p.blk>0?'block':''}
function special(p,inp){if(p.scd>0)return;var att=HR;
 if(p.u==13){var dx=inp.ax,dy=inp.ay;if(R.hypot(dx,dy)<.3){dx=R.cos(p.face);dy=R.sin(p.face)}var l=R.hypot(dx,dy)||1;dx/=l;dy/=l;var ox=p.x,oy=p.y;
  for(var i=0;i<4;i++)trail.push({x:ox+dx*i*24,y:oy+dy*i*24,l:.25+i*.05});
  p.x=clamp(p.x+dx*95,22,778);p.y=clamp(p.y+dy*95,46,418);p.face=R.atan2(dy,dx);p.scm=p.scd=3;
  P.forEach(function(q){if(q.t!=p.t&&(dist(q,{x:ox,y:oy})<80||dist(q,p)<80))q.stun=1});say('ANKLES BROKEN!');tone(700,.2,'triangle',250,.05)}
 else if(p.u==99){if(ball.h===p&&dist(p,att)<300){p.rim=true;p.scm=p.scd=4;say('RIM RUN!');tone(200,.3,'sawtooth',500,.05)}}
 else{heat=R.min(6,heat+1);scream(heat);P.forEach(function(q){if(q.t!=p.t&&dist(q,p)<130)q.stun=.7});p.scm=p.scd=7;say('WHOOOOO!')}}

// ===== MOVEMENT AND AI =====
function mv(p,dx,dy,boost,dt){var m=R.hypot(dx,dy);if(m>1){dx/=m;dy/=m;m=1}
 var go=m>.05,sp=p.sp*(boost&&go&&p.st>0?1.5:1)*(ball.h===p?.93:1);
 if(boost&&go&&p.st>0)p.st=R.max(0,p.st-dt*.35);else p.st=R.min(1,p.st+dt*.22);
 p.x=clamp(p.x+dx*sp*dt,22,778);p.y=clamp(p.y+dy*sp*dt,104,418);if(go)p.face=R.atan2(dy,dx)}
function goTo(p,tx,ty,bo,dt){var dx=tx-p.x,dy=ty-p.y,d=R.hypot(dx,dy);if(d<7)return;var f=p.t?(.9+.16*D):1;mv(p,dx/d*f,dy/d*f,bo,dt)}
function ai(p,dt){if(p.stun>0||p.shot||p.dk)return;if(p.oop>0){p.oop-=dt;goTo(p,ball.tx,ball.ty,true,dt);return}var T=p.t,att=T?HL:HR,own=T?HR:HL,dir=T?1:-1,hp=holderP(),hT=hp?hp.t:-1,tx=p.x,ty=p.y,bo=false;
 if(ball.h===p){p.hold+=dt;var d=dist(p,att);tx=att.x+dir*34;ty=att.y+R.sin(tm*2.2+p.i)*70;bo=d>150;
  if(p.passReq&&p.hold>.3){pass(p,p.passReq);return}
  if((d<(T?150+D*50:170)&&p.hold>.4||p.hold>2.3)&&R.random()<.07){shoot(p);return}
  if(nearD(p)<38&&p.hold>.5&&R.random()<.02){var m=bestMate(p);if(m){pass(p,m);return}}}
 else if(ball.st=='pass'&&ball.rx===p){tx=ball.x;ty=ball.y;bo=true}
 else if(hT==T){tx=att.x+dir*[170,170,260][p.i]+R.sin(tm+p.i)*20;ty=att.y+[-110,110,0][p.i]+R.cos(tm*1.3+p.i)*20}
 else if(hT==1-T){var man=P[(1-T)*3+p.i];tx=man.x+(own.x-man.x)*.22;ty=man.y+(own.y-man.y)*.22;
  if(nearestOf(T,hp)===p){tx=hp.x;ty=hp.y;bo=true;if(ball.h&&!hp.shot&&!hp.dk&&!(hp.imm>0)&&dist(p,hp)<28&&p.cd2<=0){p.cd2=1.1;if(R.random()<(T?.05+.1*D:.1)*(hp.spd>150?.5:1))steal(p)}}}
 else{if(nearestOf(T,ball)===p){tx=ball.x;ty=ball.y;bo=true}else{tx=ball.x+dir*60*(p.i-1);ty=ball.y+(p.i-1)*90}}
 goTo(p,tx,ty,bo,dt)}

// ===== BALL PHYSICS =====
function updBall(dt,pk){
 if(ball.st=='held'&&ball.h){var b=bpos(ball.h);ball.x=b[0];ball.y=b[1];ball.z=b[2]}
 else if(ball.st=='shot'){var pz=ball.z,at=ball.att;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;ball.z+=ball.vz*dt;ball.vz-=G*dt;
  if(ball.vz<0&&pz>rimZ&&ball.z<=rimZ){var dd=R.hypot(ball.x-at.x,ball.y-at.y);
   if(ball.make&&dd<17){ball.st='loose';ball.vx*=.15;ball.vy*=.15;ball.vz=-140;net=1;scored(ball.by.t,ball.pts,false,ball.by,false)}
   else if(dd<36){rimShake=.7;ball.st='loose';var l=dd||1;ball.vx=(ball.x-at.x)/l*(90+R.random()*70);ball.vy=(ball.y-at.y)/l*(90+R.random()*70);ball.vz=200;if(ball.by.t==0&&ball.by.u==69)heat=0;tone(170,.15,'square',80,.06)}}
  if(ball.z<=0&&ball.st=='shot'){ball.z=0;ball.st='loose';ball.vx=ball.vy=ball.vz=0;if(ball.by.t==0&&ball.by.u==69)heat=0}}
 else if(ball.st=='lob'){ball.lt+=dt/.9;var u=R.min(1,ball.lt),q=ball.rx;ball.x=lerp(ball.sx,ball.tx,u);ball.y=lerp(ball.sy,ball.ty,u);ball.z=lerp(ball.sz0,rimZ+22,u)+70*4*u*(1-u);
  if(!q.dk&&ball.lt>=.45)q.dk={t:0,T:1,sx:q.x,sy:q.y,oop:1,bl:false};
  if(u>=1){q.oop=0;if(q.dk){ball.h=q;ball.st='held'}else{ball.st='loose';ball.vx=-60;ball.vy=0;ball.vz=0;say('OOP... MISSED')}}}
 else if(ball.st=='pass'){var q=ball.rx,dx=q.x-ball.x,dy=q.y-ball.y,d=R.hypot(dx,dy);
  if(d<q.r+8){setHolder(q);return}
  ball.x+=dx/d*560*dt;ball.y+=dy/d*560*dt;ball.z=24;
  P.forEach(function(o){if(o.t!=ball.pby.t&&dist(o,ball)<13&&R.random()<.018&&ball.st=='pass')steal(o)})}
 else if(ball.st=='loose'){ball.x=clamp(ball.x+ball.vx*dt,22,778);ball.y=clamp(ball.y+ball.vy*dt,104,418);ball.vz-=G*dt;ball.z+=ball.vz*dt;
  if(ball.z<=0){ball.z=0;ball.vz=ball.vz<-90?-ball.vz*.45:0}ball.vx*=.985;ball.vy*=.985;
  if(pk&&ball.z<28)for(var i=0;i<6;i++){var p=P[i];if(p.cd<=0&&dist(p,ball)<p.r+10){setHolder(p);break}}}}
// ===== INPUT (keyboard, gamepad, touch) =====
function readInput(){var ax=0,ay=0,a=0,b=0,t=0,s=0,st=0,x=0;
 if(K.ArrowLeft||K.KeyA)ax--;if(K.ArrowRight||K.KeyD)ax++;if(K.ArrowUp||K.KeyW)ay--;if(K.ArrowDown||K.KeyS)ay++;
 a=K.Space?1:0;b=(K.KeyZ||K.KeyJ)?1:0;t=(K.KeyX||K.KeyK||K.ShiftLeft||K.ShiftRight)?1:0;s=(K.KeyQ||K.KeyE||K.Tab)?1:0;st=K.Enter?1:0;x=(K.KeyC||K.KeyV)?1:0;
 if(TS.x||TS.y){ax=TS.x;ay=TS.y}t|=TS.t?1:0;a|=TK.a?1:0;b|=TK.b?1:0;t|=TK.t?1:0;s|=TK.s?1:0;x|=TK.x?1:0;
 var gps=navigator.getGamepads?navigator.getGamepads():[],gp=null;
 for(var i=0;i<gps.length;i++)if(gps[i]&&gps[i].connected){gp=gps[i];break}
 var pm='';
 if(gp){var std=gp.mapping=='standard',gx=gp.axes[0]||0,gy=gp.axes[1]||0;var B=function(k){return gp.buttons[k]&&gp.buttons[k].pressed?1:0};
  if(R.hypot(gx,gy)<.22){gx=0;gy=0}
  if(std){pm='xbox';if(B(14))gx=-1;if(B(15))gx=1;if(B(12))gy=-1;if(B(13))gy=1;a|=B(0);b|=B(2);t|=B(1)|B(7);x|=B(5);s|=B(3)|B(4);st|=B(9)}
  else{pm='simple';a|=B(0)|B(2);b|=B(1)|B(3);x|=B(8);st|=B(9)|B(7)}
  if(gx||gy){ax=gx;ay=gy}}
 if(pm!=padMode){padMode=pm;gstat.textContent=pm=='xbox'?'Controller: Xbox-style layout':pm=='simple'?'Controller: simple pad mode (D-pad, A, B, auto-sprint)':''}
 return {ax:ax,ay:ay,a:a,b:b,t:t,s:s,x:x,st:st}}

// ===== UPDATE LOOP =====
function update(dt){tm+=dt;if(mt>0)mt-=dt;fx(dt);
 var inp=readInput(),ed={a:inp.a&&!prev.a,b:inp.b&&!prev.b,s:inp.s&&!prev.s,x:inp.x&&!prev.x,st:inp.st&&!prev.st};prev={a:inp.a,b:inp.b,s:inp.s,x:inp.x,st:inp.st};
 if(state=='menu'||state=='over'){if(ed.st)startGame();return}
 P.forEach(function(p){if(p.cd>0)p.cd-=dt;if(p.cd2>0)p.cd2-=dt;if(p.imm>0)p.imm-=dt;if(p.stun>0)p.stun-=dt;if(p.scd>0)p.scd-=dt;if(p.blk>0)p.blk-=dt;if(p.jt>0){p.jt-=dt;p.z=R.sin(R.max(0,1-p.jt/.5)*R.PI)*26*p.jh;if(p.jt<=0)p.z=0}seq(p,dt);var mx=p.x-(p.lx===undefined?p.x:p.lx),my=p.y-(p.ly===undefined?p.y:p.ly);p.spd=lerp(p.spd,R.hypot(mx,my)/R.max(dt,.001),.25);p.lx=p.x;p.ly=p.y;p.ph+=p.spd*dt*.075});
 if(state=='scored'){wait-=dt;updBall(dt,false);if(wait<=0){state='play';formation(conc)}return}
 if(!ot){tl-=dt;if(tl<=0){tl=0;if(score[0]!=score[1]){finish();return}ot=true;say('SUDDEN DEATH!')}}
 var me=P[ctl];
 if(ed.s){var bb=null,bd=1e9;P.forEach(function(q){if(q.t==0&&q!==me){var d=dist(q,ball);if(d<bd){bd=d;bb=q}}});if(bb)ctl=bb.i;me=P[ctl]}
 if(ball.st=='loose'){var n=nearestOf(0,ball);ctl=n.i;me=n}
 if(me.rim&&ball.h!==me)me.rim=false;
 if(me.stun>0||me.shot||me.dk){}
 else if(me.rim){var d0=dist(me,HR)||1;me.x+=(HR.x-34-me.x)/d0*470*dt;me.y+=(HR.y-me.y)/d0*470*dt;me.face=0;if(d0<100){me.rim=false;shoot(me)}}
 else{mv(me,inp.ax,inp.ay,inp.t||padMode=='simple',dt);if(ed.x)special(me,inp);
 if(ball.h===me){if(ed.a)shoot(me);else if(ed.b)pass(me,pick(me,inp.ax,inp.ay))}
 else if(ball.h&&ball.h.t==1){if(ed.a){me.jt=.5;me.jh=1;me.blk=.5}if(ed.b&&me.cd2<=0){me.cd2=.6;if(dist(me,ball.h)<34&&!ball.h.shot&&!ball.h.dk&&R.random()<.45)steal(me)}}
 else if(ball.h&&ball.h.t==0&&ed.b)ball.h.passReq=me}
 P.forEach(function(p){if(p!==me)ai(p,dt)});
 for(var i=0;i<6;i++)for(var j=i+1;j<6;j++){var a=P[i],b=P[j],d=dist(a,b),m=a.r+b.r;if(d<m&&d>0){var f=(m-d)/2/d;a.x-=(b.x-a.x)*f;a.y-=(b.y-a.y)*f;b.x+=(b.x-a.x)*f;b.y+=(b.y-a.y)*f}}
 updBall(dt,true)}
function loop(ts){requestAnimationFrame(loop);var dt=R.min(.033,(ts-(loop.l||ts))/1000);loop.l=ts;if(el.hidden)return;update(dt);draw()}

// ===== RENDERING =====
function sc(y){return .78+(y-104)/314*.34}
function seg(x1,y1,x2,y2,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function ik(ax,ay,bx,by,l1,l2,s){var dx=bx-ax,dy=by-ay,d=R.min(R.hypot(dx,dy)||1,l1+l2-.5),a=R.atan2(dy,dx),k=R.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return {x:ax+R.cos(a+s*k)*l1,y:ay+R.sin(a+s*k)*l1,hx:ax+R.cos(a)*d,hy:ay+R.sin(a)*d}}
function buildCrowd(){var q=cr.getContext('2d'),A=arena==1,g=q.createLinearGradient(0,0,0,108);g.addColorStop(0,A?'#050820':'#0a0f35');g.addColorStop(1,A?'#14204f':'#1b2466');q.fillStyle=g;q.fillRect(0,0,800,108);
 var pal=A?['#6fdc8c','#8be09b','#5cc77a']:['#e0233c','#f7f7fb','#1f3bd8','#ffd23f','#6a6f8a','#c8102e','#f58426'],seed=7;
 for(var r=0;r<8;r++)for(var x=-4+(r%2)*7;x<810;x+=14){seed=(seed*9301+49297)%233280;var v=seed/233280,y=8+r*11;q.fillStyle=A?'#222a5a':pal[(v*pal.length)|0];q.fillRect(x-5,y+4,10,9);q.fillStyle=A?pal[(v*3)|0]:(v>.5?'#f1c27d':'#8d5524');q.beginPath();q.arc(x,y+2,A?4.5:3.6,0,7);q.fill();if(A){q.fillStyle='#000';q.fillRect(x-3,y+1,2,2);q.fillRect(x+1,y+1,2,2)}}
 q.fillStyle='rgba(0,0,0,.3)';q.fillRect(0,92,800,16)}
function court(){var A=arena==1;c.drawImage(cr,0,0);
 c.fillStyle='#0b1248';c.fillRect(0,100,800,8);c.fillStyle='#ffd23f';c.font='bold 8px Arial';c.textAlign='left';for(var i=-1;i<5;i++)c.fillText('LA CLIPPERS  *  IRON & STEEL JAM  *  ',i*260-(tm*30)%260,106);
 var g=c.createLinearGradient(0,108,0,450);if(A){g.addColorStop(0,'#101a50');g.addColorStop(1,'#050a2a')}else{g.addColorStop(0,'#d99a55');g.addColorStop(1,'#a96a2c')}c.fillStyle=g;c.fillRect(0,108,800,342);
 c.strokeStyle=A?'rgba(120,200,255,.08)':'rgba(0,0,0,.08)';c.lineWidth=1;for(var y=118;y<450;y+=15){c.beginPath();c.moveTo(0,y);c.lineTo(800,y);c.stroke()}
 var gl=c.createLinearGradient(0,108,0,260);gl.addColorStop(0,'rgba(255,255,255,.2)');gl.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=gl;c.fillRect(0,108,800,152);
 c.fillStyle=A?'rgba(63,208,220,.22)':'rgba(200,30,60,.35)';c.fillRect(20,208,170,104);c.fillRect(610,208,170,104);
 c.strokeStyle=A?'rgba(127,240,255,.95)':'rgba(255,255,255,.92)';c.lineWidth=2.5;c.strokeRect(20,110,760,312);c.strokeRect(20,208,170,104);c.strokeRect(610,208,170,104);
 c.beginPath();c.moveTo(400,110);c.lineTo(400,422);c.stroke();c.beginPath();c.ellipse(400,266,50,28,0,0,7);c.stroke();
 c.beginPath();c.ellipse(190,260,24,52,0,-1.57,1.57);c.stroke();c.beginPath();c.ellipse(610,260,24,52,0,1.57,4.71);c.stroke();
 c.beginPath();c.arc(HL.x,HL.y,235,-.7,.7);c.stroke();c.beginPath();c.arc(HR.x,HR.y,235,R.PI-.7,R.PI+.7);c.stroke();
 c.beginPath();c.moveTo(20,111);c.lineTo(HL.x+235*R.cos(.7),111);c.moveTo(20,409);c.lineTo(HL.x+235*R.cos(.7),409);c.moveTo(780,111);c.lineTo(HR.x-235*R.cos(.7),111);c.moveTo(780,409);c.lineTo(HR.x-235*R.cos(.7),409);c.stroke();
 c.fillStyle='rgba(255,255,255,.17)';c.font='bold 58px Impact,sans-serif';c.textAlign='center';c.fillText(A?'DEFEND EARTH':'CLIPPERS',400,290);
 if(A)saucer();
 var ap=c.createLinearGradient(0,410,0,450);ap.addColorStop(0,'rgba(0,0,0,0)');ap.addColorStop(1,'rgba(0,0,0,.5)');c.fillStyle=ap;c.fillRect(0,410,800,40)}
function hoopGeo(k){var h=k?HR:HL,S=sc(h.y),d=k?1:-1;return {h:h,S:S,d:d,rx:h.x,ry:h.y-rimZ*S,bx:h.x+d*24}}
function hoopBack(k){var g=hoopGeo(k),S=g.S,d=g.d,sh=rimShake*R.sin(tm*55)*3;
 seg(g.bx+d*12,g.h.y+4,g.bx+d*12,g.ry-6*S,7*S,'#6b7280');c.fillStyle='#374151';c.fillRect(g.bx+d*12-13*S,g.h.y,26*S,7*S);
 if(!(brk&&k==1)){c.fillStyle='rgba(210,235,255,.6)';c.fillRect(g.bx-3,g.ry-52*S,6,80*S);c.strokeStyle='#fff';c.lineWidth=1.5;c.strokeRect(g.bx-3,g.ry-52*S,6,80*S);c.fillStyle='#e0233c';c.fillRect(g.bx-3,g.ry-12*S,6,16*S)}
 else{c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.5;c.setLineDash([6,5]);c.strokeRect(g.bx-3,g.ry-52*S,6,80*S);c.setLineDash([])}
 seg(g.bx,g.ry+4*S+sh,g.rx+d*14*S,g.ry+sh,3*S,'#ff6a1a');
 c.strokeStyle='#c4500f';c.lineWidth=3*S;c.beginPath();c.ellipse(g.rx,g.ry+sh,15*S,5*S,0,R.PI,2*R.PI);c.stroke()}
function hoopFront(k){var g=hoopGeo(k),S=g.S,sh=rimShake*R.sin(tm*55)*3,rx=g.rx,ry=g.ry+sh,fl=net,bw=(10-fl*2)*S,bh=(22+fl*9)*S;
 c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=1;
 for(var i=0;i<=6;i++){var a=i/6,tx=rx-15*S+30*S*a,bx=rx-bw+2*bw*a+R.sin(tm*14+i)*fl*3;c.beginPath();c.moveTo(tx,ry+2*S);c.lineTo(bx,ry+bh);c.stroke()}
 c.beginPath();c.moveTo(rx-12*S,ry+bh*.45);c.lineTo(rx+12*S,ry+bh*.45);c.moveTo(rx-bw,ry+bh);c.lineTo(rx+bw,ry+bh);c.stroke();
 c.strokeStyle='#ff6a1a';c.lineWidth=3*S;c.beginPath();c.ellipse(rx,ry,15*S,5*S,0,0,R.PI);c.stroke()}
function drawP(p){var S=sc(p.y),H=p.hh*S,x=p.x,gy=p.y,Y=gy-p.z*S,dA=R.cos(p.face)<0?-1:1,W=H*.3,run=R.min(1,p.spd/110),ph=p.ph,air=p.z>3||p.pose=='dunk'||p.pose=='shoot';
 c.fillStyle='rgba(0,0,0,'+R.max(.1,.3-p.z*.003)+')';c.beginPath();c.ellipse(x,gy+2,H*.2,H*.055,0,0,7);c.fill();
 if(p.t==0&&p.u==69&&heat>=2){c.fillStyle='rgba(255,122,26,'+(.2+.06*R.sin(tm*12))+')';c.beginPath();c.arc(x,Y-H*.5,H*(.5+heat*.04),0,7);c.fill()}
 var lean=dA*H*(.05*run+(p.pose=='dunk'?.05:0)),hx=x+lean*.3,hy=Y-H*.5,sx0=x+lean,sy0=Y-H*.8,hdx=x+lean*1.2+dA*H*.025,hdy=Y-H*.92,hr=H*.085;
 var bp=bpos(p),bsx=bp[0],bsy=bp[1]-bp[2]*sc(bp[1]),holds=ball.h===p;
 for(var s=-1;s<=1;s+=2){var f=ph+(s>0?0:R.PI),fx=hx+s*W*.2+R.sin(f)*H*.2*run,fy=Y-(air?H*.15:R.max(0,R.cos(f))*H*.11*run);if(air)fx=hx+s*W*.18+dA*H*.09*s;
  var k=ik(hx+s*W*.2,hy,fx,fy,H*.26,H*.26,-dA);seg(hx+s*W*.2,hy,k.x,k.y,W*.46,p.col);seg(k.x,k.y,k.hx,k.hy,W*.3,p.skin);seg(k.hx,k.hy,k.hx+dA*W*.4,k.hy,W*.36,'#f4f4f4')}
 function arm(s){var sx=sx0+s*W*.58,sy=sy0+H*.02,tx,ty,q=p.pose;
  if(q=='dunk'&&s==dA||q=='shoot'){tx=bsx+(q=='shoot'?s*H*.04:0);ty=bsy}
  else if(q=='dunk'){tx=sx+dA*H*.18;ty=sy-H*.34}
  else if(q=='block'){tx=sx+dA*H*.05;ty=sy-H*.48}
  else if(holds&&s==dA){tx=bsx;ty=bsy}
  else{var sw=R.sin(ph+(s>0?0:R.PI))*run;tx=sx+dA*sw*H*.16;ty=sy+H*.3-R.abs(sw)*H*.04}
  var e=ik(sx,sy,tx,ty,H*.19,H*.19,dA);seg(sx,sy,e.x,e.y,W*.3,p.skin);seg(e.x,e.y,e.hx,e.hy,W*.26,p.skin);c.fillStyle=p.skin;c.beginPath();c.arc(e.hx,e.hy,W*.17,0,7);c.fill()}
 arm(-dA);
 c.fillStyle=p.col;c.beginPath();c.moveTo(hx-W*.5,hy+H*.02);c.lineTo(hx+W*.5,hy+H*.02);c.lineTo(sx0+W*.64,sy0);c.lineTo(sx0-W*.64,sy0);c.closePath();c.fill();
 seg(hx-W*.5,hy,sx0-W*.64,sy0,W*.09,p.trim);seg(hx+W*.5,hy,sx0+W*.64,sy0,W*.09,p.trim);
 c.fillStyle=p.col;c.fillRect(hx-W*.54,hy,W*1.08,H*.12);c.fillStyle=p.trim;c.fillRect(hx-W*.54,hy+H*.1,W*1.08,H*.025);
 c.fillStyle=p.t==0?'#d3223a':(p.trim=='#fff'?'#111':'#fff');c.font='bold '+R.round(H*.13)+'px Arial';c.textAlign='center';c.fillText(p.u,(hx+sx0)/2,(hy+sy0)/2+H*.05);
 arm(dA);
 c.fillStyle=p.skin;c.beginPath();c.arc(hdx,hdy,hr,0,7);c.fill();
 if(p.t==0&&p.i==0){c.fillStyle='#f2c14e';for(var a=0;a<7;a++){c.beginPath();c.arc(hdx+R.cos(a*.9+3.6)*hr*.8,hdy-hr*.25+R.sin(a*.9+3.6)*hr*.8,hr*.45,0,7);c.fill()}
  c.fillStyle='#3fd0dc';c.fillRect(hdx-hr*.95,hdy-hr*.38,hr*1.9,hr*.5);c.fillStyle='rgba(255,255,255,.55)';c.fillRect(hdx-hr*.8,hdy-hr*.32,hr*.7,hr*.12);seg(hdx+dA*hr*.1,hdy+hr*.55,hdx+dA*hr*.65,hdy+hr*.42,hr*.14,'#7a2d1f')}
 else if(p.t==0&&p.i==1){c.fillStyle='#3b2a1a';c.beginPath();c.arc(hdx,hdy-hr*.15,hr*1.02,R.PI,0);c.fill();c.fillStyle='#1f3bd8';c.fillRect(hdx-hr*1.05,hdy-hr*.95,hr*2.1,hr*.5);seg(hdx-dA*hr,hdy-hr*.7,hdx-dA*hr*2,hdy-hr*.2,hr*.4,'#e0233c');
  c.fillStyle='#0a1a8a';c.fillRect(hdx-hr*.9,hdy-hr*.3,hr*1.8,hr*.42);c.fillStyle='#2a1a0f';c.fillRect(hdx-hr*.3,hdy+hr*.5,hr*.6,hr*.4)}
 else{c.fillStyle=p.h;c.beginPath();c.arc(hdx,hdy-hr*.15,hr*1.05,R.PI,0);c.fill();if(p.t==0)for(var a2=-2;a2<=2;a2++){c.beginPath();c.moveTo(hdx+a2*hr*.4-hr*.2,hdy-hr*.8);c.lineTo(hdx+a2*hr*.4,hdy-hr*1.5);c.lineTo(hdx+a2*hr*.4+hr*.2,hdy-hr*.8);c.fill()}
  c.fillStyle='#fff';c.fillRect(hdx+dA*hr*.15-hr*.5,hdy-hr*.2,hr*.45,hr*.3);c.fillRect(hdx+dA*hr*.15+hr*.15,hdy-hr*.2,hr*.45,hr*.3);c.fillStyle='#111';c.fillRect(hdx+dA*hr*.4-hr*.3,hdy-hr*.12,hr*.2,hr*.2);c.fillRect(hdx+dA*hr*.4+hr*.2,hdy-hr*.12,hr*.2,hr*.2);
  if(p.t==0&&(heat>0||p.pose=='shoot')||p.stun>0){c.fillStyle='#5a1010';c.beginPath();c.ellipse(hdx+dA*hr*.3,hdy+hr*.5,hr*.4,hr*.3,0,0,7);c.fill()}else seg(hdx+dA*hr*.1,hdy+hr*.5,hdx+dA*hr*.6,hdy+hr*.5,hr*.14,'#7a2d1f')}
 if(p===P[ctl]&&state!='menu'&&state!='over'){c.strokeStyle='#ffd23f';c.lineWidth=3;c.beginPath();c.ellipse(x,gy+2,H*.26,H*.08,0,0,7);c.stroke();c.fillStyle='#ffd23f';c.beginPath();c.moveTo(hdx,hdy-hr*2.6);c.lineTo(hdx-6,hdy-hr*3.5);c.lineTo(hdx+6,hdy-hr*3.5);c.fill()}
 if(p.stun>0){c.fillStyle='#ffd23f';for(var i=0;i<3;i++){var an=tm*8+i*2.1;c.fillRect(hdx+R.cos(an)*hr*1.3,hdy-hr*1.6+R.sin(an)*4,4,4)}}}
function drawBall(){var S=sc(ball.y),r=7.5*S,by=ball.y-ball.z*S;c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(ball.x,ball.y+2,r*R.max(.3,1-ball.z/300),r*.35,0,0,7);c.fill();
 var g=c.createRadialGradient(ball.x-r*.3,by-r*.3,1,ball.x,by,r);g.addColorStop(0,'#ffa24a');g.addColorStop(1,'#b8470b');c.fillStyle=g;c.beginPath();c.arc(ball.x,by,r,0,7);c.fill();
 c.save();c.translate(ball.x,by);c.rotate(tm*(ball.st=='held'?0:9));c.strokeStyle='#3b1704';c.lineWidth=1;c.beginPath();c.arc(0,0,r,0,7);c.moveTo(-r,0);c.lineTo(r,0);c.moveTo(0,-r);c.lineTo(0,r);c.stroke();c.restore()}
function hud(){var tn=TEAMS[lvl][0].toUpperCase(),m=R.floor(tl/60),s=R.floor(tl%60);
 c.fillStyle='rgba(8,13,51,.88)';c.fillRect(0,0,800,32);c.fillStyle='#fff';c.font='bold 20px Arial';c.textAlign='left';c.fillText('CLIPPERS  '+score[0],14,23);
 c.textAlign='right';c.fillText(score[1]+'  '+tn,786,23);c.textAlign='center';c.fillStyle='#ffd23f';c.fillText(ot?'SUDDEN DEATH':m+':'+(s<10?'0':'')+s,400,23);
 var me=P[ctl];c.fillStyle='rgba(255,255,255,.3)';c.fillRect(14,38,80,6);c.fillStyle='#3fd0dc';c.fillRect(14,38,80*me.st,6);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(14,48,80,6);c.fillStyle='#ffd23f';c.fillRect(14,48,80*(me.scd>0?1-me.scd/me.scm:1),6);
 c.font='bold 11px Arial';c.textAlign='left';c.fillStyle='#fff';c.fillText(me.u==13?'CROSSOVER':me.u==99?'RIM RUN':'SCREAM',100,55);
 if(heat>0){c.fillStyle='#ff7a1a';c.font='bold 16px Arial';c.fillText('ADAMS HEAT x'+heat+(heat>=3?'  ON FIRE!':''),14,76)}
 if(mt>0&&state!='menu'){c.font='bold 44px Impact,Arial';c.textAlign='center';c.lineWidth=6;c.strokeStyle='#0b1248';c.strokeText(msg,400,190);c.fillStyle='#ffd23f';c.fillText(msg,400,190)}
 if(state=='menu'||state=='over'){c.fillStyle='rgba(8,13,51,.78)';c.fillRect(0,32,800,418);c.textAlign='center';c.fillStyle='#ffd23f';c.font='bold 48px Impact,Arial';
  c.fillText(state=='menu'?'IRON & STEEL JAM':winner==0?(lvl==6&&score[0]>score[1]?'CHAMPIONS!':'YOU WIN!'):'YOU LOSE',400,170);
  c.fillStyle='#fff';c.font='bold 22px Arial';c.fillText(state=='menu'?'Pitts, Steele and Adams vs. the 90s':'Final: Clippers '+score[0]+' - '+score[1]+' '+TEAMS[lvl][0],400,215);
  c.font='18px Arial';c.fillText(state=='menu'?'Tap the court, press Tip off, Enter, or Start':(winner==0&&lvl<6?'Next up: '+TEAMS[lvl+1][0]+'. Tap, press Tip off, Enter, or Start':'Tap, press Tip off, Enter, or Start'),400,255);
  if(newUnl&&state=='over'){c.fillStyle='#7ff0ff';c.font='bold 22px Arial';c.fillText('SPACESHIP ARENA UNLOCKED!',400,295)}}}
function draw(){c.save();if(shake>0)c.translate((R.random()-.5)*14*shake,(R.random()-.5)*14*shake);
 if(zoom>0){var z=1+.1*zoom;c.translate(400,230);c.scale(z,z);c.translate(-400,-230)}
 court();hoopBack(0);hoopBack(1);P.slice().sort(function(a,b){return a.y-b.y}).forEach(drawP);fxDraw();
 if(heat>=3&&ball.h&&ball.h.t==0&&ball.h.u==69){c.fillStyle='rgba(255,'+(100+R.floor(R.random()*80))+',20,.7)';c.beginPath();c.arc(ball.x,ball.y-ball.z*sc(ball.y)-4,12+R.random()*4,0,7);c.fill()}
 drawBall();hoopFront(0);hoopFront(1);
 var vg=c.createRadialGradient(400,250,200,400,250,520);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=vg;c.fillRect(0,32,800,418);
 c.restore();hud();labels()}
// ===== EVENT WIRING AND START =====
window.addEventListener('keydown',function(e){K[e.code]=1;if(!el.hidden&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].indexOf(e.code)>-1)e.preventDefault()});
window.addEventListener('keyup',function(e){K[e.code]=0});
window.addEventListener('blur',function(){K={}});
gst.addEventListener('click',startGame);
var tc=document.getElementById('gtc'),tb=document.getElementById('gtouch'),wrap=document.getElementById('gwrap'),baEl=document.getElementById('ba').querySelector('b'),bbEl=document.getElementById('bb').querySelector('b'),touchOn=false,la='',lb='',coarse=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
function buzz(ms){if(touchOn&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}}
function showTC(on){touchOn=on;tc.classList.toggle('on',on);tb.textContent='Touch controls: '+(on?'On':'Off')}
function setFs(on){wrap.classList.toggle('fs',on);document.body.style.overflow=on?'hidden':'';
 try{if(on&&wrap.requestFullscreen)wrap.requestFullscreen().catch(function(){});else if(!on&&document.fullscreenElement)document.exitFullscreen();if(on&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(function(){})}catch(e){}}
function labels(){var me=P[ctl],a=ball.h&&ball.h.t==1?'BLOCK':'SHOOT',b=ball.h===me?'PASS':ball.h&&ball.h.t==1?'STEAL':'CALL';if(a!=la){baEl.textContent=la=a}if(b!=lb){bbEl.textContent=lb=b}}
showTC(coarse);
tb.addEventListener('click',function(){showTC(!touchOn)});
document.getElementById('gfs').addEventListener('click',function(){setFs(!wrap.classList.contains('fs'))});
document.getElementById('gx').addEventListener('click',function(){setFs(false)});
document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement&&wrap.classList.contains('fs'))setFs(false)});
cv.addEventListener('pointerdown',function(){if(state=='menu'||state=='over')startGame()});
var zone=document.getElementById('gzone'),ring=document.getElementById('gring'),knob=document.getElementById('knob'),sid=null,ox=0,oy=0;
function place(){var r=zone.getBoundingClientRect(),x=(ox-r.left)+'px',y=(oy-r.top)+'px';ring.style.left=knob.style.left=x;ring.style.top=knob.style.top=y}
zone.addEventListener('pointerdown',function(e){if(sid!==null)return;e.preventDefault();sid=e.pointerId;zone.setPointerCapture(sid);ox=e.clientX;oy=e.clientY;place();ring.style.display=knob.style.display='block';knob.style.transform='';TS.x=TS.y=TS.t=0});
zone.addEventListener('pointermove',function(e){if(e.pointerId!==sid)return;var dx=e.clientX-ox,dy=e.clientY-oy,m=R.hypot(dx,dy),mx=56;
 if(m>mx){ox+=dx/m*(m-mx);oy+=dy/m*(m-mx);dx=e.clientX-ox;dy=e.clientY-oy;m=mx;place()}
 TS.x=m<8?0:dx/mx;TS.y=m<8?0:dy/mx;TS.t=m>=mx*.9?1:0;knob.style.transform='translate('+dx+'px,'+dy+'px)'});
function stickUp(e){if(e.pointerId!==sid)return;sid=null;TS.x=TS.y=TS.t=0;ring.style.display=knob.style.display='none'}
zone.addEventListener('pointerup',stickUp);zone.addEventListener('pointercancel',stickUp);
Array.prototype.forEach.call(document.querySelectorAll('.gb'),function(b){var k=b.getAttribute('data-k');
 b.addEventListener('pointerdown',function(e){e.preventDefault();b.setPointerCapture(e.pointerId);TK[k]=1;b.classList.add('on');buzz(12)});
 ['pointerup','pointercancel'].forEach(function(n){b.addEventListener(n,function(){TK[k]=0;b.classList.remove('on')})});
 b.addEventListener('contextmenu',function(e){e.preventDefault()})});
gmute.addEventListener('click',function(){snd=!snd;gmute.textContent='Sound: '+(snd?'On':'Off')});
setArena();buildCrowd();setup();requestAnimationFrame(loop);
})();
