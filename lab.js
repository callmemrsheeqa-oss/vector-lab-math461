const $=s=>document.querySelector(s),arr=(n,f)=>Array.from({length:n},(_,i)=>f(i)),sum=a=>a.reduce((s,x)=>s+x,0),avg=a=>sum(a)/a.length,fmt=x=>Number(x).toFixed(2),blue='#2257ef',orange='#ff7038',colors=[blue,orange,'#00a998','#813ed9','#bb376b'],dot=(a,b)=>sum(a.map((v,i)=>v*b[i])),sq=(x,y)=>x*x+y*y,D=(a,b)=>sq(a[0]-b[0],a[1]-b[1]),sig=x=>1/(1+Math.exp(-x))
let seed=7,rand=()=>((seed=seed*16807%2147483647)/2147483647),noise=()=>rand()+rand()+rand()-1.5
function pen(c,w,h){c.width=w*2;c.height=h*2;let g=c.getContext('2d');g.scale(2,2);return {g,pt(x,y,r,col){g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,7);g.fill()},line(x,y,u,v,col,l=1){g.strokeStyle=col;g.lineWidth=l;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()},txt(t,x,y){g.fillStyle='#425372';g.font='14px Arial';g.fillText(t,x,y)}}}
function heroArt(c,mode=-1){
let w=mode<0?640:400,h=mode<0?450:155,{g,pt,line}=pen(c,w,h);seed=42
let m=mode%6;g.fillStyle=['#e7efff','#fff0e6','#e2f6f3','#f1eaff','#ffedf0','#e5f4ff'][m];g.fillRect(0,0,w,h)
for(let i=0;i<400;i+=25)line(i,0,i,h,'#758ab31a');for(let i=0;i<h;i+=25)line(0,i,w,i,'#758ab31a')
if(m===0||m===4){for(let i=0;i<95;i++){let x=rand()*330+35;pt(x,130-x*.27+noise()*44,3.4,blue+'ae')}line(33,121,370,30,orange,3)}
if(m===1||m===5){for(let i=0;i<190;i++){let t=i%3;pt([125,202,279][t]+noise()*58,[94,48,99][t]+noise()*37,3.6,colors[t])}}
if(m===2||m===3){for(let i=0;i<148;i++){let x=rand()*320+40,y=rand()*125+15;if(Math.abs(x*.44-y-10)>9)pt(x,y,3.5,x*.44-y>10?blue:orange)}for(let k of [-23,0,23]){g.setLineDash(k?[5,5]:[]);line(45,10+k,355,146+k,'#163959',k?1:2.4)}}
}
const specs=[
['Neighbors:1:15:5:2','Distance:Euclidean,Manhattan','Query x:-3:3:0:0.1','Query y:-3:3:0:0.1'],
['Orange prior:0.05:0.95:0.5:0.05','Feature x:-3:3:0:0.1','Feature y:-3:3:0:0.1'],
['Noise:0:2:0.6:0.1','Learning rate:0.01:0.3:0.08:0.01','Samples:10:100:50'],
['Threshold:0.1:0.9:0.5:0.05','Weight multiplier:0.2:3:1:0.1','Intercept shift:-2:2:0:0.1'],
['C:0.1:3:1:0.1','Kernel:Linear,RBF','Gamma:0.1:2:0.5:0.1'],
['Maximum depth:1:6:4','Criterion:Gini,Entropy'],['Trees:1:19:9:2','Depth:1:6:4'],
['Components:1:2:1','Scaling:Centered,Standardized'],
['Method:Isomap,LLE,MDS','Neighbors:6,12'],
['Clusters:2:5:3','Start:Spread,First points','Noise:0.1:1.5:0.7:0.1','Dataset:Blobs,Ring'],
['Window:12:32:22:2','Detection threshold:0.1:1:0.55:0.05']]
const slider=(s,i)=>{let [l,a,b,c,d]=s.split(':');return '<label>'+l+' '+(b?'<output>'+c+'</output><input class=param type=range min="'+a+'" max="'+b+'" step="'+(d||1)+'" value="'+c+'" oninput="previousElementSibling.value=value;draw()">':'<select class=param onchange="draw()">'+a.split(',').map(o=>'<option>'+o+'</option>').join('')+'</select>')+'</label>'}
let tick=12,angle=.6,tilt=.42,zoom=1,three=false,timer,baseline='',labId
let sweep=0,direction=1,autoInput,walk=1
function stop(){clearInterval(timer);timer=null;if($('#play'))$('#play').textContent='Play'}
function advance(){
 if(document.hidden)return
 if(tick>=12)direction=-1
 if(tick<=0)direction=1
 if(pref.mode!=="what")tick+=direction
 if(pref.mode==="fixed"){draw();return}
 if(autoInput.type==='range'){
   let lo=+autoInput.min,hi=+autoInput.max,v=+autoInput.value
   if(v>=hi)walk=-1
   if(v<=lo)walk=1
   const stride=Math.max(1,Math.round((hi-lo)/(16*Number(autoInput.step))))
   if((hi-lo)/Number(autoInput.step)>=10||(pref.mode==="what"?++sweep%4===0:tick%3===0)){
     if(walk>0)autoInput.stepUp(stride);else autoInput.stepDown(stride)
     autoInput.previousElementSibling.value=autoInput.value
   }
 }else if(pref.mode==='what'?++sweep%5===0:tick===0||tick===12){
   if(autoInput.selectedIndex===autoInput.length-1)walk=-1
   if(autoInput.selectedIndex===0)walk=1
   autoInput.selectedIndex+=walk
 }
 draw()
}
function play(){if(timer)return stop();$('#play').textContent='Pause';timer=setInterval(advance,520/pref.speed)}
function initLab(i){
 labId=i;tick=3;direction=walk=1;three=i===16;angle=.6;tilt=.42;zoom=1;baseline=''
 const inputs=[...document.querySelectorAll('.param')]
 autoInput=inputs[({8:2,9:1,10:0,11:0,12:0,13:0,14:0,15:0,16:0,17:2,18:0})[i]]
 for(const input of inputs){
   input.addEventListener('pointerdown',stop)
   input.addEventListener('input',stop,true)
   input.addEventListener('change',stop,true)
 }
 let c=$('#plot');c.onpointerdown=e=>{c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(three&&c.hasPointerCapture(e.pointerId)){angle+=e.movementX*.012;tilt+=e.movementY*.012;draw()}}
 $('#mode').value=pref.mode;$('#rate').value=pref.speed;$('#auto').checked=pref.auto
 if(pref.mode==='what')tick=12
 draw();if(pref.auto)play()
}
function tree(rows,depth,forest=false,entropy=false){
const p=avg(rows.map(r=>r[2])),imp=p=>entropy?-(p*Math.log2(p||1)+(1-p)*Math.log2(1-p)):2*p*(1-p)
if(!depth||p===0||p===1)return ()=>p>=.5?1:0
let best=Infinity,L,R,j,t
for(let k of forest?[+(rand()>.5)]:[0,1]){let sorted=rows.slice().sort((a,b)=>a[k]-b[k]),s=0
for(let i=1;i<sorted.length;i++){s+=sorted[i-1][2];let n=sorted.length-i;if(sorted[i-1][k]===sorted[i][k])continue
let score=i*imp(s/i)+n*imp((p*rows.length-s)/n)
if(score<best){best=score;j=k;t=(sorted[i-1][k]+sorted[i][k])/2;L=sorted.slice(0,i);R=sorted.slice(i)}}}
if(!L)return ()=>+(p>=.5)
let l=tree(L,depth-1,forest,entropy),r=tree(R,depth-1,forest,entropy);return x=>x[j]<t?l(x):r(x)}
function draw(){
let i=labId,[a,b,c,d]=Array.from(document.querySelectorAll('.param'),x=>isNaN(+x.value)?x.value:+x.value),{g,pt,line,txt}=pen($('#plot'),600,385),msg='',why='',co=Math.cos(angle),si=Math.sin(angle),z=three?zoom:1
const xy=([x,y,h=0])=>three?[300+z*50*(co*x-si*y),188+z*50*((si*x+co*y)*Math.sin(tilt)-h*Math.cos(tilt))]:[300+75*x,186-(i===10?30:51)*y],seg=(u,v,col='#b8c9e8',l)=>line(...xy(u),...xy(v),col,l),ball=(u,col,r=4)=>{pt(...xy(u),r+1,'#fff');pt(...xy(u),r,col)}
g.fillStyle='#f5f8ff';g.fillRect(0,0,600,385)
for(let j=-3;j<=3;j++){seg([j,-3],[j,3],j?'#dbe5f4':'#94abca');seg([-3,j],[3,j],j?'#dbe5f4':'#94abca');if(!three&&j){txt(j,xy([j,0])[0]-6,204);txt(j,278,190-(i===10?30:51)*j)}}
seed=22;let rows=arr(86,j=>{let x=noise()*3,y=noise()*2.6;return [x,y,+(x+.55*y+noise()*1.5>0)]}),train=rows.slice(0,64),test=rows.slice(64),f,threshold=.5,q,links=[],prob,depth
if(i===8){q=[c,d];let dist=(u,v)=>b==='Euclidean'?D(u,v):Math.abs(u[0]-v[0])+Math.abs(u[1]-v[1]);let k=Math.min(a,1+Math.floor(tick*(a-1)/12)),near=v=>train.slice().sort((x,y)=>dist(x,v)-dist(y,v)).slice(0,k);links=near(q);f=v=>avg(near(v).map(r=>r[2]));why='Voting with '+k+' neighbors. Larger neighborhoods smooth local decisions.'}
if(i===9){q=[b,c];let stats=[0,1].map(k=>[0,1].map(j=>{let t=train.filter(r=>r[2]===k).map(r=>r[j]),m=avg(t);return [m,avg(t.map(x=>(x-m)**2))]}));f=v=>{let P=stats.map((s,k)=>(k?a:1-a)*s.reduce((p,[m,vv],j)=>p*Math.exp(-((v[j]-m)**2)/(2*vv))/Math.sqrt(vv),1));return P[1]/sum(P)};why='The prior shifts the posterior even for unchanged measurements. Steps reveal the probability map.'}
if(i===10){let pts=arr(c,()=>{let x=rand()*6-3;return [x,.72*x+.4+noise()*a]}),w=0,h=0,path=[[0,0]];for(let n=0;n<tick;n++){let err=pts.map(([x,y])=>w*x+h-y);w-=2*b*avg(err.map((r,k)=>r*pts[k][0]));h-=2*b*avg(err);path.push([w,h])}
for(let [x,y] of pts){seg([x,y],[x,w*x+h],orange);ball([x,y],blue)}
for(let t of three?arr(13,j=>j/2-3):[0])seg([-3,h-3*w,t],[3,h+3*w,t],blue,2)
if(three)lossSurface({g,pt,line,txt},pts,path,angle,tilt,z)
msg='ŷ = '+fmt(w)+'x + '+fmt(h)+' · Training MSE '+fmt(avg(pts.map(([x,y])=>(w*x+h-y)**2)));why='Orange residuals measure vertical error. More noise raises the error floor. The 3D view shows how gradient steps descend the MSE surface. Use Algorithm steps to hold the data fixed.'}
if(i===11){let w=[0,0,0];for(let n=0;n<tick*8;n++){let grad=w.map((_,j)=>avg(train.map(([x,y,t])=>(sig(dot(w,[x,y,1]))-t)*[x,y,1][j])));w=w.map((v,j)=>v-.25*grad[j])}threshold=a;f=([x,y])=>sig(b*(w[0]*x+w[1]*y)+w[2]+c);why='Higher thresholds require stronger evidence for orange. Each step fits eight gradient updates.'}
if(i===12){let K=(x,y)=>b==='Linear'?x[0]*y[0]+x[1]*y[1]:Math.exp(-c*D(x,y)),alpha=train.map(()=>0),score=x=>sum(train.map((r,j)=>alpha[j]*(2*r[2]-1)*K(x,r)))
for(let n=0;n<tick;n++)train.forEach((r,j)=>alpha[j]=Math.min(a,Math.max(0,alpha[j]+(1-(2*r[2]-1)*score(r))/(K(r,r)||1))))
links=train.filter((r,j)=>alpha[j]>1e-6);f=x=>sig(score(x));why=links.length+' support vectors (rings). Bias-free dual coordinate ascent. Higher C permits larger support weights. Height shows squashed margin, not calibrated probability.'}
if(i===13||i===14){let forest=i===14;depth=forest?b:Math.ceil(a*tick/12);let trees=arr(forest?Math.max(1,Math.ceil(a*tick/12)):1,()=>tree(forest?train.map(()=>train[Math.floor(rand()*64)]):train,depth,forest,b==='Entropy'));f=v=>avg(trees.map(t=>t(v)));why=trees.length+' tree(s), depth limit '+depth+'. Deeper splits fit smaller regions and can overfit. Forests average bootstrap votes.'}
if(f){for(let x=-3.6;x<3.65;x+=.15)for(let y=-3.3;y<=3.3;y+=.15){if(i===9&&x>tick*.61-3.6)continue;let p=f([x,y]),col=p>=threshold?orange:blue;if(three)pt(...xy([x,y,p*2]),2.7,col+'90');else{g.fillStyle=col+'27';g.fillRect(...xy([x,y]),11.6,8)}}
links.forEach(r=>q?seg(q,r,'#394761',1.4):pt(...xy(r),8,'#152449'));train.forEach(r=>ball(r,colors[r[2]]));if(q)ball(q,'#111936',7)
msg=(q?'Query → '+(f(q)>=threshold?'orange':'blue')+' ('+fmt(100*f(q))+'% orange) · ':'')+'Test accuracy '+fmt(100*avg(test.map(r=>+(+(f(r)>=threshold)===r[2]))))+'% (22 held out)'}
if(i===15){let pts=datasets[0].x.map(r=>[r[0],r[2]]);for(let k of [0,1]){let m=avg(pts.map(p=>p[k])),sd=Math.sqrt(avg(pts.map(p=>(p[k]-m)**2)));pts.forEach(p=>p[k]=(p[k]-m)/(b==='Centered'?1:sd))}
let A=avg(pts.map(p=>p[0]**2)),B=avg(pts.map(p=>p[1]**2)),C=avg(pts.map(p=>p[0]*p[1])),phi=Math.atan2(2*C,A-B)/2,u=Math.cos(phi),v=Math.sin(phi)
seg([-3*u,-3*v],[3*u,3*v],blue,3);if(a===2)seg([-3*v,3*u],[3*v,-3*u],orange,3)
pts.forEach(([x,y],j)=>{let s=x*u+y*v,t=(a===1?tick/12:0);ball([x*(1-t)+s*u*t,y*(1-t)+s*v*t],colors[datasets[0].y[j]],3)})
msg='Variance retained '+fmt(a===2?100:50*(1+Math.sqrt(sq(A-B,2*C))/(A+B)))+'%';why='Iris sepal length × petal length. The blue axis maximizes variance. Standardization gives each feature equal initial variance.'}
if(i===16){let m=maps[a==='MDS'?a:a+b],norm=M=>{let scale=M[0].map((_,j)=>Math.max(...M.map(r=>Math.abs(r[j])))||1);return M.map(r=>r.map((x,j)=>3*x/scale[j]))},U=norm(maps.Roll),V=norm(m),t=tick/12
U.forEach(([x,y,h],j)=>ball([x*(1-t)+t*V[j][0],y*(1-t)+t*V[j][1],h*(1-t)],'hsl('+(200+maps.Roll[j][1]*3)+',80%,48%)',3))
let nearest=(X,j)=>X.map((p,k)=>[sum(p.map((x,l)=>(x-X[j][l])**2)),k]).sort((a,b)=>a[0]-b[0])[1][1]
msg='Nearest neighbor preserved '+fmt(100*avg(m.map((_,j)=>+(nearest(m,j)===nearest(maps.Roll,j)))))+'%';why='Precomputed sklearn embeddings, independently scaled for display. Steps interpolate the view, not solver iterations. MDS ignores neighborhood size. Short paths across folds can change local neighbors.'}
if(i===17){let pts=arr(90,j=>{let t=rand()*6.28;return d==='Ring'?[2*Math.cos(t)+noise()*c,2*Math.sin(t)+noise()*c]:[[1.5,-1.5,0][j%3]+noise()*c,[-1,-1,1.6][j%3]+noise()*c]})
if(three)pts.forEach(p=>p.push(.45*p[0]+.5*p[1]+noise()*.5));let centers=arr(a,j=>b==='Spread'?[2*Math.cos(6.28*j/a),2*Math.sin(6.28*j/a)]:pts[j]),assign=p=>centers.map(o=>D(o,p)).reduce((s,x,j,A)=>x<A[s]?j:s,0)
for(let t=0;t<tick;t++){let ids=pts.map(assign);centers=centers.map((o,j)=>{let part=pts.filter((p,k)=>ids[k]===j);return part.length?[avg(part.map(p=>p[0])),avg(part.map(p=>p[1]))]:o})}
pts.forEach(p=>{let j=assign(p);seg(p,centers[j],colors[j]+'3a');ball(p,colors[j])});centers.forEach((p,j)=>{ball(p,'#14203e',10);ball(p,colors[j],6)})
msg='Inertia '+fmt(sum(pts.map(p=>D(p,centers[assign(p)]))))+' · '+a+' centers';why='Each step reassigns points and updates means. More centers usually lower inertia, even when the groups are not useful.'}
if(i===18){g.fillStyle='#edf2fa';g.fillRect(0,0,600,385);let pixel=(x,y)=>((x-30)**2+(y-20)**2>121)?90:((x-26)**2+(y-17)**2<4||(x-34)**2+(y-17)**2<4||Math.abs(y-25)<1&&Math.abs(x-30)<5)?15:235
for(let x=0;x<60;x++)for(let y=0;y<40;y++){let v=pixel(x,y);g.fillStyle='rgb('+[v,v,v]+')';g.fillRect(60+x*8,25+y*8,8,8)}
let boxes=[];for(let y=0;y<=Math.floor((40-a)*tick/12);y++)for(let x=0;x<=60-a;x++){let val=(u,v)=>pixel(x+Math.round(u*a),y+Math.round(v*a)),s=(2*val(.5,.5)+val(.5,.24)-val(.31,.36)-val(.69,.36)-val(.5,.73))/660;boxes.push([s,x,y])}
boxes.sort((x,y)=>y[0]-x[0]);let [s,x,y]=boxes[0];g.strokeStyle=s>=b?'#1ee89c':orange;g.lineWidth=3;g.strokeRect(60+x*8,25+y*8,a*8,a*8);let overlap=Math.max(0,Math.min(x+a,41)-Math.max(x,19))*Math.max(0,Math.min(y+a,31)-Math.max(y,9))
msg=boxes.length+' windows · Score '+fmt(s)+' · '+(s>=b?'Accepted · IoU '+fmt(overlap/(484+a*a-overlap)):'Rejected');why='Synthetic contrast scanner, not a trained face detector. Only the strongest candidate is shown. A higher threshold rejects weaker matches.'}
if(i===11&&!three){g.fillStyle='#ffffffef';g.fillRect(404,8,190,83);txt('Sigmoid · p vs score',416,25);for(let n=-80;n<=80;n++)pt(498+n,79-47*sig(n/16),1.4,blue);line(413,79-47*a,580,79-47*a,orange,1.5)}
if(i!==18&&!(i===10&&three))txt(i===16?'Embedding axes · height = roll depth':i===15?'Sepal length × petal length':i===10?'x × response':i===17?'Feature 1 × feature 2'+(three?' · height = auxiliary feature (excluded from fit)':''):'Feature 1 × feature 2'+(three?' · height = class score × 2':''),16,376)
$('#plot').style.touchAction=three?'none':'pan-y';$('#timebar').value=tick;$('#stat').textContent=msg;$('#why').textContent=why+(i<15?' Synthetic data, fixed seed.':'');$('#step').textContent='Step '+tick+' / 12';$('#view').textContent=three?'2D view':i===10?'3D loss':'3D view';$('#tools').hidden=!three
}
function lab(i){return `<div class=split><section class="panel graph"><div class=row><button id=view onclick="three=!three;draw()" ${[15,18].includes(i)?'hidden style="display:none"':''}>3D view</button><div id=tools>Drag to rotate <button onclick="zoom=Math.max(.5,zoom-.15);draw()">−</button> <button onclick="zoom=Math.min(2,zoom+.15);draw()">+</button></div></div>${timeline()}<canvas id=plot aria-label="Interactive algorithm plot"></canvas><input aria-label="Step timeline" type=range min=0 max=12 id=timebar oninput="seek(value)"><div class="row controls"><button class=primary id=play onclick="play()">Play</button><button onclick="seek(tick-1)">Back</button><button onclick="seek(tick+1)">Step</button><button onclick="stop();direction=1;tick=0;draw()">Reset</button><span id=step></span></div></section><section class=panel><small>What-if playground</small><h3>Experiment settings</h3>${specs[i-8].map(slider).join('')}<div class=notice id=stat></div><button onclick="$('#saved').textContent='Baseline · '+$('#stat').textContent+' · '+Array.from(document.querySelectorAll('.param'),e=>e.value).join(' / ')">Save baseline</button><p id=saved></p><p id=why></p><label><input type=checkbox id=auto onchange="pref.auto=checked;persist();if(!checked)stop();else if(!timer)play()"> Auto-play on open</label></section></div>`}
