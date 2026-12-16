// Adapted from the supplier comparison network.
(() => {
  const canvas = document.getElementById('network');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const tau = Math.PI * 2;
  let width, height, compact, spacing, gutter, ratio;
  let nodes = [], links = [], amounts = [];
  let frame, previous = 0, clock = 0, slowFrames = 0, economy = false;
  let pointer = null, wave = null, processing = false, focus = null;
  const random = (low,high) => low + Math.random() * (high-low);
  const clamp = (n,lo,hi) => Math.max(lo, Math.min(n,hi));

  // Moving anchors keep the mesh distributed even after long periods of attraction.
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    gutter = document.querySelector('main').getBoundingClientRect().left;
    compact = width < 830 || navigator.hardwareConcurrency <= 2;
    ratio = Math.min(devicePixelRatio || 1, economy || compact ? 1 : 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const limit = economy ? 64 : compact ? 54 : 194;
    spacing = Math.max(compact ? 92 : 85, Math.sqrt(width*height/limit));
    const cols = Math.ceil(width/spacing);
    const rows = Math.ceil(height/spacing);
    nodes = [];
    links = [];
    for (let row=0; row<rows; row++) {
      for (let column=0; column<cols; column++) {
        const x = (column+random(.11,.89))*width/cols;
        const y = (row+random(.11,.89))*height/rows;
        const node = {x,y,homeX:x,homeY:y,vx:0,vy:0,heat:0,phase:random(0,tau),
          size:random(1.4,3.8),speed:random(.26,.59), response:random(.55,1.45)};
        for (const other of nodes) {
          const length = Math.hypot(other.x-x,other.y-y);
          if (length < spacing*1.42) links.push({a:node,b:other,length});
        }
        nodes.push(node);
      }
    }

    wake();
  }
  function simulate(dt) {
    const reach = compact ? 125 : 205;
    for (const n of nodes) {
      const angle = clock*n.speed+n.phase;
      n.ax = (n.homeX+Math.sin(angle)*21-n.x)*4.8;
      n.ay = (n.homeY+Math.cos(angle*1.21)*18-n.y)*4.8;
      n.heat = 0;
      if (pointer) {
        const dx=pointer.x-n.x, dy=pointer.y-n.y, d=Math.hypot(dx,dy);
        if (d<reach && d>0) {
          const pull = (1-d/reach)**2;
          const force = (d-19)*54*pull*n.response;
          n.ax += dx/d*force;
          n.ay += dy/d*force;
          n.heat = Math.sqrt(pull);
        }
      }
      if (processing) n.heat += .3 + .65*Math.max(0,1-Math.hypot(n.x-focus.x,n.y-focus.y)/320);
      if (wave) {
        const distance = Math.hypot(n.x-wave.x,n.y-wave.y);
        const delta = distance-(clock-wave.start)*920;
        n.heat += Math.exp(-(delta*delta)/18000);
      }
    }
    // Mechanical bonds are persistent. The visible proximity graph can gain edges.
    for (const {a,b,length} of links) {
      const dx=b.x-a.x, dy=b.y-a.y;
      const d=Math.hypot(dx,dy)||.01;
      const spring=2.1*(d-length)/d;
      a.ax+=dx*spring; a.ay+=dy*spring;
      b.ax-=dx*spring; b.ay-=dy*spring;
    }
    const damping = Math.exp(-5.2*dt);
    for (const n of nodes) {
      n.vx = (n.vx+n.ax*dt)*damping;
      n.vy = (n.vy+n.ay*dt)*damping;
      n.x = clamp(n.x+n.vx*dt,4,width-4);
      n.y = clamp(n.y+n.vy*dt,4,height-4);
    }
    for (let i=0;i<nodes.length;i++) {
      const a=nodes[i];
      for (let j=0;j<i;j++) {
        const b=nodes[j], dx=b.x-a.x, dy=b.y-a.y, square=dx*dx+dy*dy;
        if (square>=32*32) continue;
        const d=Math.sqrt(square)||.01;
        const push=(32-d)*dt*16/d;
        a.vx-=dx*push; a.vy-=dy*push;
        b.vx+=dx*push; b.vy+=dy*push;
        if (d<16) {
          const shift=(16-d)/d*.5;
          a.x-=dx*shift; a.y-=dy*shift;
          b.x+=dx*shift; b.y+=dy*shift;
        }
      }
    }
  }

  function circle(x,y,r,fill) {
    ctx.fillStyle=fill;
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  function line(x,y,endX,endY) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(endX,endY);ctx.stroke();
  }
  function glow(x,y,r,alpha) {
    const gradient=ctx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,'rgba(73,132,255,'+alpha+')');
    gradient.addColorStop(1,'rgba(73,132,255,0)');
    circle(x,y,r,gradient);
  }
  function drawNetwork() {
    const reach=spacing*1.7;
    ctx.lineWidth=.9;
    ctx.strokeStyle='#467be0';
    if (pointer) glow(pointer.x,pointer.y,102,.17);
    if (wave) {
      ctx.strokeStyle='#517dfa45';
      ctx.lineWidth=2;
      ctx.beginPath();
      ctx.arc(wave.x,wave.y,(clock-wave.start)*920,0,tau);
      ctx.stroke();
      ctx.strokeStyle='#467be0';
      ctx.lineWidth=.9;
    }
    for (let i=0;i<nodes.length;i++) {
      const a=nodes[i];
      const edge = a.x<gutter+32 || a.x>width-gutter-32;
      const alpha = edge ? .52 : .18;
      for (let j=0;j<i;j++) {
        const b=nodes[j], dx=b.x-a.x,dy=b.y-a.y,square=dx*dx+dy*dy;
        if (square>=reach*reach) continue;
        const fade=1-square/(reach*reach);
        ctx.globalAlpha=clamp((alpha+(a.heat+b.heat)*.26)*fade,0,.88);
        line(a.x,a.y,b.x,b.y);
        const seed=i*37+j*7;
        if (seed%(processing||wave?4:13)===0) {
          const t=(clock*(processing ? .83 : .29)+seed*.037)%1;
          ctx.globalAlpha=fade*Math.sin(t*Math.PI)*.9;
          circle(a.x+dx*t,a.y+dy*t,2.1,'#ff742f');
        }
      }
      const radius=a.size*(1+.13*Math.sin(clock*1.3+a.phase))+a.heat*1.2;
      ctx.globalAlpha=Math.min(1,alpha*1.6+a.heat*.6);
      if (edge||a.heat>.12) glow(a.x,a.y,radius*4,.42);
      circle(a.x,a.y,radius,'#3166ed');
      if (radius>3) circle(a.x,a.y,radius*.5,'#ffffff');
    }
    ctx.globalAlpha=1;
  }


  function animate(now) {
    if(document.hidden)return;
    if(now-previous>=33||!previous){
      const dt=previous?Math.min(.05,(now-previous)/1000):0;
      previous=now;
      if(!reduced.matches){clock+=dt;simulate(dt)}
      if(wave&&clock-wave.start>1.45)wave=null;
      ctx.clearRect(0,0,width,height);
      drawNetwork();
    }
    if(!reduced.matches)frame=requestAnimationFrame(animate);
  }
  function wake(){cancelAnimationFrame(frame);previous=0;frame=requestAnimationFrame(animate)}
  addEventListener('pointermove',e=>pointer={x:e.clientX,y:e.clientY});
  document.addEventListener('pointerleave',()=>pointer=null);
  addEventListener('pointerdown',e=>{if(!reduced.matches)wave={x:e.clientX,y:e.clientY,start:clock}});
  addEventListener('pointerup',e=>{if(e.pointerType==='touch')pointer=null});
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',wake);
  reduced.addEventListener('change',wake);
  resize();
})();

function surface(canvas){
  const {pt,line}=pen(canvas,620,420);
  const box=canvas.parentElement;
  const playButton=box.querySelector('.spin');
  const mesh=[];
  for(let i=-44;i<=44;i++)for(let j=-44;j<=44;j++){
    const x=i/44,y=j/44,u=(x+y)*.71,v=(x-y)*.71;
    const h=162*Math.exp(-((u-.29)**2*6+(v+.16)**2*4))+83*Math.exp(-((u+.62)**2*9+(v-.2)**2*9))-36*Math.exp(-((u+.12)**2*11+(v-.46)**2*7));
    mesh.push([x,y,h,h>112?'#ff6829':h>91?'#ff9551':h>32?'#163fcb':'#3772f0']);
  }
  let yaw=.785,pitch=.45,scale=1,last=0,drag=null,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint(){
    canvas.getContext('2d').clearRect(0,0,620,420);
    const co=Math.cos(yaw),si=Math.sin(yaw),z=Math.sin(pitch),lift=Math.cos(pitch);
    const pos=(x,y,h=0)=>[310+(x*co+y*si)*203*scale,229+((x*si-y*co)*155*z-h*lift)*scale];
    for(let i=-10;i<=10;i++){
      line(...pos(i/10,-1,-34),...pos(i/10,1,-34),'#b6ccf590');
      line(...pos(-1,i/10,-34),...pos(1,i/10,-34),'#b6ccf590');
    }
    for(const [x,y,h,col] of mesh)pt(...pos(x,y,h),(1.52+h*.004)*scale,col);
    playButton.textContent=auto?'Pause':'Rotate';
  }
  function turn(now){
    if(!canvas.isConnected||!auto)return;
    if(now-last>38){yaw+=Math.min(now-last,80)*.00014;last=now;paint()}
    requestAnimationFrame(turn);
  }
  function spin(run){if(auto===run)return;auto=run;paint();if(auto)requestAnimationFrame(turn)}
  playButton.onclick=()=>spin(!auto);
  box.querySelector('.restore').onclick=()=>{yaw=.785;pitch=.45;scale=1;paint()};
  function zoomBy(n){scale=Math.max(.6,Math.min(1.55,scale+n));paint()}
  box.querySelector('.plus').onclick=()=>zoomBy(.1);
  box.querySelector('.minus').onclick=()=>zoomBy(-.1);
  canvas.onpointerdown=e=>{spin(false);drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
  function rotate(dx,dy){yaw+=dx*.009;pitch=Math.max(.13,Math.min(1.18,pitch+dy*.006));paint()}
  canvas.onpointermove=e=>{if(drag&&canvas.hasPointerCapture(e.pointerId)){rotate(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY]}};
  canvas.onlostpointercapture=()=>drag=null;
  canvas.onkeydown=e=>{if(!e.key.startsWith('Arrow'))return;e.preventDefault();spin(false);rotate((e.key==='ArrowRight')*10-(e.key==='ArrowLeft')*10,(e.key==='ArrowDown')*10-(e.key==='ArrowUp')*10)};
  paint();if(auto)requestAnimationFrame(turn);
}
