const digitNet=(()=>{
const weights={}
for(const [key,value] of Object.entries(digitWeights))weights[key]=new Float32Array(Uint8Array.from(atob(value),c=>c.charCodeAt(0)).buffer)
function layer(X,n,nIn,nOut,K,B,s){
 const m=Math.floor(n/s),out=new Float32Array(nOut*m*m)
 for(let k=0;k<nOut;k++)for(let y=0;y<m*s;y++)for(let x=0;x<m*s;x++){
 let v=B[k]
 for(let j=0;j<nIn;j++)for(let dy=Math.max(-2,-y);dy<=Math.min(2,n-1-y);dy++){
 let l=(j*n+y+dy)*n+x,r=(k*nIn+j)*25+(dy+2)*5+2
 for(let dx=Math.max(-2,-x);dx<=Math.min(2,n-1-x);dx++)v+=X[l+dx]*K[r+dx]
 }
 let pos=(k*m+Math.floor(y/s))*m+Math.floor(x/s);if(v>out[pos])out[pos]=v
 }
 return out
}
return X=>{
 const A=layer(X,28,1,8,weights.Parameter5,weights.Parameter6,2)
 const B=layer(A,14,8,16,weights.Parameter87,weights.Parameter88,3)
 const logits=Array.from(weights.Parameter194)
 for(let i=0;i<B.length;i++)for(let j=0;j<10;j++)logits[j]+=B[i]*weights.Parameter193[i*10+j]
 const exp=logits.map(x=>Math.exp(x-Math.max(...logits))),total=exp.reduce((s,x)=>s+x,0)
 return exp.map(v=>v/total)
}
})()
let stream461=null,session461=0
function close461(){session461++;if(stream461)stream461.getTracks().forEach(t=>t.stop());stream461=null}
window.addEventListener('pagehide',close461)
function openStudio(){
const root=$('#hand')
root.innerHTML=`<div class="row between"><div><small>Semester project · Computer vision</small><h1>Handwriting Studio</h1></div><div class="tabs modes"><button id=advanced class=primary>Advanced · CNN</button><button id=basic>Educational · KNN</button></div></div>
<div class=split><section class=panel><div class="row tools"><button id=drawInk>Draw</button><button id=chooseFile>Upload image</button><button id=useCam>Camera</button><button type="button" id=clearInk class="primary">New / Clear</button><style>@media(max-width:520px){#hand .row.tools:first-child{display:grid;grid-template-columns:1fr 1fr}#hand .row.tools:first-child button{min-height:42px}}</style><input id=localFile type=file hidden accept="image/png,image/jpeg,image/webp"></div>
<p id=tip></p><div class=paper><canvas width=840 height=400 id=paper aria-label="Draw separated digits here"></canvas><video id=live muted playsinline autoplay hidden></video></div>
<div class="row tools"><button id=snap class=primary hidden>Capture</button><button id=cancelCam hidden>Cancel</button><button id=example>Try 786</button><button id=original>Test digit</button></div>
<div id=photoControls hidden><label>Ink threshold <output id=level></output><input type=range min=1 max=254 id=cut></label><div class=row><button id=flip>Invert ink</button><button id=autoCut>Auto threshold</button></div></div>
<p class=muted>One row of digits, with clear gaps. Use plain paper and even light. Processing stays on this device.</p></section>
<section class=panel><small>Recognition result</small><div id=digitsOut aria-live=polite></div><div id=inspect></div></section></div>
<section class=panel id=stages hidden><h3>Inside the prediction</h3><div class=pipeline></div><p id=pipeText></p></section><div id=explanation class=panel></div>`
const el=id=>root.querySelector('#'+id),paper=el('paper'),ctx=paper.getContext('2d',{willReadFrequently:true}),vid=el('live'),W=paper.width,H=paper.height
let mode='cnn',kind='draw',dark=true,cut=128,selected=0,regions=[],source=null,k=3,actual=null,dirty=false,stamp=0,exact=null
const canvas=(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tip(t){el('tip').textContent=t}
function endCam(){close461();vid.srcObject=null;vid.hidden=el('snap').hidden=el('cancelCam').hidden=true;paper.hidden=false;el('photoControls').hidden=kind!=='photo'}
function clearPaper(){
 ctx.fillStyle='white';ctx.fillRect(0,0,W,H);ctx.lineWidth=19;ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#111827'
}
function empty(msg){el('digitsOut').innerHTML='<h2>—</h2><p>'+msg+'</p>';el('inspect').replaceChildren();el('stages').hidden=true}
function reset(){stamp++;dirty=false;kind='draw';endCam();clearPaper();ctx.beginPath();gray=mask=boxes=null;el('localFile').value='';root.querySelector('.pipeline').replaceChildren();el('pipeText').textContent='';source=exact=actual=null;selected=0;regions=[];cut=128;dark=true;tip('Draw one digit or a short number. Leave a gap between digits.');empty('Draw, upload a photo or try the sample.')}
function loadRaster(im){
 kind='photo';endCam();source=im;actual=exact=null;selected=0;clearPaper()
 let w=im.videoWidth||im.width,h=im.videoHeight||im.height,s=Math.min(W/w,H/h)
 if(!w||!h){reset();tip('No image available. Please try again.');return}
 const box=[Math.round((W-w*s)/2),Math.round((H-h*s)/2),Math.round(w*s),Math.round(h*s)]
 ctx.drawImage(im,...box);source=box
 tip('Check the result below. If strokes disappear, adjust the ink threshold.')
 process(true)
}
function normalization(box,mask,size){
 let [x,y,w,h]=box,sc=Math.min((size===28?20:7.5)/h,(size===28?20:6)/w),tmp=canvas(size,size),g=tmp.getContext('2d')
 g.imageSmoothingQuality='high';g.fillStyle='black';g.fillRect(0,0,size,size);g.drawImage(mask,x,y,w,h,(size-w*sc)/2,(size-h*sc)/2,w*sc,h*sc)
 if(size===28){let A=g.getImageData(0,0,size,size).data,s=0,cx=0,cy=0
 for(let j=0;j<784;j++){const v=A[j*4];s+=v;cx+=v*(j%28);cy+=v*Math.floor(j/28)}
 if(s){let copy=canvas(28,28);copy.getContext('2d').drawImage(tmp,0,0);g.fillRect(0,0,28,28);g.drawImage(copy,Math.round(13.5-cx/s),Math.round(13.5-cy/s))}}
 let raw=g.getImageData(0,0,size,size).data
 return arr(size*size,i=>raw[i*4]/255)
}
let gray,mask,boxes
function process(auto=false){
 let [x0,y0,w,h]=source||[0,0,W,H],raw=ctx.getImageData(0,0,W,H).data,A=new Uint8Array(W*H),hist=new Uint32Array(256),s=0,border=0,count=0
 for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){
 let j=y*W+x,p=j*4,t=Math.round(raw[p]*.299+raw[p+1]*.587+raw[p+2]*.114);A[j]=t;hist[t]++;s+=t
 if(y===y0||x===x0||y===y0+h-1||x===x0+w-1){border+=t;count++}}
 if(auto){let n=0,u=0,best=0;cut=128
 for(let t=0;t<255;t++){n+=hist[t];u+=hist[t]*t;if(n&&n<w*h){let z=n*(w*h-n)*(u/n-(s-u)/(w*h-n))**2;if(z>best){cut=Math.max(1,t);best=z}}}
 dark=border/count>s/(w*h)}
 el('cut').value=cut;el('level').textContent=cut
 let ink=new Uint8Array(W*H),grayPixels=ctx.createImageData(W,H),pixels=ctx.createImageData(W,H)
 for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){let j=y*W+x;ink[j]=+(dark?A[j]<=cut:A[j]>cut);grayPixels.data.set([A[j],A[j],A[j],255],4*j)}
 let seen=new Uint8Array(W*H),components=[],stack=new Int32Array(W*H)
 for(let j=0;j<ink.length;j++)if(ink[j]&&!seen[j]){
 let l=W,r=0,t=H,b=0,start=0,end=1;stack[0]=j;seen[j]=1
 while(start<end){let at=stack[start++],x=at%W,y=at/W|0;l=Math.min(x,l);r=Math.max(x,r);t=Math.min(y,t);b=Math.max(y,b)
 for(let yy=Math.max(0,y-1);yy<=Math.min(H-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(W-1,x+1);xx++){let p=yy*W+xx;if(ink[p]&&!seen[p]){seen[p]=1;stack[end++]=p}}}
 if(end>=12)components.push({l,r,t,b,n:end,idx:stack.slice(0,end)})}
 let biggest=components.reduce((m,c)=>Math.max(m,c.n),0)
 let valid=components.filter(c=>c.n>=biggest*.025&&c.b-c.t>=3).sort((a,b)=>a.l-b.l)
 let parts=[]
 for(let c of valid){for(let j of c.idx)pixels.data.set([255,255,255,255],j*4)
 let prev=parts.at(-1);if(prev&&c.l<=prev.r+1){prev.r=Math.max(prev.r,c.r);prev.t=Math.min(prev.t,c.t);prev.b=Math.max(prev.b,c.b)}else parts.push({...c})}
 gray=canvas(W,H);gray.getContext('2d').putImageData(grayPixels,0,0);mask=canvas(W,H);let mg=mask.getContext('2d');mg.putImageData(pixels,0,0);mg.globalCompositeOperation='destination-over';mg.fillStyle='black';mg.fillRect(0,0,W,H)
 regions=[];if(!parts.length||biggest>w*h*.74)return empty('No clear digit. Check contrast or adjust the threshold.')
 if(parts.length>12)return empty('Too many marks. Crop the image to a single row of up to 12 digits.')
 boxes=canvas(W,H);let bg=boxes.getContext('2d');bg.drawImage(paper,0,0);bg.strokeStyle='#1959f6';bg.lineWidth=4
 for(let {l,t,r,b} of parts){
 let box=[l,t,r-l+1,b-t+1];bg.strokeRect(...box)
 let vec=normalization(box,mask,28),mini=exact||normalization(box,mask,8).map(v=>16*v)
 regions.push({vec,mini,cnn:digitNet(vec),wide:box[2]>box[3]*1.18})}
 selected=Math.min(selected,regions.length-1);show()
}
function nearest(v){
 let d=datasets[2];variances??=arr(64,j=>{let x=d.train.map(i=>d.x[i][j]),m=avg(x);return avg(x.map(y=>(y-m)**2))||1})
 let near=d.train.map(i=>[Math.sqrt(sum(d.x[i].map((x,j)=>(x-v[j])**2/variances[j]))),i]).sort((a,b)=>a[0]-b[0]).slice(0,k)
 return {near,scores:arr(10,j=>near.filter(row=>d.y[row[1]]===j).length/k)}
}
function show(){
 if(!regions.length)return
 for(const r of regions){
 if(!r.kn||r.kn.k!==k)r.kn={...nearest(r.mini),k}
 r.near=r.kn.near;r.scores=mode==='knn'?r.kn.scores:r.cnn
 r.p1=r.cnn.indexOf(Math.max(...r.cnn));r.p2=r.kn.scores.indexOf(Math.max(...r.kn.scores))
 r.pred=mode==='knn'?r.p2:r.p1
 }
 const diff=regions.map((r,i)=>r.p1!==r.p2?i+1:0).filter(Boolean)
 const focus=regions[selected],best=focus.scores[focus.pred],out=el('digitsOut')
 out.innerHTML='<h2>'+regions.map(r=>r.pred).join('')+'</h2><p>'+(mode==='cnn'?'MNIST CNN · 28 × 28':'KNN · 8 × 8')+(actual!==null?' · Actual '+actual:'')+'</p>'+'<p>CNN <b>'+regions.map(r=>r.p1).join('')+'</b> &nbsp;·&nbsp; '+k+'-NN <b>'+regions.map(r=>r.p2).join('')+'</b></p>'+(diff.length?'<div class=notice>Models disagree at position '+diff.join(', ')+'. Check the original before using this result.</div>':'')+(regions.some(r=>r.wide||r.scores[r.pred]<.68)?'<p class=notice>Check the gaps and image clarity. At least one region is wide or uncertain.</p>':'')+'<div class="row picks"></div>'
 regions.forEach((r,i)=>{let btn=document.createElement('button');btn.className=i===selected?'primary':'';btn.textContent='Digit '+(i+1)+(r.p1!==r.p2?' · Check':'');btn.onclick=()=>{selected=i;show()};out.querySelector('.picks').append(btn)})
 const details=el('inspect')
 details.innerHTML=(mode==='knn'?'<label>Neighbors<select id=kVal><option>3</option><option>7</option></select></label>':'')+'<h3>'+(mode==='cnn'?'Model scores':'Neighbor votes')+'</h3>'+focus.scores.map((v,j)=>[v,j]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(([v,j])=>'<div class=prob><b>'+j+'</b><progress value="'+v+'" max=1></progress><span>'+fmt(100*v)+'%</span></div>').join('')+'<p>'+(mode==='cnn'?'Softmax scores can be high even for a wrong digit.':'Votes among the closest training examples. Distance uses standardized pixels.')+'</p>'
 if(mode==='knn'){el('kVal').value=k;el('kVal').onchange=e=>{k=+e.target.value;show()};let row=document.createElement('div');row.className='row';details.append(row)
 for(let [dist,id] of focus.near){let cell=document.createElement('div'),c=canvas(60,60);gridImage(c,datasets[2].x[id]);cell.append(c,document.createElement('br'),' '+datasets[2].y[id]+' · '+fmt(dist));row.append(cell)}}
 const size=mode==='cnn'?28:8,normalized=canvas(size,size),ng=normalized.getContext('2d')
 ;(mode==='cnn'?focus.vec:focus.mini.map(v=>v/16)).forEach((v,i)=>{ng.fillStyle='rgb('+Array(3).fill(Math.round(255*v)).join(',')+')';ng.fillRect(i%size,i/size|0,1,1)})
 el('stages').hidden=false;const pipeline=root.querySelector('.pipeline');pipeline.replaceChildren()
 for(let [label,image] of [['Grayscale',gray],['Clean mask',mask],['Digit regions',boxes],['Input · '+size+' × '+size,normalized]]){
 let fig=document.createElement('div'),c=canvas(image.width,image.height);c.getContext('2d').drawImage(image,0,0);fig.append(c,label);pipeline.append(fig)}
 el('pipeText').textContent='Region '+(selected+1)+' of '+regions.length+' · '+(mode==='cnn'?'The centered image passes through two convolution and max-pooling stages, then a linear classifier and softmax.':'64 intensities are compared against 1,347 training images. Each neighbor contributes one vote.')+' Touching digits can merge. The system assumes each region is a numeral.'
}
function setMode(m){
 mode=m;el('advanced').classList.toggle('primary',m==='cnn');el('basic').classList.toggle('primary',m==='knn')
 el('explanation').innerHTML=(m==='cnn'?`<h3>Advanced · MNIST CNN</h3><p>Each region is fitted inside a 20 × 20 box and centered by ink mass on a 28 × 28 grid. Two 5 × 5 convolution layers extract local patterns. ReLU and max pooling reduce the maps to 16 × 4 × 4 values. A linear layer produces ten logits, converted to scores with softmax.</p><div class=formula>pᵢ = exp(zᵢ) / Σⱼ exp(zⱼ)</div><p>Uses pretrained <a href="https://github.com/onnx/models/tree/main/validated/vision/classification/mnist">ONNX MNIST-8</a> weights with local JavaScript inference. <a href="MNIST-LICENSE.txt">Attribution</a>. No new training on your photos.</p>`:`<h3>Educational · k-nearest neighbors</h3><p>Each 8 × 8 image becomes 64 intensity values from 0 to 16. The distance to each training sample uses per-pixel standard deviations fitted on the training set. Constant pixels use scale 1.</p><div class=formula>d(x,y) = √Σⱼ ((xⱼ − yⱼ) / σⱼ)²</div><p>For three neighbors labeled 7, 7 and 1, the predicted digit is 7 with 2/3 of the votes. Ties go to the smaller digit. Test digit uses an original held-out vector in this mode.</p>`)+`<h3>From image to decision</h3><p>For a form reviewer, suggest digits for manual confirmation. The scikit-learn Digits dataset has 1,797 images across ten classes (174–183 per class), with no missing pixels. A stratified split reserves 450 test images. KNN gives inspectable examples. The separate CNN was pretrained on MNIST. Its training data and preprocessing differ, so these scores are not a head-to-head benchmark.</p><a href="#compare/2">View Digits benchmarks</a> · <a href="reproduce.py" download>Reproduce the KNN evaluation</a>`
 show()
}
el('advanced').onclick=()=>setMode('cnn');el('basic').onclick=()=>setMode('knn')
el('drawInk').onclick=()=>{if(kind!=='draw')reset();else {endCam();stamp++}tip('Draw in the white area. Leave a space between digits.')}
el('clearInk').onclick=reset
el('example').onclick=()=>{reset();ctx.lineWidth=18
 function stroke(points){ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x,y));ctx.stroke()}
 stroke([[118,93],[270,86],[175,306]])
 ctx.beginPath();ctx.ellipse(417,144,57,57,-.18,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(412,248,66,60,.07,0,Math.PI*2);ctx.stroke()
 ctx.beginPath();ctx.moveTo(699,84);ctx.bezierCurveTo(613,107,559,302,658,303);ctx.bezierCurveTo(751,303,752,149,619,204);ctx.stroke();process()}
el('original').onclick=()=>{reset();const D=datasets[2],id=D.test[Math.floor(Math.random()*D.test.length)];exact=D.x[id].slice();actual=D.y[id];let tmp=canvas(8,8);const g=tmp.getContext('2d')
 exact.forEach((v,i)=>{g.fillStyle='rgba(0,0,0,'+v/16+')';g.fillRect(i%8,i/8|0,1,1)});ctx.drawImage(tmp,260,40,320,320);tip('Held-out scikit-learn image. Draw to start a new sample.');process()}
function coords(e){const r=paper.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
paper.onpointerdown=e=>{if(kind==='photo'||!e.isPrimary)return;if(exact)reset();paper.setPointerCapture(e.pointerId);ctx.beginPath();let [x,y]=coords(e);ctx.moveTo(x,y);ctx.lineTo(x+.1,y+.1);ctx.stroke();dirty=true}
paper.onpointermove=e=>{if(dirty&&paper.hasPointerCapture(e.pointerId)){ctx.lineTo(...coords(e));ctx.stroke()}}
paper.onlostpointercapture=()=>{if(dirty){dirty=false;process()}}
el('chooseFile').onclick=()=>{endCam();el('localFile').click()}
el('localFile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value=''
 if(file.size>15*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type)){tip('Choose a JPG, PNG or WebP up to 15 MB.');return}
 let id=++stamp
 try{let bitmap=await createImageBitmap(file);if(root.isConnected&&id===stamp)loadRaster(bitmap);bitmap.close()}catch{tip('Could not read that image. Try a JPG or PNG.')}
}
el('useCam').onclick=async()=>{
 stamp++;endCam();let id=session461;tip('Allow camera access to capture a photo.');el('cancelCam').hidden=false
 try{
 const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})
 if(id!==session461||!root.isConnected){media.getTracks().forEach(t=>t.stop());return}
 stream461=media;vid.srcObject=media;vid.hidden=false;paper.hidden=el('photoControls').hidden=true;await vid.play()
 if(id!==session461)return;el('snap').hidden=false;tip('Frame one horizontal row. Leave clear gaps.')
 }catch{if(id===session461){endCam();tip('Camera unavailable. Allow camera access on HTTPS or upload a saved photo.')}}}
el('snap').onclick=()=>{if(!vid.videoWidth)return;let c=canvas(Math.min(1600,vid.videoWidth),Math.round(Math.min(1600,vid.videoWidth)*vid.videoHeight/vid.videoWidth));c.getContext('2d').drawImage(vid,0,0,c.width,c.height);loadRaster(c)}
el('cancelCam').onclick=()=>{endCam();tip('Camera closed. Draw or choose an image.')}
el('flip').onclick=()=>{dark=!dark;process()}
el('autoCut').onclick=()=>process(true)
el('cut').oninput=e=>{cut=+e.target.value;process()}
reset();setMode('cnn')
}
