const lab=(()=>{
const archive=[...sprint.all,...sprint.spelling],db=archive.filter(sprint.eligible),by=Object.fromEntries(archive.map(a=>[a.question_id,a])),key='hx-written-exam.v1',past='Past Exam Question'
let state={log:{},papers:[]},clock,live
try{state=JSON.parse(localStorage.getItem(key))||state}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('无法保存本机进度，请检查存储空间')}}
const {norm,exact}=sprint
const fav=a=>!!state.log[a.question_id]?.star
const log=a=>state.log[a.question_id]||(state.log[a.question_id]={miss:0})
const fieldCount=list=>new Set(list.map(a=>a.field)).size
const bad=a=>(state.log[a.question_id]||{}).wrong
const levels=['基础','标准','提高','综合']
const modes=['综合模拟考试','历年真题原题','真题变式训练','高频考点训练','真题错题重练','真题综合模拟','课程模拟','全部错题重练','实物切片盲测','光镜专项','电镜专项','中文看词拼英文','高频易混鉴别 · 英文线索','收藏重练','单章节训练','限时模拟','历史错题 · 含已掌握','全覆盖扫盲','完全随机挑战','易混结构识图']
const select=(id,label,list,sel=0)=>`<label>${label}<select id="x${id}">${list.map((s,i)=>`<option value="${i}" ${i===sel?'selected':''}>${enc(s)}</option>`).join('')}</select></label>`
const modeName=a=>a.kind==='真题变式'?'AI Generated Practice · 真题变式':a.kind
const jump=(id,text,cls='soft')=>`<button class="${cls}" data-ex="${id}">${enc(text)}</button>`
const entry=()=>link('exam',state.open?'继续识图考试 →':'开始考试 →','primary examEntry')
function rememberScreen(screen,r){
 if(route==='exam')history.replaceState({atlasExam:screen,at:r&&r.at,index:r&&r.i},'',location.href)
}
const duos=[
 ['角化与未角化','Xprint04_1','QA1'],['变移与假复层纤毛柱状上皮','V103','QC16'],
 ['肥大细胞与浆细胞','Xtextbook-connective-mast-metachromasia_1','QA15'],['肌腱与骨骼肌','P33','P2'],
 ['心肌与平滑肌','P3','Xs06_1'],['三联体与二联体','QC37','Xem13_1'],
 ['两类星形胶质细胞','V99','V100'],['髓鞘与无髓纤维','QB19','XA33_1'],
 ['大动脉与中动脉','P6','XL48_1'],['淋巴结与脾','P7','P8'],['胸腺与淋巴结','P9','P7'],
 ['胃与十二指肠','P16','P17'],['阑尾与结肠','P18','P19'],['壁细胞与主细胞','XB15_1','XB12_1'],
 ['肾小体与滤过屏障','QA7','QA21'],['附睾与输精管','P29','P30'],['两种感觉小体','QD8','QB8']
]
function duo(i){
 const [title,...ids]=duos[i]
 modal(`<h2>${title}</h2><div class="duo38">${ids.map(id=>{const a=by[id];return `<section><a target="_blank" rel="noopener" href="${enc(a.source_url)}"><img alt="${enc(a.target_name_cn)}" src="${enc(a.source_url)}"></a><b>${enc(a.target_name_cn)}<br>${enc(a.target_name_en)}</b><p>${enc(a.explanation_cn)}</p></section>`}).join('')}</div><small>点击图片打开原图</small><div class="line">${jump('duo:'+((i+duos.length-1)%duos.length),'上一组')}${jump('duo:'+((i+1)%duos.length),'下一组','primary')}</div>`)
 $('overlay').firstElementChild.classList.add('large')
}
function setup(restoreOptions=true){
 rememberScreen('setup')
 const errors=db.filter(bad)
 el.innerHTML=`<section class="paperX panel"><div class="line"><h1>组胚识图考试</h1>${link('today','返回复习','bare')}</div>
 ${dashboard()}<p class="muted">模拟卷交卷后看解析。专项可逐题核对。下方组卷选项可选 Word 范围、TEM 或 SEM，快捷按钮使用默认设置。</p>
 ${state.open?'<div class="line">'+jump('resume','继续上次考试 · '+(state.open.i+1)+' / '+state.open.paper.length,'primary')+'<small>交卷前保留当前试卷</small></div>':''}
 <div class="rush38">${fast.map(([m,label,n])=>{
 const count=fieldCount(pool(m)),setting=m===14
 return `<button class="soft" data-ex="fast:${m}" ${(!setting&&(!count||state.open))?'disabled':''}><b>${label}</b><small>${setting?'选择章节 ↓':Math.min(n,count)+(m===8?' / 33 项':m===15?' 题 · 30 分钟':' 题')}</small></button>`
 }).join('')}</div>
 <details class="notes38"><summary>高频易混双图对照 · ${duos.length} 组</summary><div class="chips">${duos.map(([title],i)=>jump('duo:'+i,title,'chip')).join('')}</div></details>
 <details class="notes38"><summary>切片盒 33 项如何组卷</summary><p>按原清单组卷，${sprintData.filter(a=>a.specimen&&a.source_url.includes('practical-photos')).length} 张实拍，其余采用同类课程或图谱视野。足底、手指和头皮合并为皮肤，不猜部位。神经按周围神经认，血管问指定血管。肌肉按组织作答。</p></details>
 <details class="notes38"><summary>易混对照 · 分系统查看与练习</summary>${sprintFocus.map(([c,title],i)=>`<details><summary>${title}</summary>${jump('unit:'+i,'练这一组','soft')}${sprint.recall.filter(q=>q.unit===title).map(q=>`<p><b>${enc(q.target_name_cn)} · ${enc(q.target_name_en)}</b><br>${enc(q.explanation_cn)}</p>`).join('')}</details>`).join('')}</details>
 <div class="line">${link(plates.href(),'教材填图 · 纸上默写 →','soft')}</div><div class="examOpts">
 ${select('mode','组卷方式',modes,params[0]==='wrong'?7:0)}
 ${select('chapter','章节',['全部章节',...names])}
 ${select('scope','图像',['全部','仅光镜 LM','仅电镜 EM','仅实物切片'])}
 ${select('em','电镜范围',['Word 80% + 拓展 20%','仅 Word 明确项','全部电镜','TEM','SEM'])}
 ${select('type','考查层次',['全部类型','Cell','Tissue','Structure','Organ'])}
 ${select('level','难度',levels,1)}
 ${select('num','题量',['5','10','20','30','50','33'],1)}
 ${select('time','限时',['不限时','15 分钟','30 分钟','45 分钟'])}
 ${select('wrong','以前做错的题',['加入并优先练习','排除未掌握题'])}
 </div><label>指定考点<input id="xfocus" placeholder="输入中文或英文，如 Podocyte" list="xterms"></label>
 <datalist id="xterms">${[...new Set(db.map(a=>a.target_name_en))].map(s=>'<option>'+enc(s)+'</option>').join('')}</datalist>
 <label id="xreasonWrap">错因筛选<select id="xreason"><option value="">全部错因</option>${sprint.reasons.map(x=>'<option>'+x+'</option>').join('')}</select></label><p id="xavail"></p><small>基础以典型光镜图为主，标准加入电镜，提高优先多标记及形态判断，综合混合各层次。题量按图计，独立视野不足时只出可用题。易混鉴别为英文线索题，拼写为中译英。错题连续两次答对后移出待复习，历史记录仍保留。</small>
 <div class="line">${jump('start','开始考试','primary')}${jump('wrong','错题本 · '+errors.length)}</div>
 <div id="xhistory"></div></section>`
 $('xmode').onchange=()=>{}
 const fields=Array.from(el.querySelectorAll('select,input'));
 const prefsKey='examOptions:'+ (params[0]||'normal');
 const prefs=restoreOptions&&trail.get(prefsKey);
 for(const e of fields){
  if(prefs&&prefs[e.id]!=null)e.value=prefs[e.id];
  e.oninput=()=>{const options={};for(const f of fields)options[f.id]=f.value;trail.put(prefsKey,options);refresh()}
 }
 refresh()
 $('xhistory').innerHTML='<h3>最近试卷</h3>'+state.papers.map((r,i)=>jump('report:'+i,new Date(r.at).toLocaleString()+' · '+r.score+' 分','chip')).join('')
}
const fast=[[17,'全覆盖扫盲',30],[18,'随机挑战',20],[19,'易混识图',20],[8,'切片盲测',33],[9,'光镜随机',30],[10,'电镜随机',20],[11,'高频拼写',50],[12,'易混鉴别',20],[7,'待复习错题',50],[0,'全章节混合',30],[14,'单章节训练',20],[15,'限时模拟',30],[13,'我的收藏',50],[16,'历史错题',50]]
function pool(m){
 const active=m===7?weak():null
 return db.filter(a=>{
  if(m===19)return !sprint.text(a)&&(sprint.recall.some(b=>b.kp===a.kp)||/muscle|tendon|artery|vein|capillary|sinusoid|follicle|junction|gland|cell|cilia|microvill|nerve fiber|tubule|duct|triad|dyad|liver|pancreas|spleen|thymus|lymph node|ileum|colon|duodenum|appendix|ureter|bladder|testis|epididymis|deferens/i.test(a.target_name_en))
  if(m===7&&!sprint.text(a))return active.has(a.kp)
  if(m===7||m===4)return bad(a)&&(m===7||a.kind===past)
  if(m===16)return state.log[a.question_id]?.miss>0
  if(m===13)return fav(a)
  if(m===11||m===12)return a.image_type===(m===11?'Spelling':'Recall')
  if(sprint.text(a))return false
  if(m===8)return !!a.specimen
  if(m===9||m===10)return !a.specimen&&a.image_type===(m===9?'LM':'EM')
  return [true,a.kind===past,a.kind==='真题变式',a.frequency>=3,false,a.kind===past,['课程识图','AI Generated Practice'].includes(a.kind)][m]??true
 })
}
function options(){
 const get=s=>+$('x'+s).value,m=get('mode'),c=get('chapter'),t=get('type'),l=get('level'),f=norm($('xfocus').value),s=get('scope')
 const wrong=[4,7,16].includes(m),reason=$('xreason').value
 $('xreasonWrap').hidden=!wrong
 const list=pool(m).filter(a=>(a.image_type!=="EM"||[true,a.core,true,a.view==="TEM",a.view==="SEM"][get("em")])&&(!c||c===a.chapter+1)&&(!t||a.question_type===$('xtype').selectedOptions[0].text)&&
 (!s||(s===3?!!a.specimen:!a.specimen&&a.image_type===(s===1?'LM':'EM')))&&
 (!f||[a.target_name_cn,...sprint.variants(a)].some(x=>norm(x).includes(f)))&&(l!==0||a.difficulty===1||sprint.text(a))&&
 (wrong?(!reason||state.log[a.question_id]?.reason===reason):!get('wrong')||!bad(a)))
 return {list,m,l,em:get('em'),n:[5,10,20,30,50,33][get('num')],min:15*get('time')||(m===15?30:0)}
}
function refresh(){
 const {list,m,n,min}=options(),num=make({...options(),preview:true}).paper.length,missing=m===14&&!+$('xchapter').value
 $('xavail').textContent=missing?'请选择一个章节。':'符合条件 '+list.length+' 条记录 · 本次 '+Math.min(num,n)+' 题'+(min?' · '+min+' 分钟':'')+(m===5?' · 尽量按原卷 75∶45 分配':'')
 el.querySelector('[data-ex=start]').disabled=!num||!!state.open||missing
}

const images=db.filter(a=>!sprint.text(a))
const forms=new Map()
for(const a of [...images,...archive]){
 const words=[...sprint.accepted(a)]
 a.kp=words.map(w=>forms.get(w)).find(Boolean)||norm(a.target_name_en)
 for(const w of words)if(!forms.has(w))forms.set(w,a.kp)
}
const targetKey=t=>{
 const v=t.replace(/ \(.+\)$/,'')
 return forms.get(norm(v))||norm(v)
}
const required=[...checklist[0].filter((_,i)=>i<=17||[23,24,27,28,33,34,35,39,40,41,46,49,53,54,57,58,60,61,62,63,65,67,72,75,76,79].includes(i))]
const sem=new Set('A9 A14 A19 A45 B4 QC33 A46 em-page-45 em-page-31 QC27'.split(' '))
const uncertain=new Set(['A38'])
for(const a of images){
 a.view||=a.specimen?'Specimen':a.image_type==='LM'?'LM':sem.has(a.image_id)?'SEM':uncertain.has(a.image_id)?'EM': 'TEM'
 a.core=a.image_type==='EM'&&required.some(t=>targetKey(t)===a.kp)
 a.organ||=a.question_type==='Organ'?a.target_name_en:'未指定'
}
function stats(){
 const res=new Map()
 for(const a of images){
  const s=state.log[a.question_id]
  if(!s)continue
  const v=res.get(a.kp)||{n:0,miss:0,run:0}
  v.n+=s.attempts??((s.miss||0)+(s.streak||0));v.miss+=s.miss||0
  if((s.at||0)>=(v.at||0)){v.at=s.at;v.last=a.field;v.errors=s.errors;v.run=s.streak||0;v.wrong=s.wrong}
  res.set(a.kp,v)
 }
 for(const [k,v] of res){
  const h=state.points?.[k]
  if(h)Object.assign(v,h)
 }
 return res
}
function weak(){return new Set([...stats()].filter(([,v])=>v.wrong).map(([k])=>k))}
function dashboard(){
 const st=stats(),points=list=>[...new Map(list.map(a=>[a.kp,a])).values()]
 function line(list){
  const p=points(list),n=p.filter(a=>st.get(a.kp)?.n).length
  const logs=list.map(a=>state.log[a.question_id]).filter(Boolean)
  const total=logs.reduce((n,s)=>n+(s.attempts??(s.miss+s.streak||0)),0)
  return n+'/'+p.length+' · '+Math.round(100*n/(p.length||1))+'%　正确率 '+(total?Math.round(100*(1-logs.reduce((n,s)=>n+s.miss,0)/total))+'%':'—')
 }
 const pts=points(images),unseen=pts.filter(a=>!st.get(a.kp)?.n)
 return `<details class="notes38"><summary>识图进度　${line(images)} · 未考 ${unseen.length}</summary>
 <p>${fieldCount(images)} 个去重视野 · 连对两次视作掌握 · 旧记录仅能按错误次数和现存连对数估算。</p>
 ${jump('gap:all','只练未考内容','primary')}
 ${names.map((title,i)=>{
 const list=images.filter(a=>a.chapter===i)
 return '<details><summary>'+title+'　'+line(list)+'</summary>'+jump('gap:'+i,'练本章未考')+points(list).map(a=>{
 const v=st.get(a.kp)
 return '<p>'+enc(a.target_name_en)+' · '+(!v?.n?'已建题，未考':v.run>=2?'已掌握':v.n===v.miss?'从未答对':'已考')+' · '+(v?.n||0)+' 次'+(v?.errors>=2?' · 连错 '+v.errors:v?.wrong?' · 待复测':'')+'</p>'
 }).join('')+'</details>'
 }).join('')}
 <details><summary>课程易混词中尚无图题的内容</summary>${names.map((t,i)=>'<p>'+t+' · '+enc(points(sprint.recall.filter(a=>a.chapter===i&&!pts.some(p=>p.kp===a.kp))).map(a=>a.target_name_en).join(' / ')||'—')+'</p>').join('')}</details>
 <p>已对照《电镜掌握内容》。壁细胞状态、曲小管近远段分计，杆状内皮合并。未定镜型不计入指定镜型。相同术语跨章节合并练习。</p>
 ${[...checklist,required].map((items,i)=>{
 const rows=items.map((t,j)=>{
 const qs=images.filter(a=>a.image_type===(i===2?'LM':'EM')&&!a.specimen&&t.split(' / ').some(x=>a.kp===targetKey(x))&&(!(i===0&&[50,81,84].includes(j))||a.chapter===11||(j===50&&a.chapter===8)))
 const ok=qs.length&&t.split(' / ').every(x=>qs.some(a=>a.kp===targetKey(x)))&&['TEM','SEM'].every(v=>!t.includes(v)||qs.some(a=>a.view===v))
 return [t,ok,ok&&qs.some(a=>state.log[a.question_id]?.attempts)]
 })
 return '<details><summary>'+['电镜清单','电镜拓展参考','光镜三器官示例','Word 明确项'][i]+' · 已建 '+rows.filter(x=>x[1]).length+'/'+items.length+' · 已考 '+rows.filter(x=>x[2]).length+'</summary>'+rows.map(([t,ok,seen])=>'<p>'+enc(t)+' · '+(seen?'已考':ok?'已建':'缺图或待核')+'</p>').join('')+'</details>'
 }).join('')}</details>`
}
function make({list,m,l,n,min,em=0}){
 const st=stats(),recent=new Set(state.papers.slice(0,3).flatMap(r=>r.paper.flat().map(id=>by[id]?.field)))
 const recentPoints=new Set(state.papers.slice(0,3).flatMap(r=>r.paper.flat().map(id=>by[id]?.kp)))
 const fresh=a=>!recent.has(a.field)&&!recentPoints.has(a.kp)
 const urls=new Set(),used=new Set(),terms=new Set(),paper=[]
 const score=a=>{
  if(m===18)return Math.random()
  const v=st.get(a.kp),s=state.log[a.question_id]
  if(m===7&&v?.last===a.field)return 1e6+Math.random()
  return (m===17?(v?.n||0)*100:(v?.n?60+Math.min(20,v.n)*3:0))+(recent.has(a.field)?160:0)+(recentPoints.has(a.kp)?90:0)+(v?.last===a.field?20:0)+(s?.attempts||0)*2+Math.random()-(m===11?(a.weight||0):0)-(l===2&&a.difficulty===3?.4:0)
 }
 const rank=list.map(a=>[score(a),a]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
 function fill(count,filter){
  for(const a of rank){
   if(count<=0||paper.length>=n)break
   if(!filter(a)||(!sprint.text(a)&&urls.has(a.source_url))||used.has(a.field)||terms.has(a.kp))continue
   const group=a.group?list.filter(b=>b.group===a.group):[]
   const part=group.length>1&&l>=2&&![17,18].includes(m)&&group.every(b=>!terms.has(b.kp)&&fresh(b))?group:[a]
   urls.add(a.source_url);used.add(a.field);part.forEach(q=>terms.add(q.kp));paper.push(part.map(q=>q.question_id));count--
  }
 }
 const emQ=a=>a.image_type==='EM'
 if(m!==18&&(m===5||m===10||rank.length&&rank.every(emQ)||[0,15].includes(m))){
  const target=Math.min(fieldCount(rank.filter(emQ)),m===10||rank.every(emQ)?n:Math.round(n*(m===5?45/120:.33)))
  if(!em&&m!==17){
   const other=Math.round(target*.2)
   const quota=(count,core)=>{
    const matches=a=>emQ(a)&&a.core===core
    const limit=paper.length+count
    fill(Math.round(count*.25),a=>matches(a)&&fresh(a)&&st.get(a.kp)?.wrong)
    fill(Math.min(limit-paper.length,Math.round(count*.15)),a=>matches(a)&&fresh(a)&&st.get(a.kp)?.run>=2)
    fill(limit-paper.length,matches)
   }
   quota(target-other,true);quota(other,false)
  }
  fill(target-paper.length,emQ)
 }
 if([0,15].includes(m)){
  fill(Math.round(n*.17),a=>a.specimen)
  fill(Math.round(n*.13),a=>fresh(a)&&st.get(a.kp)?.wrong&&!emQ(a)&&!a.specimen)
  fill(Math.round(n*.07),a=>fresh(a)&&st.get(a.kp)?.run>=2&&!emQ(a)&&!a.specimen)
  fill(n,a=>!emQ(a)&&!a.specimen)
 }
 fill(n,()=>true)
 const shuffled=shuffle(paper)
 return {paper:shuffled,prompts:Object.fromEntries(shuffled.flat().map(id=>[id,sprint.prompt(by[id])])),checked:{},answers:{},i:0,end:min?Date.now()+60000*min:0,mode:m}
}
function photo(part,graded=false){
 const a=by[part[0]],area=$('xpic')
 if(sprint.text(a))return
 area.innerHTML=stageHTML('blank',true).replace('src="blank.jpg"','')+(graded?'<div class="line"><button id="raw38" class="soft">查看未处理原图</button><a class="bare" target="_blank" rel="noopener" href="'+enc(a.source_url)+'">打开原图 ↗</a></div>':'')
 const img=$('micro'),orig=new Image(),retry=$('retryImg')
 img.style.visibility='hidden'
 setupStage()
 const load=()=>{
  retry.hidden=true
  orig.src=a.source_url
 }
 const fail=()=>{retry.hidden=false;img.style.visibility='hidden'}
 orig.onerror=fail
 retry.onclick=e=>{e.stopPropagation();load()}
 orig.onload=()=>{
  if(!img.isConnected)return
  const W=orig.naturalWidth,H=orig.naturalHeight
  let left=0,top=0,right=1,bottom=1,k=a.image_id
  // Crop only the external slide captions; retain the source's nonverbal markers.
  if(/^Q[AC]/.test(k))top=k==='QA8'?.163:k[1]==='A'?.222:.151
  if(/^Q[BD]/.test(k))right=({QB2:.756,QD2:.748,QB6:.576,QB7:.607,QB8:.737,QB11:.66,QD11:.66,QB14:.6,QD14:.6,QB15:.595,QD15:.595,QB17:.62,QD17:.62,QB18:.52,QD18:.52,QB19:.705,QB20:.724,QB21:.649,QD21:.65,QB23:.68,QD23:.68,QB24:.62,QD24:.62,QB25:.6,QD25:.6,QD6:.56,QD8:.59,QD19:.688}[k]||.75)
  if(k==='QD7')right=.594
  if(k==='QB12'||k==='QD12'||k==='QD13')right=.679
  if(k==='QB20')right=.69
  if(k==='QB2')right=.725
  if(k==='QB1'||k==='QD1')right=.73
  if(a.question_id.startsWith('Y')&&/^L/.test(k)&&!['L2','L16','L18','L27','L58'].includes(k))top=.09
  if(a.question_id.startsWith('Y')&&['A26','A27','A40','A47','B11','B16','B19'].includes(k))top=.095
  if(k==='B18')top=.13
  if(k==='L47')top=.08
  if(k==='L36'||k==='L59'||k==='em-page-43')top=.075
  if(k==='QD3'){left=.23;right=1}
  if(k==='QA24')top=.18
  if(k==='QA15'||k==='QA16')top=.205
  if(k==='QA1'||k==='QA3'||k==='QA2'||k==='QA4'||k==='QA5'||k==='QA6'||k==='QA7'||k==='QA10'||k==='QA26'||k==='QA27'||k==='QA28'||k==='QA29')top=.17
  if(k==='QA1'||k==='QC29')bottom=.92
  if(k==='A46')top=.085
  if(k==='L13')bottom=.90
  if(a.crop)[left,top,right,bottom]=a.crop
  const canvas=document.createElement('canvas'),w=canvas.width=Math.round(W*(right-left)),h=canvas.height=Math.round(H*(bottom-top)),ctx=canvas.getContext('2d')
  ctx.drawImage(orig,-W*left,-H*top)
  for(const [x,y,b,h] of a.masks||[]){ctx.fillStyle="white";ctx.fillRect((x-left)*W,(y-top)*H,W*b,H*h)}
  if(a.mask){const [x,y,m,n]=a.mask;ctx.fillStyle='white';ctx.fillRect((x-left)*W,(y-top)*H,W*m,H*n)}
  const u=Math.min(w,h)/420
  part.forEach((id,i)=>{
   const q=by[id],p=q.annotation_coordinates
   if(!p.length)return
   let [x,y,b,d]=p.map((n,j)=>n*(j%2?H:W));x-=left*W;y-=top*H
   const arrow=q.annotation_type==='arrow'
   ctx.save();ctx.lineWidth=2.6*u;ctx.strokeStyle=ctx.fillStyle=graded?'#00745e':k==='em15'?'#0056db':'#e61430';ctx.shadowColor='white';ctx.shadowBlur=3*u;ctx.beginPath()
   if(arrow){
    b-=left*W;d-=top*H
    const r=Math.atan2(d-y,b-x)
    ctx.moveTo(x,y);ctx.lineTo(b,d);ctx.stroke();ctx.beginPath();ctx.moveTo(b,d)
    for(const sign of [-1,1])ctx.lineTo(b-12*u*Math.cos(r+sign*.43),d-12*u*Math.sin(r+sign*.43))
    ctx.closePath();ctx.fill()
   }else if(q.annotation_type==='circle')ctx.ellipse(x,y,b,d,0,0,2*Math.PI)
   else ctx.rect(x-b,y-d,2*b,2*d)
   ctx.stroke()
   if(part.length>1){
    const X=Math.max(14*u,Math.min(w-14*u,arrow?x:x+(i?1:-1)*(b+14*u))),Y=arrow?y:y-d
    ctx.beginPath();ctx.arc(X,Y,13*u,0,7);ctx.fill();ctx.font='bold '+17*u+'px sans-serif';ctx.textAlign='center';ctx.fillStyle='white';ctx.fillText(String.fromCharCode(65+i),X,Y+6*u)
   }
   ctx.restore()
  })
  const marked=canvas.toDataURL('image/jpeg',.96)
  img.src=marked;img.style.visibility='visible';img.dataset.ready='1'
  if(graded){
   let raw=false
   $('raw38').onclick=e=>{raw=!raw;img.src=raw?a.source_url:marked;e.currentTarget.textContent=raw?'返回考题标记图':'查看未处理原图'}
  }
 }
 load()
}

function tick(){
 const r=state.open;if(!r||!r.end)return
 const s=Math.ceil((r.end-Date.now())/1000)
 if(s<=0){finish();return}
 if($('xclock'))$('xclock').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
}
function show(r=state.open,graded=false){
 clearInterval(clock);live=r;rememberScreen(graded?'graded':'open',r)
 document.body.classList.remove('locked')
 const part=r.paper[r.i],a=by[part[0]],reveal=graded||!!r.checked?.[r.i],pair=part.length===2&&part.every(id=>by[id].annotation_coordinates?.length),word=sprint.text(a)
 const type=a.view||a.image_type
 const hasNext=r.i+1<r.paper.length
 el.innerHTML=`<div class="line quizhead"><b>${type}　${r.i+1} / ${r.paper.length}</b><b id="xclock">${graded?r.score+' 分':r.end?'':'不限时'}</b>${jump(graded?'summary':'pause',graded?'成绩报告':r.end?'离开 · 继续计时':'保存退出','bare')}</div>
 <div class="${word?'words38':'studygrid'} exam38">${word?'':'<div class="left" id="xpic"></div>'}<div class="panel paperX">
 ${pair?'<h3>'+(a.group==='n'?'Identify the cell labeled A and the structure labeled B.':'Identify the structures labeled A and B.')+'</h3>':''}
 ${part.map((id,i)=>{
 const q=by[id],stem=r.prompts?.[id]||q.question_text
 return `<section><div class="line"><b>${pair?String.fromCharCode(65+i):q.question_type}</b>${jump('fav:'+id,fav(q)?'★ 已收藏':'☆ 收藏','bare')}</div>
 ${pair?'':'<h3>'+enc(stem)+'</h3>'}${q.image_type==='Spelling'?'<h2>'+enc(q.target_name_cn)+'</h2>':''}
 ${reveal?explainQ(r,q,i>0&&a.topic===q.topic):`<input aria-label="English answer ${i+1}" data-xid="${id}" autocomplete="off" spellcheck="false" autocorrect="off" autocapitalize="none" placeholder="English answer" value="${enc(r.answers[id]||'')}">`}</section>`
 }).join('')}
 <div class="line acts38">${r.i?jump('go:'+(r.i-1),'上一题','bare'):''}${!reveal&&!r.end&&![0,5,15,18].includes(r.mode)?jump('check','核对答案','primary'):''}${hasNext?jump('go:'+(r.i+1),'下一题',reveal||r.end?'primary':'soft'):''}${graded?jump('summary','返回报告'):jump('submit','交卷','lite')}</div>
 <div id="xnav" class="chips"></div></div></div>`
 photo(part,reveal)
 const nav=()=>$('xnav').innerHTML=r.paper.map((p,i)=>jump('go:'+i,(i+1)+((graded||r.checked?.[i])?p.every(id=>exact(by[id],r.answers[id]||''))?' ✓':' ×':p.every(id=>(r.answers[id]||'').trim())?' •':''),i===r.i?'chip selected':'chip')).join('')
 nav()
 const fields=[...el.querySelectorAll('[data-xid]')]
 fields.forEach((e,i)=>{
  e.oninput=()=>{r.answers[e.dataset.xid]=e.value;save();nav()}
  e.onkeydown=ev=>{if(ev.key!=='Enter'||ev.isComposing)return;ev.preventDefault()
   if(fields[i+1])fields[i+1].focus()
   else el.querySelector('[data-ex="'+(r.end||[0,5,15,18].includes(r.mode)?hasNext?'go:'+(r.i+1):'submit':'check')+'"]')?.click()}
 })
 for(const e of el.querySelectorAll('[data-reason]'))e.onchange=()=>{log(by[e.dataset.reason]).reason=e.value;save()}
 if(!graded&&r.end){clock=setInterval(tick,500);tick()}
 window.scrollTo(0,0)
}
function category(a,val){
 return !val.trim()?0:sprint.typo(a,val)?4:a.image_type==='Spelling'?3:a.question_type==='Organ'?1:2
}
function explainQ(r,a,shared=false){
 const id=a.question_id,val=r.answers[id]||'',t=rev.topics[a.topic],right=exact(a,val),typo=right?'':sprint.typo(a,val)
 const alt=sprint.variants(a).filter(x=>norm(x)!==norm(a.target_name_en))
 const hint=sprint.recall.find(q=>exact(q,a.target_name_en))
 const root=a.root_breakdown||terms.find(w=>norm(w[1])===norm(a.target_name_en))?.[5]
 const reason=log(a).reason||sprint.reasons[category(a,val)]
 return `<p class="${right?'':'warn'}">${right?'✓':'×'} ${enc(val||'未作答')}${typo?'<br>疑似拼写错误 · '+typo:''}</p>
 <b>${enc(a.target_name_en)} · ${enc(a.target_name_cn)}</b>
 ${alt.length?'<p>同义词　'+enc(alt.join(' / '))+'</p>':''}
 ${right?'':`<label>错因<select data-reason="${id}">${sprint.reasons.map(x=>`<option ${x===reason?'selected':''}>${x}</option>`).join('')}</select></label>`}
 <p>${enc(a.explanation_cn)} ${enc(a.explanation_en||'')}</p>
 ${root?'<small>词根与构词　'+enc(root)+'</small>':''}
 ${a.contrast?'<p>鉴别　'+enc(a.contrast)+'</p>':hint&&hint.explanation_cn!==a.explanation_cn?'<p>'+enc(hint.explanation_cn)+'</p>':''}
 ${examNotes[a.target_name_cn]?'<p>换个位置怎么答　'+enc(examNotes[a.target_name_cn])+'</p>':''}
 ${!shared&&t?`${sources34(a.image_id,a.topic)}<details><summary>鉴别与基础知识</summary><p>${enc(t[4])}</p><p>${enc(t[1])}</p><p>${enc(t[2])}</p><p>${enc(t[3])}</p></details>`:''}
 <small>${enc(names[a.chapter])} · ${enc(modeName(a))} ${a.source_url?`<a href="${enc(a.source_url)}" target="_blank" rel="noopener">${enc(a.image_source)} ↗</a>`:''}</small>
 ${a.unit==='女性生殖'&&a.target_name_cn.includes('黄体细胞')?'<a href="https://www.histologyguide.com/slideview/MH-163-ovary/18-slide-1.html" target="_blank" rel="noopener">Histology Guide · MH 163</a>':''}${a.original?'<small>收录题干　'+enc(a.original[0])+'<br>资料答案　'+enc(a.original[2]+' · '+a.original[3])+'</small>':''}
 <div class="chips">${a.word?link('lex/'+a.chapter+'/'+a.word,'词表','chip'):''}${(a.related_terms||[]).map(k=>libraryLink(k,k,'chip')).join('')}${r.at?jump('focus:'+id,'同考点训练','chip'):''}</div>`
}
function record(r,id){
 const a=by[id],s=log(a),val=r.answers[id]||''
 if(!sprint.text(a)){
  state.points||={}
  const h=state.points[a.kp]||={run:0,errors:0}
  if(exact(a,val)){h.run++;h.errors=0;if(h.run>=2){h.wrong=false;for(const b of images)if(b.kp===a.kp&&state.log[b.question_id])state.log[b.question_id].wrong=false}}
  else{h.run=0;h.errors++;h.wrong=true}
 }
 s.errors=exact(a,val)?0:(s.errors||0)+1;s.at=Date.now();s.attempts=(s.attempts??((s.miss||0)+(s.streak||0)))+1
 if(exact(a,val)){
  s.streak=(s.streak||0)+1
  if(s.streak>=2)s.wrong=false
 }else{
  s.miss=(s.miss||0)+1;s.streak=0;s.wrong=true;s.reason=sprint.reasons[category(a,val)]
 }
}
function finish(){
 const r=state.open;if(!r)return
 clearInterval(clock);closeModal();let n=0,ok=0
 r.paper.forEach((part,i)=>part.forEach(id=>{
  n++;if(exact(by[id],r.answers[id]||''))ok++
  if(!r.checked?.[i])record(r,id)
 }))
 r.at=Date.now();r.score=Math.round(ok/n*100);r.ok=ok;r.n=n
 state.papers.unshift(r);state.papers.length=Math.min(15,state.papers.length);delete state.open;save();report(r)
}

function report(r){
 rememberScreen('report',r)
 live=r;let rows=[].concat(...r.paper).map(id=>by[id]),wrong=rows.filter(a=>!exact(a,r.answers[a.question_id]||''))
 function breakdown(key){
  const names=[...new Set(rows.map(key))]
  return names.map(k=>{const all=rows.filter(a=>key(a)===k),n=all.filter(a=>!wrong.includes(a)).length;return '<div class="line">'+enc(k)+'<b>'+n+' / '+all.length+' · '+Math.round(n/all.length*100)+'%</b></div>'}).join('')
 }
 function rank(type){
  let count=new Map()
  for(const a of db.filter(a=>a.question_type===type)){let n=(state.log[a.question_id]||{}).miss||0;if(n)count.set(a.target_name_en,(count.get(a.target_name_en)||0)+n)}
  return [...count].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>k+' ×'+v).join('、')||'暂无'
 }
 const near=wrong.filter(a=>sprint.typo(a,r.answers[a.question_id]||''))
 const repeat=Object.keys(state.log).filter(id=>by[id]&&state.log[id].miss>1).map(id=>by[id].target_name_en)
 el.innerHTML=`<article class="panel paperX"><h1>${r.score} / 100</h1><p>答对 ${r.ok} / ${r.n} 小问 · 正确率 ${(100*r.ok/r.n).toFixed(1)}% · 每小问等分</p>
 <div class="line">${jump('go:0','逐题看解析','primary')}${jump('wrong','错题重练')+jump('fast:7','重测待复习')}${jump('pause','再组一卷')}</div>
 <h3>章节</h3>${breakdown(a=>names[a.chapter])}<h3>考查层次与图像</h3>${breakdown(a=>a.question_type)}${breakdown(a=>a.specimen?'Specimen':a.image_type)}
 <h3>累计易错</h3><p>Cell　${enc(rank('Cell'))}</p><p>Structure　${enc(rank('Structure'))}</p><p>反复出错　${enc(repeat.join('、')||'暂无')}</p>
 <p>练习参考分（疑似拼写给半分） ${Math.round(100*(r.ok+near.length*.5)/r.n)} / 100 · 掌握度按严格分记录</p><h3>疑似拼写错误 · 仍按错答计</h3><p>${near.map(a=>sprint.typo(a,r.answers[a.question_id])).join('、')||'暂无'}</p><h3>错答与英文拼写核对</h3>${wrong.map(a=>jump('go:'+r.paper.findIndex(p=>p.includes(a.question_id)),(r.answers[a.question_id]||'未答')+' → '+a.target_name_en,'chip')).join('')||'全部正确'}</article>`;window.scrollTo(0,0)
}
function book(){
 rememberScreen('wrong')
 el.innerHTML=`<div class="panel paperX"><h1>识图考试错题本</h1><p>连续答对两次移出待复习，仍可按历史错题重练。已暂停的题目保留记录，暂不参与重测。</p>${jump('fast:7','直接重测','primary')+jump('retry','筛选错题')+jump('fast:16','含已掌握')} ${jump('pause','组卷设置')}
 ${archive.filter(bad).map(a=>`<p>${enc(names[a.chapter])} · ${enc(a.target_name_cn)} · ${enc(a.target_name_en)} ×${state.log[a.question_id].miss} · ${enc(log(a).reason||'未分类')} · 连对 ${log(a).streak||0}/2 ${sprint.eligible(a)?jump('focus:'+a.question_id,'练同类','chip'):'暂停出题'}</p>`).join('')||'<p>暂无错题</p>'}</div>`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ex]');if(!b)return
 const [act,x]=b.dataset.ex.split(':')
if(act==='gap'&&!state.open){
 const progress=stats(),list=pool(17).filter(a=>(x==='all'||a.chapter===+x)&&!progress.get(a.kp)?.n)
 if(!list.length)return toast('本组已覆盖')
 state.open=make({list,m:17,l:1,n:30,min:0});save();show();return
}
if(act==='duo'){duo(+x);return}
 if(act==='fast'||act==='unit'){
  if(act==='fast'&&+x===14){setup(false);$('xmode').value=14;refresh();$('xchapter').focus();$('xchapter').scrollIntoView({block:'center'});return}
  if(state.open){toast('请先完成上次试卷');return}
  const m=act==='unit'?12:+x,list=act==='unit'?sprint.recall.filter(a=>a.unit===sprintFocus[+x][1]):pool(m)
  if(!list.length){toast('暂无符合条件的题');return}
  const n=act==='unit'?list.length:fast.find(a=>a[0]===m)[2]
  state.open=make({list,m,n,l:3,min:m===15?30:0});save();show();return
 }
 if(act==='check'&&state.open&&!state.open.end&&![0,5,15,18].includes(state.open.mode)){
  const r=state.open;r.checked||={}
  if(!r.checked[r.i]){r.checked[r.i]=true;r.paper[r.i].forEach(id=>record(r,id));save()}
  show();return
 }
 if(act==='fav'){const a=by[x],s=log(a);s.star=!s.star;save();b.textContent=s.star?'★ 已收藏':'☆ 收藏';return}

 if(act==='start'&&!state.open){let cfg=options();if(!cfg.list.length)return;state.open=make(cfg);save();show()}
 if(act==='resume')show()
 if(act==='wrong')book()
 if(act==='pause'||act==='retry'||act==='focus'){clearInterval(clock);
  setup(act==='pause')
  if(act==='retry')$('xmode').value='7'
  if(act==='focus'){$('xfocus').value=by[x].target_name_en;if(sprint.text(by[x]))$('xmode').value=by[x].image_type==='Spelling'?11:12}
  refresh();window.scrollTo(0,0)
 }
 if(act==='go'){live.i=+x;save();show(live,!!live.at)}
 if(act==='report')report(state.papers[+x])
 if(act==='summary')report(live)
 if(act==='partial'&&state.open&&!state.open.end){
  const r=state.open,selected=[],checked={}
  r.paper.forEach((part,i)=>{if(r.checked?.[i]||part.some(id=>r.answers[id]?.trim())){checked[selected.length]=!!r.checked?.[i];selected.push(part)}})
  if(selected.length){r.paper=selected;r.checked=checked;r.i=0;finish()}
  return
 }
 if(act==='submit')modal('<h2>确认交卷？</h2><p>还有 '+[].concat(...state.open.paper).filter(id=>!(state.open.answers[id]||'').trim()).length+' 个小问未填。整卷交卷时，空白也计错。</p>'+(!state.open.end&&state.open.paper.some((part,i)=>state.open.checked?.[i]||part.some(id=>state.open.answers[id]?.trim()))?jump('partial','只结算做过的题'):'')+jump('finish','确认交卷','primary'))
 if(act==='finish')finish()
})
return {entry,page(){if((state.open||{}).end&&state.open.end<=Date.now())return finish();const h=history.state||{},paper=state.papers.find(p=>p.at===h.at);
 if(h.atlasExam==='open'&&state.open)return show();
 if(paper&&h.atlasExam==='graded'&&paper.paper[h.index]){paper.i=h.index;return show(paper,true)}
 if(paper&&h.atlasExam==='report')return report(paper);
 if(h.atlasExam==='wrong'||!h.atlasExam&&params[0]==='wrong')return book();
 setup()},leave(){clearInterval(clock)},exact,make,show,pool,photo}
})();
