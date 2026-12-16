const icons={
 menu:'M3 5h18M3 12h18M3 19h18',search:'M17 17l5 5M19 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 lab:'M8 2h8m-6 0v8L4 20q0 2 2 2h12q2 0 2-2l-6-10V2M8 14h8',
 chart:'M4 19v-8m8 8V4m8 15V8',save:'M6 3h12v18l-6-4-6 4Z',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',check:'M4 12l5 5L20 5',
 code:'M7 7l-5 5 5 5m10-10 5 5-5 5M14 3l-4 18',close:'M5 5l14 14M5 19L19 5'}
const icon=k=>'<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="none" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'
const pref={done:[],saved:[],last:null,dark:false,auto:true,mode:'demo',speed:1}
try{Object.assign(pref,JSON.parse(localStorage.getItem('vector461v2')||'{}'))}catch{}
function persist(){try{localStorage.setItem('vector461v2',JSON.stringify(pref))}catch{}}
function theme(){document.documentElement.classList.toggle('night',pref.dark);$('#theme').innerHTML=icon(pref.dark?'sun':'moon');persist()}
function drawer(){
 const item=i=>'<a class="item '+(location.hash==='#t'+i?'current':'')+'" href="#t'+i+'">'+topics[i][0]+(pref.done.includes(i)?icon('check'):'')+'</a>'
 $('#drawer').innerHTML='<button class="ico" style="float:right" aria-label="Close menu" onclick="this.closest(\'dialog\').close()">'+icon('close')+'</button><h3>My course</h3>'+progress()+(pref.saved.length?'<h3>Bookmarks</h3>'+pref.saved.map(item).join(''):'')+groups.map(g=>'<details '+(g===group(pref.last??0)?'open':'')+'><summary>'+g+'</summary>'+all.filter(i=>group(i)===g).map(item).join('')+'</details>').join('')+'<hr>'+Object.entries(links).concat([['tools','Digital artifacts'],['python','Python lab'],['about','About & credits']]).map(([p,n])=>'<a class=item href="#'+p+'">'+n+'</a>').join('')
 $('#drawer').onclick=e=>{if(e.target.closest('a'))$('#drawer').close()}
 $('#drawer').showModal()
}
function progress(){return '<div class="muted">Course progress · '+pref.done.length+' / 19</div><progress value="'+pref.done.length+'" max="19"></progress>'}
function flag(kind,i){let a=pref[kind];if(a.includes(i))a.splice(a.indexOf(i),1);else a.push(i);persist();lessonBar(i)}
function lessonBar(i){
 $('#crumb').innerHTML='<a href="#course/'+group(i)+'">'+icon('book')+group(i)+'</a><span>Topic '+(i+1)+' / 19</span><div class=row><button aria-label="Bookmark" aria-pressed="'+pref.saved.includes(i)+'" onclick="flag(\'saved\','+i+')">'+icon('save')+(pref.saved.includes(i)?'Saved':'Save')+'</button><button onclick="flag(\'done\','+i+')">'+(pref.done.includes(i)?icon('check')+'Completed':'Mark complete')+'</button></div>'
}
function dashboard(){
 $('.hero .primary').insertAdjacentHTML('afterbegin',icon('lab'))
 $('.hero .btn:not(.primary)').insertAdjacentHTML('afterbegin',icon('book'))
 const recent=pref.last
 $('.hero').insertAdjacentHTML('afterend','<div class=shortcuts>'+[[recent===null?'course':'t'+recent,'book',recent===null?'Start learning':'Continue learning',recent===null?'19 course topics':topics[recent][0]],['race','chart','Algorithm race','Try your CSV'],['python','code','Python lab','19 code examples'],['quiz','check','Practice','30 questions']].map(([href,k,a,b])=>'<a href="#'+href+'"><i>'+icon(k)+'</i><div><strong>'+a+'</strong><div>'+b+'</div></div></a>').join('')+'</div>')
}
function mountStudio(page,i){
 if(page==='home')dashboard()
 if(page==='course')main.querySelector('h1').insertAdjacentHTML('afterend',progress())
 if(/^t\d/.test(page)){
 pref.last=i;persist();main.querySelector('small').outerHTML='<div id=crumb></div>';lessonBar(i)
 if(i>0)main.querySelector('a[href="#data"]').insertAdjacentHTML('beforebegin','<a class=btn href="#t'+(i-1)+'">Previous topic</a>')
 if(i>=8)insights(i)
 if(i===18)mountFaces()
 }
 if(page==='compare')main.querySelector('h1').insertAdjacentHTML('afterend','<a class="btn primary" style="margin-bottom:16px" href="#race">Run a new comparison</a>')
}
function timeline(){
 return `<div class=mode><select aria-label="Experiment mode" id=mode onchange="pref.mode=value;persist();if(value==='what')tick=12;draw()"><option value=demo>Auto demo</option><option value=fixed>Algorithm steps</option><option value=what>What-if sweep</option></select><select id=rate aria-label="Playback speed" onchange="pref.speed=+value;persist();if(timer){stop();play()}">${[.25,.5,1,1.5,2,3].map(x=>'<option value="'+x+'">'+x+'×</option>').join('')}</select><button aria-label="Expand experiment" onclick="focusPlot()">${icon('expand')}</button><button onclick="plotFile()">PNG</button></div>`
}
function plotFile(){let a=document.createElement('a');a.download='vector-topic-'+(labId+1)+'.png';a.href=$('#plot').toDataURL();a.click()}
function focusPlot(){const el=$('#plot').closest('.split');if(document.fullscreenElement)document.exitFullscreen();else if(el.requestFullscreen)el.requestFullscreen().catch(()=>el.classList.toggle('big'));else el.classList.toggle('big')}
function seek(n){stop();tick=Math.max(0,Math.min(12,+n));draw()}
function insights(i){
 const steps=[
 ['Find distances','From q=(0,0) to (3,4), Euclidean distance is √(9+16)=5. Manhattan distance is 7.','Sort and vote','For distances 1, 2, 5 and labels B, A, A, the closest point votes B. With k=3 the majority becomes A.'],
 ['Weight the evidence','Take priors 0.4 and 0.6. With likelihoods 0.3 and 0.1 the two joint scores are 0.12 and 0.06.','Normalize','P(A given x) = 0.12 / (0.12 + 0.06) = 2/3. With several features, multiply conditional likelihoods first.'],
 ['Define the objective','Let x be the input, y the target, w the slope and b the intercept. For n points, residual rᵢ = wxᵢ + b − yᵢ. Minimize J = Σ rᵢ² / n.','Differentiate','By the chain rule, ∂J/∂w = (2/n) Σ rᵢxᵢ and ∂J/∂b = (2/n) Σ rᵢ. Both gradients must use the same starting weights.','Take one step','For (1,2) and (2,4), starting at w=b=0 gives gradients −10 and −6. With η=0.1, w becomes 1 and b becomes 0.6. MSE falls from 10 to 1.06.'],
 ['Compute the logit','For w=2, x=1 and b=−1, z=1. Then p=1/(1+exp(−1))≈0.731.','Apply a threshold','At 0.5 predict 1. At 0.8 predict 0. For a positive example, log loss is −ln(0.731)≈0.313, independent of this cutoff.'],
 ['Calculate the margin','For y=−1 and score −0.4, signed margin y f(x)=0.4. Hinge loss=max(0,1−0.4)=0.6.','Apply the penalty','With C=2 this point adds 1.2 to the objective. Beyond margin 1 the hinge term vanishes.'],
 ['Score the parent','A node with 4 positives and 4 negatives has Gini 1−2(0.5²)=0.5.','Evaluate a split','Two children of size 4 with class ratios 3:1 and 1:3 each have impurity 0.375. The weighted gain is 0.125.'],
 ['Resample','For n training cases, drawing n times with replacement leaves a given case out with probability (1−1/n)ⁿ.','Combine trees','With 5 trees voting 1,0,1,0,1 the positive share is 3/5. This lab uses hard votes. Scikit-learn averages leaf probabilities.'],
 ['Center and decompose','Subtract each column mean. For covariance [[5,3],[3,5]], the characteristic equation is (5−λ)²−9=0. The eigenvalues are 8 and 2.','Project','PC1 has unit direction (1,1)/√2. A centered point (2,2) maps to 2√2, retaining 80% of total variance across this dataset.'],
 ['Connect neighbors','If A–B=2 and B–C=3 with no direct A–C edge, the graph distance is 5. Isomap uses graph distances.','Assess the embedding','An embedded distance of 4 contributes (5−4)²=1 to unnormalized metric stress. LLE instead preserves neighborhood reconstruction weights.'],
 ['Assign','For observations 1,3,8,10 and starting centers 1 and 10, nearest-center assignment gives {1,3} and {8,10}.','Update','The new means are 2 and 9. Squared distance sum falls from 8 to 4. Repeat until assignments stop changing.'],
 ['Scan an image','For a 60 × 40 image, stride 1 and window width 22, there are (60−22+1)(40−22+1)=741 windows.','Check overlap','Two boxes of area 100 with overlap 60 have union 140 and IoU≈0.429. A 0.5 IoU requirement would reject the match.']
 ][i-8]
 let stage=0
 const panel=document.createElement('section');panel.className='panel guide'
 $('.split').after(panel)
 function show(){panel.innerHTML='<small>Worked walkthrough · '+(stage+1)+' / '+steps.length/2+'</small><h3>'+steps[2*stage]+'</h3><p>'+steps[2*stage+1]+'</p><div class=row><button '+(!stage?'disabled':'')+'>Previous</button><button class=primary>'+(stage+1===steps.length/2?'Start over':'Next step')+'</button></div>';const [prev,next]=panel.querySelectorAll('button');prev.onclick=()=>{stage--;show()};next.onclick=()=>{stage=(stage+1)%(steps.length/2);show()}}
 show()
}
let custom=null,runId=0
function raceUI(){return title('Model comparison','Algorithm race')+`<div class=split><section class=panel><h3>Live evaluation</h3><p id=runInfo>Train on the same samples and compare accuracy as each classifier sees more test cases.</p><div id=bars></div><div id=report></div></section><section class=panel><small>Experiment setup</small><label>Dataset<select id=rsource onchange="raceSetup()"><option>Iris</option><option>Wine</option><option>Digits</option><option>Custom CSV</option></select></label><div id=filebox hidden><label>Choose CSV<input id=upload type=file accept=".csv,text/csv" onchange="loadCSV(this)"></label><p>Local only. Use a header row, numeric features and a class label. Up to 2,000 rows and 32 columns. Plain comma-separated fields without quoted commas.</p><label>Target column<select id=target onchange="raceSetup()"></select></label></div><div class=muted id=summary></div><label>Test share<select id=share onchange="raceSetup()"><option>20%</option><option selected>25%</option><option>30%</option></select></label><button id=start class=primary onclick="runRace()">Run comparison</button></section></div><section class=panel><h3>Reading the results</h3><p>Each class is shuffled with the same seeded generator before splitting. Feature means and standard deviations come from training rows only. The two nearest-neighbor models use Euclidean distance. The centroid classifier picks the nearest class mean. These fresh splits can differ from the Python benchmarks.</p><p>Accuracy counts all correct predictions. Macro F1 gives each class equal weight. A single held-out split is a demonstration, not a definitive ranking. Only upload data without personal identifiers.</p><a href="#compare">View reproducible Python benchmarks</a></section>`}
function raceSetup(){
 runId++;$('#filebox').hidden=$('#rsource').selectedIndex!==3
 $('#bars').innerHTML='';$('#report').innerHTML=''
 $('#runInfo').textContent='Run all three models on a shared holdout.'
 let d=raceData();$('#summary').textContent=d?d.x.length+' rows · '+d.x[0].length+' features · '+new Set(d.y).size+' classes':'Choose a labeled CSV to continue.'
 $('#start').disabled=!d
}
function raceData(){
 let n=$('#rsource').selectedIndex;if(n<3)return datasets[n]
 if(!custom)return null
 let j=$('#target').selectedIndex,classes=[...new Set(custom.map(r=>r[j]))]
 return {x:custom.map(r=>r.filter((_,k)=>k!==j).map(Number)),y:custom.map(r=>classes.indexOf(r[j]))}
}
async function loadCSV(el){
 custom=null;$('#target').replaceChildren();raceSetup()
 const file=el.files[0];if(!file)return
 try{
 if(file.size>1500000)throw Error('Choose a CSV under 1.5 MB.')
 let records=(await file.text()).trim().split(/\r?\n/).map(l=>l.split(',').map(v=>v.trim().replace(/^"|"$/g,''))),headers=records.shift()
 if(!el.isConnected)return
 if(records.length<20||records.length>2000||headers.length<2||headers.length>32||new Set(headers).size!==headers.length||headers.includes(''))throw Error('Use 20–2,000 records and 2–32 uniquely named columns.')
 if(records.some(r=>r.length!==headers.length||r.includes('')))throw Error('Check missing values and inconsistent row lengths.')
 headers.forEach(h=>$('#target').add(new Option(h)));$('#target').selectedIndex=headers.length-1;custom=records;raceSetup()
 }catch(err){if(el.isConnected)$('#summary').textContent=err.message}
}
async function runRace(){
 let id=++runId,{x,y}=raceData(),n=new Set(y).size,share=parseInt($('#share').value)/100
 let groups=arr(n,j=>y.flatMap((t,i)=>t===j?[i]:[]))
 if(n<2||n>20||groups.some(g=>g.length<4)||x.some(row=>row.some(v=>!Number.isFinite(v)||Math.abs(v)>1e12))){$('#runInfo').textContent='Use 2–20 classes with at least 4 rows each and finite numeric features up to 10¹² in magnitude.';return}
 seed=461
 function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 let train=[],test=[]
 for(let g of groups){shuffle(g);let j=Math.max(1,Math.round(g.length*share));test.push(...g.slice(0,j));train.push(...g.slice(j))}
 shuffle(test)
 const cols=x[0].map((_,j)=>train.map(i=>x[i][j])),means=cols.map(avg),sd=cols.map((v,j)=>Math.sqrt(avg(v.map(a=>(a-means[j])**2)))||1),Z=x.map(r=>r.map((v,j)=>(v-means[j])/sd[j]))
 const centers=groups.map((_,j)=>{let rows=train.filter(i=>y[i]===j);return means.map((_,k)=>avg(rows.map(i=>Z[i][k])))})
 const best=values=>values.indexOf(Math.max(...values)),models=['3-NN','7-NN','Nearest centroid'],mat=models.map(()=>arr(n,()=>arr(n,()=>0)))
 const bars=$('#bars');$('#report').innerHTML='';$('#start').disabled=true
 bars.innerHTML=models.map((m,j)=>'<div class=racer><b>'+m+'</b><span id="pct'+j+'"></span><progress id="prog'+j+'" max="1" value="0"></progress></div>').join('')
 let scores
 for(let b=0;b<test.length;){
 if(id!==runId||!bars.isConnected)return
 let end=Math.min(test.length,b+Math.ceil(test.length/36))
 for(;b<end;b++){
 let i=test[b],dist=v=>{let s=0;for(let j=0;j<v.length;j++)s+=(v[j]-Z[i][j])**2;return s},near=train.map(k=>[dist(Z[k]),y[k]]).sort((a,b)=>a[0]-b[0])
 let pred=[3,7].map(k=>{let votes=arr(n,()=>0);near.slice(0,k).forEach(r=>votes[r[1]]++);return best(votes)})
 pred.push(best(centers.map(v=>-dist(v))));pred.forEach((c,j)=>mat[j][y[i]][c]++)
 }
 scores=mat.map(M=>sum(M.map((r,j)=>r[j]))/b)
 scores.forEach((v,j)=>{$('#prog'+j).value=v;$('#pct'+j).textContent=fmt(v*100)+'%'})
 $('#runInfo').textContent=train.length+' training rows · '+b+' of '+test.length+' test rows evaluated'
 await new Promise(resolve=>setTimeout(resolve,42))
 }
 if(id!==runId||!bars.isConnected)return
 $('#start').disabled=false
 let f1=mat.map(M=>avg(M.map((r,j)=>2*r[j]/(sum(r)+sum(M.map(row=>row[j]))))))
 $('#report').innerHTML='<div class=notice>Highest accuracy on this split · '+models.filter((m,j)=>scores[j]===Math.max(...scores)).join(' and ')+'</div>'+table(['Model','Accuracy','Macro F1'],models.map((m,j)=>[m,fmt(scores[j]*100)+'%',fmt(f1[j]*100)+'%']))
}
function lossSurface(penTools,points,path,angle,tilt,scale){
 const {g,line,pt,txt}=penTools
 g.fillStyle='#f5f8ff';g.fillRect(0,0,600,385)
 const sx=avg(points.map(p=>p[0])),sy=avg(points.map(p=>p[1])),sxx=avg(points.map(p=>p[0]**2)),sxy=avg(points.map(p=>p[0]*p[1])),syy=avg(points.map(p=>p[1]**2))
 const loss=(w,b)=>Math.max(0,w*w*sxx+2*w*b*sx+b*b-2*w*sxy-2*b*sy+syy)
 const pos=([w,b])=>{
 let u=w-.7,v=b-.4
 return [300+scale*159*(Math.cos(angle)*u-Math.sin(angle)*v),235+scale*(105*Math.sin(tilt)*(Math.sin(angle)*u+Math.cos(angle)*v)-58*Math.log1p(loss(w,b))*Math.cos(tilt))]
 }
 const mesh=arr(25,i=>arr(25,j=>pos([i/12-.3,j/12-.6])))
 mesh.forEach((row,i)=>row.forEach((p,j)=>{if(i)line(...mesh[i-1][j],...p,'#306adb77');if(j)line(...row[j-1],...p,'#306adb77')}))
 path.forEach((p,j)=>{if(j)line(...pos(path[j-1]),...pos(p),orange,3);pt(...pos(p),3,orange)})
 pt(...pos(path.at(-1)),9,'white');pt(...pos(path.at(-1)),7,'#f45a15')
 txt('Loss surface · height = ln(1 + MSE)',16,24);txt('Slope w × intercept b   /   Orange: gradient steps',16,373)
}

// Load the detector only when a photo or camera is requested.
let faceReady
function loadFaces(){
 if(!faceReady&&!document.createElement('canvas').getContext('webgl2'))return Promise.reject(new Error('WebGL'))
 const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14'
 if(!faceReady)faceReady=import(base+'/vision_bundle.mjs').then(async ({FilesetResolver,FaceDetector})=>
   FaceDetector.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{
    baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite'},
    runningMode:'IMAGE',minDetectionConfidence:0.3
   })).catch(error=>{faceReady=null;throw error})
 return faceReady
}
function mountFaces(){
 const sim=$('.split'),host=document.createElement('section')
 host.id='faces'
 sim.before(host)
 host.innerHTML=`<style>
 #faces [hidden]{display:none!important}
 #faces .actions{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
 #faces button{padding:10px 13px}
 #faces .preview{display:grid;place-items:center;min-height:225px;background:var(--tint);border-radius:14px;overflow:hidden;text-align:center}
 #faces canvas{display:block;max-height:55vh;width:auto;height:auto;max-width:100%;object-fit:contain}
 #faces .empty{padding:25px;color:var(--sub)}
 #faces .empty svg{display:block;margin:0 auto 14px;color:var(--accent)}
 #faces .total{font-size:40px;line-height:1.2;color:var(--accent);display:block}
 #faces input[type=range]{display:block;width:100%;margin-top:12px;accent-color:var(--accent)}
 #faces output{float:right;color:var(--accent)}
 #faces .scores{max-height:175px;overflow:auto;font-size:14px}
 #faces .scores div{padding:6px 0;border-bottom:1px solid var(--edge)}
 #faces p{font-size:14px;color:var(--sub);margin-bottom:0}
 @media(max-width:570px){#faces .actions{display:grid;grid-template-columns:1fr 1fr}#faces button{padding:10px 4px}}
 </style><div class=split><div class=panel>
 <div class=actions><button class=primary id=photoBtn>Upload image</button><button id=camBtn>Live camera</button><button id=clearFaces>New / Clear</button><button id=eduBtn>Educational mode ↓</button></div>
 <input hidden type=file accept="image/jpeg,image/png,image/webp" id=faceFile>
 <div class=preview><div class=empty><svg width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M5 17V6H16M40 6H51V17M5 39V50H16M40 50H51V39M21 21v4m14-4v4M19 33q9 10 18 0"/></svg><b>Try a portrait or group photo</b><br>Use good light and keep faces close to the camera.</div><canvas hidden aria-label="Detected faces with confidence scores"></canvas></div>
 <p role=status></p></div>
 <div class=panel><small>Faces detected</small><strong class=total>—</strong>
 <label>Confidence threshold <output>55%</output><input type=range min=30 max=100 value=55></label>
 <div class=scores></div><p>Raise the threshold to hide weaker matches. Small or partially hidden faces may be missed.</p>
 <p>MediaPipe BlazeFace runs on this device. Images stay in your browser. The model downloads on first use.</p></div></div>
 <h2>Educational mode · Sliding window</h2>`
 const find=s=>host.querySelector(s),out=find('canvas'),ctx=out.getContext('2d'),raw=document.createElement('canvas'),g=raw.getContext('2d')
 const file=find('#faceFile'),slider=find('[type=range]'),status=find('[role=status]'),cam=find('#camBtn'),video=document.createElement('video')
 video.muted=true;video.playsInline=true
 let version=0,stream,frame,results=null,last=0
 const ready='Choose a JPG, PNG or WebP image, or allow camera access for live detection.'
 function clear(message=ready){
  version++;cancelAnimationFrame(frame)
  if(stream)stream.getTracks().forEach(t=>t.stop())
  stream=null;video.srcObject=null;results=null;file.value=''
  cam.textContent='Live camera'
  out.width=raw.width=1;out.hidden=true;find('.empty').hidden=false
  find('.total').textContent='—';find('.scores').replaceChildren();status.textContent=message
 }
 function paint(){
  if(!results)return
  const hits=results.filter(d=>d.categories[0].score>=slider.value/100)
  find('.empty').hidden=true;out.hidden=false
  ctx.drawImage(raw,0,0)
  const unit=Math.max(1,raw.width/590,raw.height/420)
  ctx.lineWidth=2.5*unit;ctx.font='bold '+13*unit+'px Arial'
  find('.total').textContent=hits.length
  const rows=hits.map(({boundingBox:b,categories},i)=>{
   const score=(100*categories[0].score).toFixed(1)+'%',label='#'+(i+1)+'  '+score
   const w=ctx.measureText(label).width+12*unit,h=22*unit
   const x=Math.max(0,Math.min(b.originX,out.width-w)),y=Math.max(0,b.originY-h)
   ctx.strokeStyle='#29f4aa';ctx.strokeRect(b.originX,b.originY,b.width,b.height)
   ctx.fillStyle='#083c37';ctx.fillRect(x,y,w,h);ctx.fillStyle='white';ctx.fillText(label,x+6*unit,y+15*unit)
   return '<div>Face '+(i+1)+'<b style="float:right">'+score+'</b></div>'
  }).join('')||'No matches at this threshold. Try a closer view or lower the threshold.'
  if(rows!==find('.scores').innerHTML)find('.scores').innerHTML=rows
 }
 function scan(source,model,w,h){
  const scale=Math.min(1,1600/Math.max(w,h)),width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale))
  if(raw.width!==width||raw.height!==height||out.hidden){
   out.width=raw.width=width;out.height=raw.height=height
  }
  g.drawImage(source,0,0,width,height)
  results=model.detect(raw).detections
  // Scan overlapping crops for smaller faces in group photos.
  if(source!==video){
   const tile=document.createElement('canvas'),c=tile.getContext('2d')
   const side=tile.width=tile.height=Math.round(Math.min(width,height)*0.84)
   if(side>48){
    const nx=Math.min(6,Math.ceil((width-side)/(side*.65)))
    const ny=Math.min(6,Math.ceil((height-side)/(side*.65)))
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
     const x=Math.round((width-side)*i/nx),y=Math.round((height-side)*j/ny)
     c.drawImage(raw,x,y,side,side,0,0,side,side)
     for(const d of model.detect(tile).detections){
      d.boundingBox.originX+=x;d.boundingBox.originY+=y;results.push(d)
     }
    }
    const kept=[]
    for(const d of results.sort((a,b)=>b.categories[0].score-a.categories[0].score)){
     const a=d.boundingBox
     if(!kept.some(({boundingBox:b})=>{
      const w=Math.max(0,Math.min(a.originX+a.width,b.originX+b.width)-Math.max(a.originX,b.originX))
      const h=Math.max(0,Math.min(a.originY+a.height,b.originY+b.height)-Math.max(a.originY,b.originY))
      return w*h/(a.width*a.height+b.width*b.height-w*h)>.3
     }))kept.push(d)
    }
    results=kept
   }
  }
  paint()
 }
 slider.oninput=()=>{find('output').value=slider.value+'%';paint()}
 find('#clearFaces').onclick=()=>{clear();slider.value=55;slider.oninput()}
 find('#eduBtn').onclick=()=>{clear();find('h2').scrollIntoView({block:'center'});if(!timer&&pref.auto)play()}
 find('#photoBtn').onclick=()=>file.click()
 file.onchange=async()=>{
  const photo=file.files[0];if(!photo)return
  stop();clear('Loading face detector…')
  const id=version
  let bitmap,error='Detector unavailable. Check your connection and try again.'
  try{
   const model=await loadFaces();if(id!==version)return
   error='Cannot read this image. Try a JPG, PNG or WebP photo.'
   bitmap=await createImageBitmap(photo);if(id!==version)return
   error='Detection failed. Try a smaller image or check browser graphics support.'
   scan(bitmap,model,bitmap.width,bitmap.height)
   status.textContent='Photo analyzed · Change the threshold to compare results.'
  }catch(e){if(id===version)clear(e.message==='WebGL'?'Enable hardware acceleration or use a WebGL 2 browser. Educational mode is still available.':error)}finally{bitmap?.close()}
 }
 cam.onclick=async()=>{
  if(stream)return clear()
  if(!navigator.mediaDevices?.getUserMedia)return clear('Camera unavailable. Use HTTPS or upload a photo.')
  stop();clear('Loading face detector…')
  const id=version
  let error='Detector unavailable. Check your connection and try again.'
  try{
   const model=await loadFaces();if(id!==version)return
   error='Camera unavailable. Allow camera access, close other camera apps or upload a photo.'
   status.textContent='Waiting for camera permission…'
   const media=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960}},audio:false})
   if(id!==version){media.getTracks().forEach(t=>t.stop());return}
   stream=media;video.srcObject=media;cam.textContent='Stop camera'
   media.getVideoTracks()[0].onended=()=>{if(id===version)clear('Camera disconnected. Try again.')}
   await video.play();if(id!==version)return
   status.textContent='Live · Select Stop camera or New / Clear to end the session.'
   function loop(time){
    if(id!==version)return
    if(video.readyState>=2&&time-last>=80){
     try{scan(video,model,video.videoWidth,video.videoHeight);last=time}
     catch{clear('Unable to process this frame. Restart the camera or upload a photo.');return}
    }
    frame=requestAnimationFrame(loop)
   }
   frame=requestAnimationFrame(loop)
  }catch(e){if(id===version)clear(e.message==='WebGL'?'Enable hardware acceleration or use a WebGL 2 browser. Educational mode is still available.':error)}
 }
 const cleanup=()=>{clear();window.removeEventListener('pagehide',cleanup);window.removeEventListener('hashchange',cleanup)}
 window.addEventListener('pagehide',cleanup);window.addEventListener('hashchange',cleanup)
 clear()
}
