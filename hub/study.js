(()=>{
'use strict'
const host=document.createElement('div'),root=host.attachShadow({mode:'open'}),$=s=>root.querySelector(s)
host.id='study-room';document.body.prepend(host)
const mode=document.createElement('style')
mode.textContent='body.new-room> :not(#study-room):not(script):not(style){display:none!important}body.new-room{margin:0!important;padding:0!important;display:block!important}#study-room[hidden]{display:none!important}'
document.head.append(mode)
root.innerHTML='<link rel="stylesheet" href="hub/study.css?v=2"><div id="app"></div>'
const names=['医学免疫学','生物化学','组织学与胚胎学','人体解剖学','马原','跨科联系'],short=['医免','生化','组胚','解剖','马原','跨科'],sids=[2,1,0,3,4],bases=['immunology/','biochemistry/','','anatomy/','mayuan/','connections/']
const captions=['从识别到应答','串联代谢路径','看切片辨结构','按部位找关系','梳理原理与材料题'],tabs=['开始复习','知识目录','刷题训练','考前冲刺']
const routes=[
['看免疫应答流程|#flow','按章刷题|#practice','疑问与易错点|#questions','缩写速查|#abbr','CD 分子|#cd','中英术语|#terms','跨科串讲|#bridges','课件与教材|#sources'],
['看代谢总图|#pathways','英文自测|#quiz','期末题型|#exam','复习小卡|#cards','英文缩写|#terms','简答题|#short','错题复练|#review','课件与来源|#sources'],
['第 4 版教材|#book','识图练习|#lab','考点补充|#focus','期末切片实训|#lab/practical','学长资料精要|#classics','光镜|#key','电镜|#lab/em','历年识图原题|#lab/past','章节自测|#quiz','错题回顾|#review','全部课件|#files'],
['笔记索引|#handbook','标本实训与拼写|specimen/','期末导读|#finals','血管与神经走行|routes/','图谱练习|#atlas','名解专项|#definitions','英文回忆|#quiz','错题重练|#quiz/again','术语|#terms','笔记来源|#sources'],
['复习逻辑链|#chain','按题型练习|#practice','考前速背|#cram','老师重点|#focus','20 分钟路线|#plan/20','简答速记|#practice/short/0/summary','逻辑链自测|#practice/mock/chain','模拟卷 A|#practice/mock/a','模拟卷 B|#practice/mock/b','考试说明|#exam']]
const colors=[['#e0ebff','#3e619b'],['#e4f0e7','#266d55'],['#f6e6de','#a15739'],['#eee8f8','#72539a'],['#f8eed7','#976d22']]
const icons={book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',look:'M16 16L22 22 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',star:'M5 3H19V21L12 16L5 21Z',back:'M3 10A9 9 0 1 1 5 18M3 4V10H9M12 7V12L15 14',user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',0:'M12 2L21 6V11Q21 18 12 22Q3 18 3 11V6ZM8 11H16M12 7V15',1:'M9 2H15M10 2V9L4 19Q3 22 6 22H18Q21 22 20 19L14 9V2M7 14Q10 12 13 14T18 15M11 18H12',2:'M5 21H20M8 18V21M8 3L12 2L15 10L11 12ZM10 12L11 14M14 7Q21 7 20 14Q20 19 15 19H7M4 16H13',3:'M10 5L12 3Q16 1 16 5L16 7H19Q22 8 20 12L18 14L14 12L10 16L11 20Q8 24 6 20L6 18H3Q0 16 4 12L7 13L12 8Z',4:'M5 3H20V21H5Q2 21 3 18V6Q3 3 5 3ZM7 3V17M3 19Q3 17 5 17H20M11 8H16M11 12H14'}
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`
const art=`<svg class="art" viewBox="0 0 320 245" aria-hidden="true" fill="none"><circle cx="173" cy="122" r="102" fill="#1a6052"/><g stroke="#6fa693" stroke-width=".7"><circle cx="173" cy="122" r="87"/><circle cx="173" cy="122" r="125" stroke-dasharray="2 6"/><path d="M0 123H320M173 8V232"/></g><g transform="rotate(-11 170 130)" stroke="#bde1cb" stroke-linecap="round" stroke-linejoin="round"><path d="M64 90Q115 74 166 105Q220 74 270 91V187Q222 168 166 199Q114 167 64 187Z" fill="#184b43" stroke-width="2"/><path d="M74 80Q124 68 166 100Q205 69 260 80V177Q213 165 166 193Q121 166 74 177Z" fill="#286d5e" stroke-width="2"/><path d="M166 100V193M89 101Q119 99 149 116M89 113Q120 111 149 128M89 125Q116 123 135 135M89 147Q116 144 149 160M89 158Q104 156 121 160M186 155Q213 143 244 144M186 166Q213 154 230 156" stroke-width="2"/><path d="M181 129L196 124L202 108L211 135L219 111L225 118L246 114" stroke="#ffcf88" stroke-width="3"/></g><g fill="#ebc683"><circle cx="71" cy="70" r="4"/><circle cx="263" cy="191" r="3"/><path d="M223 31L226 41L236 44L226 47L223 57L220 47L210 44L220 41Z"/></g></svg>`
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),enc=encodeURIComponent,dec=x=>{try{return decodeURIComponent(x)}catch{return ''}}
const norm=t=>String(t||'').normalize('NFKC').toLowerCase().replace(/[\s·—–_\-、，,.:：/()（）]/g,'')
const read=(k,def={})=>{try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}}
let mem=read('hx-room-v2'),account=null,saveError=false
function save(){try{localStorage.setItem('hx-room-v2',JSON.stringify(mem))}catch{saveError=true}}
for(const k of ['fav','grade','done','history'])mem[k]??={}
const url=x=>'../'+x,elink=(href,title,cls='secondary')=>`<a class="btn ${cls}" href="${esc(href)}">${esc(title)}</a>`
const buttons=(s,indices)=>indices.map(i=>{const [n,p]=routes[s][i].split('|');return elink(url(bases[s]+p),n)}).join('')
const toolset=s=>`<details class="box"><summary>全部${short[s]}功能与原始资料</summary><div class="links">${buttons(s,routes[s].map((_,i)=>i))}${elink(url(bases[s]+'#home'),'原课程首页')}${elink('dec15/#c'+s,'12 月资料与本地原页')}</div></details>`
const nav=`<header><div class="wrap line"><a class="brand" href="#start"><i>${ico('book')}</i><span>华西复习室</span></a><nav class="nav"><a href="#mine/wrong">${ico('back')}错题</a><a href="#mine/fav">${ico('star')}收藏</a><a href="#account">${ico('user')}账号</a></nav></div></header>`
let R=[],S=[],P=[],dict=new Map,chap=[],searchKey='',selected=[],revealed=false,group='',course='',limit=25,scrolls={},prev='',oldWrong=new Set,ready=false,err=false
const search=(val='',mini=false)=>`<form role="search" class="${mini?'mini':'hsearch'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="${icons.look}"/></svg><input aria-label="全站搜索" type="search" maxlength="90" placeholder="搜知识点、缩写、题目或资料" value="${esc(val)}" autocomplete="off"><button>搜索</button></form>`
const heart=(n,sub='')=>`<div class="line head"><h2>${esc(n)}</h2><small>${esc(sub)}</small></div>`
const slug=r=>'#item/'+r.id
const courseLink=(s,m=0)=>'#course/'+s+'/'+m
const cr=(s=-1,name='')=>`<div class="line crumb"><div class="flex"><a href="#start">复习室</a>${s>=0&&s<5?' / <a href="'+courseLink(s)+'">'+names[s]+'</a>':''}${name?' / '+esc(name):''}</div>${search('',true)}</div>`
const favorites=r=>`<button class="pill ${mem.fav[r.id]?'star':''}" data-fav="${r.id}">${mem.fav[r.id]?'★ 已收藏':'☆ 收藏'}</button>`
const recent=r=>{mem.history[r.id]=Date.now();mem.last=r.id;save()}
function home(){
 const a=dict.get(mem.last),last=read('hx-room-last'),external=last.time>(mem.history[mem.last]||0)&&Number.isInteger(last.s)&&last.s>=0&&last.s<5&&/^#[a-zA-Z0-9_/%.-]*$/.test(last.hash)
 let title=external?names[last.s]+' · '+(chap[last.s]?.find(r=>r.url.endsWith(last.hash))?.title||'课程学习'):a?short[a.s]+' · '+a.title:''
 return `<section class="hero">${art}<small>基础医学与公共课</small><h1>今天复习什么？</h1>${search()}<div class="example">试试搜 ${['气血屏障','MHC','糖酵解','剩余价值'].map(k=>'<a href="#find/'+enc(k)+'">'+k+'</a>').join('')}</div></section>
 ${window.atlasLaunch?window.atlasLaunch('../atlas/'):''}
 ${title?`<section class="line box resume"><div class="stretch"><small>上次学到</small><b>${esc(title.slice(0,45))}</b></div>${elink(external?url(bases[last.s]+last.hash):slug(a),'继续复习 →','')}</section>`:''}
 ${heart('选择课程','选一科，从第一章开始或接着学')}
 <div class="courses">${sids.map(s=>`<a class="course" href="${courseLink(s)}"><i class="ico" style="--bg:${colors[s][0]};--color:${colors[s][1]}">${ico(s)}</i><span class="arrow">↗</span><b>${names[s]}</b><small>${captions[s]}</small></a>`).join('')}</div>
 ${heart('复习工具')}<div class="tools"><a href="../atlas/">组胚识图全册 · 逐图词根</a><a href="#mine/history">最近看过</a><a href="#library">查原始资料</a><a href="../connections/">跨科联系</a><a href="https://19192207757-max.github.io/qwerty-medical-english/">医学英语打字 ↗</a><a href="#all">原版完整目录 →</a></div>`
}
const groups=['讲解','图解','练习','资料']
const classOf=k=>['自测','原题','识图'].includes(k)?'练习':['课件','资料'].includes(k)?'资料':k==='图解'?'图解':'讲解'
const synonyms=['气血屏障 血气屏障 血气屏障结构 bloodairbarrier airbloodbarrier 肺泡毛细血管屏障','MHC 主要组织相容性复合体 主要组织相容性复合物','HLA 人类白细胞抗原','抗原呈递 抗原提呈 抗原递呈 antigenpresentation','糖酵解 glycolysis','磷酸戊糖途径 戊糖磷酸途径 PPP pentosephosphatepathway','桡神经 radialnerve','三羧酸循环 柠檬酸循环 TCA Krebs循环','剩余价值 surplusvalue','滤过屏障 过滤屏障 肾小球滤过膜','组胚 组织学与胚胎学','补体 complement','门静脉 肝门静脉 portalvein','肾小球 renalglomerulus glomerulus','血脑屏障 BBB bloodbrainbarrier','免疫球蛋白 immunoglobulin','别构 变构','CD40L CD154','NK细胞 自然杀伤细胞','血睾屏障 血生精小管屏障','超敏反应 hypersensitivity'].map(x=>x.split(' ').map(norm))
function expand(q){
 let n=norm(q),set=new Set(n?[n]:[])
 if(!n)return []
 for(const g of synonyms)if(g.includes(n))g.forEach(a=>set.add(a))
 for(const r of R)if(r.k==='名词'&&r.t.length<36&&r.sub.length<90&&(r.t===n||norm(r.sub)===n||norm(r.title.split(' · ')[0])===n)){
  for(let a of [r.title,...r.title.split(' · '),...r.sub.split('\n')])if(norm(a).length>=2&&a.length<46)set.add(norm(a))
 }
 return [...set]
}
function matches(q,s=-1){
 const terms=expand(q)
 if(!terms.length)return []
 return R.flatMap(r=>{
  if(s!=-1&&s!==r.s)return []
  let best=0
  for(const n of terms){
   let v=r.t===n?130:r.t.startsWith(n)?94:r.t.includes(n)?83:r.b===n?108:r.b.includes(n)?76:r.text.includes(n)?42:r.src.includes(n)?28:0
   if(v)best=Math.max(best,v+(n===terms[0]?6:0))
  }
  return best?[[r,best+(r.k==='章节'?10:r.k==='名词'?4:r.k==='课件'?-12:r.group==='练习'?-9:0)]]:[]
 }).sort((a,b)=>b[1]-a[1]).map(x=>x[0])
}
function pageHits(q,s=-1){
 const terms=expand(q)
 return P.flatMap(([f,j,l,t],n)=>{if(s!=-1&&S[f][0]!=s)return []
 if(pack&&terms.some(z=>pageText[n].includes(z)))return [[f,j,n,'原文命中']]
 const match=[l,...t].filter(x=>x&&terms.some(z=>norm(x).includes(z)))
 return match.length?[[f,j,n,match[0]]]:[]})
}
function pages(a){let m=new Map
 for(let [f,j,n,l] of a){if(!m.has(f))m.set(f,[]);m.get(f).push([j,n,l])}
 return `<div class="pages">${[...m].map(([f,x])=>`<div><b>${esc(S[f][1])}</b>${x.map(([j,n,t])=>`<a data-page="${n}" href="dec15/?page=${n}#c${S[f][0]}" title="${esc(t)}">P${j}</a>`).join('')}</div>`).join('')}</div><p class="hint">${pack?'含原文和关键词匹配，手写文字请核对原图。':'按资料标签推荐，可能包含同类概念。点击页码可加载本地 .review 文件。'}</p>`}
function row(r,q='',badge=''){
 let sub=r.group==='练习'&&r.key.startsWith('dec')?r.source:r.sub||r.source,txt=norm(q)
 if(r.group!=='练习'&&txt&&r.body.includes(q)&&!norm(r.title+r.sub).includes(txt)){let j=r.body.indexOf(q);sub=(j>20?'…':'')+r.body.slice(Math.max(0,j-20),j+65)}
 return `<a class="row" href="${slug(r)}${q?'/'+enc(q):''}"><i class="${mem.done[r.id]?'done':''}">${esc(badge||short[r.s]+' · '+r.k)}</i><div><b>${esc(r.title)}</b><small>${esc(sub.slice(0,145))}</small></div><span>›</span></a>`
}
const stack=(arr,q='',n=limit)=>`<div class="stack">${arr.slice(0,n).map(x=>row(x,q)).join('')}</div>`
const more=n=>n>limit?`<button class="btn secondary more" data-more>再看 ${Math.min(25,n-limit)} 条</button>`:''
const empty=t=>`<div class="box">${esc(t)}</div>`
const selectCourse=()=>`<select id="course" aria-label="筛选课程"><option value="">全部课程</option>${sids.map(s=>`<option value="${s}" ${String(s)===course?'selected':''}>${names[s]}</option>`).join('')}</select>`
function results(q){
 let a=matches(q,course===''?-1:+course),pagesFound=pageHits(q,course===''?-1:+course)
 let images=relatedPics(q,course===''?-1:+course)
 a=[...new Set([...a,...images])]
 let filter=['全部',...groups].map((t,j)=>{let n=j?a.filter(x=>x.group===t).length:a.length;if(t==='资料')n+=pagesFound.length;if(t==='全部')n+=pagesFound.length;if(t==='图解')n+=images.filter(x=>x.group!=='图解').length;return `<button class="pill ${(group||'全部')===t?'on':''}" data-filter="${j?t:''}">${t} ${n}</button>`}).join('')
 let b=a.filter(x=>!group||x.group===group);if(group==='图解')b=[...new Set([...images,...b])]
 return `<div class="crumb"><a href="#start">← 复习室首页</a></div>${search(q)}<div class="filters">${selectCourse()}${filter}</div>${pack?'<p class="status">已加入本地原页正文检索</p>':''}
 ${q?heart('“'+q+'” 的相关内容',a.length+' 条站内内容 · '+pagesFound.length+' 页补充资料'):heart('输入关键词，查找五科内容')}
 ${pagesFound.length&&(!group||group==='资料')?`<details class="box" ${group?'open':''}><summary>回查笔记与试题 · ${pagesFound.length} 页</summary>${pages(pagesFound)}</details><br>`:''}
 ${b.length?stack(b,q)+more(b.length):pagesFound.length&&(!group||group==='资料')?'':empty('试试更短的关键词、英文缩写或换一个筛选条件。')}`
}
const all=s=>R.filter(x=>x.s===s)
const lessons=(s,d)=>R.filter(x=>x.s===s&&x.ch===d&&x.k!=='章节')
const wrong=r=>mem.grade[r.id]==='again'||(oldWrong.has(r.id)&&mem.grade[r.id]!=='known')
function chapterRows(s){
 return `<div class="stack">${chap[s].map((r,j)=>row(r,'',mem.done[r.id]?'已学完':String(j+1).padStart(2,'0'))).join('')}</div>`
}
function courseView(s,m){
 const cs=chap[s],a=all(s),next=cs.find(r=>!mem.done[r.id])||cs[0],j=cs.indexOf(next),n=cs.filter(r=>mem.done[r.id]).length
 const heading=`${cr()}<div class="line"><h1>${names[s]}</h1>${elink(url(bases[s]+'#home'),'原课程首页 ↗')}</div>
 <nav class="tabs">${tabs.map((t,i)=>`<a href="${courseLink(s,i)}" class="${i===m?'on':''}">${t}</a>`).join('')}</nav>`
 const section=`<div class="box goal"><div class="line"><b class="step">第 ${j+1} 节　/　共 ${cs.length} 节</b><small>标记学完 ${n} 节</small></div><div class="bar"><i style="display:block;width:${100*n/cs.length}%"></i></div>
 <h2>${esc(next.title)}</h2><p class="lead">${esc(s===2?'先看这几个知识点：'+next.body.split(' · ').slice(0,4).join('、')+'。':next.body.split('\n')[0].slice(0,135))}</p>
 <div class="links">${elink(slug(next),n===cs.length?'从头回顾 →':n?'接着学习 →':'开始第一节 →','')}${elink(courseLink(s,1),'自己选章节')}</div></div>
 ${heart('这一科怎么复习')}<div class="grid"><div class="group"><h3>先学懂，再回忆</h3><p class="muted">${['先画出识别、提呈、活化和效应四步。每学一章，在流程中指出相关细胞、分子和它们的作用。','每条路径先记底物、产物和区室，再补关键酶与调节因素。遮住反应图，用自己的话重走一遍。','低倍观察器官布局，高倍找两个鉴别特征。说出英文名称，再对照教材和标注检查。','先定位，再说毗邻、穿行结构和功能。对照标本复述英文名称，再把损伤表现对应到具体结构。','先用一句话说出原理，再从材料中找对应事实，最后写出两者如何联系。'][s]}</p><div class="links">${buttons(s,[0])}</div></div><div class="group"><h3>学完一节，做一轮自测</h3><p class="muted">每节都可以直接练习。答错的选择题和标记为“再练”的内容，会收入错题页。</p><div class="links">${elink('#mine/wrong/'+s,'回看错题')}${elink(courseLink(s,2),'选择题型')}</div></div></div>`
 let body=section
 if(m===1)body=`<div class="links">${elink('#browse/'+s+'/term','中英名词')}${elink('#browse/'+s+'/note','知识点')}${elink('#library/'+s,'资料与课件')}${buttons(s,[0])}</div>${heart('按章节找内容',cs.length+' 节')}${chapterRows(s)}`
 if(m===2)body=`<div class="box goal"><h2>先做 10 题</h2><p class="muted">从本课程随机抽题。主观题先回忆，再展开参考要点。</p><div class="links">${elink('#run/'+s+'/mix','开始混合练习 →','')}${elink('#mine/wrong/'+s,'错题复练')}</div></div>${heart('按题型练习')}<div class="grid">${[['choice','选择与判断'],['recall','名解与问答'],['image','看图辨认'],['past','历年原题'],['dec','12 月资料自测']].map(([k,t])=>{let n=pool(s,k).length;return n?`<a class="row" href="#run/${s}/${k}"><div><b>${t}</b><small>题库 ${n} 题 · 每轮最多 10 题</small></div><span>→</span></a>`:''}).join('')}</div>
 ${heart('原课程专项训练')}<div class="tools">${buttons(s,[[1,2,3,4],[1,3,5,6],[3,5,6,7],[1,3,4,5],[1,5,6,7,8]][s])}</div>${heart('按章节选题')}<div class="tools">${cs.map(x=>elink('#run/'+s+'/ch/'+x.ch,x.title)).join('')}</div>`
 if(m===3)body=`<div class="box goal"><h2>${['按应答过程串起问答题','用代谢图检查薄弱环节','理论、光镜和电镜分开练','把标本辨认和功能定位连起来','按老师重点梳理材料题'][s]}</h2><div class="links">${buttons(s,[2,1,0])}</div></div>${heart('先回忆，再核对','12 月资料 · 自编练习')}${stack(pool(s,'dec'),'',50)}<div class="links">${elink('#library/'+s,'回查课件、笔记和历年题')}</div>`
 return heading+body+toolset(s)
}
function library(s){
 let a=R.filter(r=>(s<0||r.s===s)&&r.k==='资料')
 return cr(s,'查原始资料')+heart('资料与课件')+`<div class="tools">${[-1,...sids].map(i=>elink('#library/'+i,i<0?'全部':short[i],i===s?'':'secondary')).join('')}</div>
 <div class="box"><h3>课程原有资料</h3><div class="links">${sids.filter(x=>s<0||x===s).map(i=>elink(url(bases[i]+['#sources','#sources','#files','#sources','#exam/sources'][i]),short[i]+' · 来源与课件')).join('')}${elink('#account','登录与下载')}</div>
 ${s>=0?toolset(s):''}</div>${heart('12 月补充资料',s<0?'41 份 · 重复试卷合并展示':'')}<p class="muted">原题、笔记和图片保留在本机。打开对应资料后，选择“五科原页-1215.review”加载全文。</p><div class="links">${localButton()}${elink('dec15/#c'+(s<0?0:s),'独立阅读器')}</div><br>${stack(a,'',50)}`
}
function mine(k,s){
 let titles={wrong:'错题与待复练',fav:'我的收藏',history:'最近看过'}
 let a=R.filter(r=>(s<0||r.s===s)&&(k==='wrong'?wrong(r):k==='fav'?mem.fav[r.id]:mem.history[r.id])).sort((a,b)=>(mem.history[b.id]||0)-(mem.history[a.id]||0))
 return cr(s,titles[k])+`<div class="tools">${Object.entries(titles).map(([key,t])=>elink('#mine/'+key,t,key===k?'':'secondary')).join('')}</div>${heart(titles[k],a.length+' 条')}
 <div class="tools">${[-1,...sids].map(i=>elink('#mine/'+k+'/'+i,i<0?'全部':short[i],i===s?'':'secondary')).join('')}</div>
 ${k==='wrong'?`<p class="hint">汇总本机可匹配的原课程错题和这里的复练记录。在这里标记掌握，只更新复习室列表。原课程保留独立记录。</p><div class="links">${a.length?elink('#run/'+s+'/wrong','开始复练 →',''):''}${sids.filter(i=>s<0||s===i).map(i=>elink(url(bases[i]+['#practice','#review','#review','#quiz/again','#practice/choice'][i]),short[i]+'原练习')).join('')}</div>`:''}<br>
 ${a.length?stack(a)+more(a.length):empty('这里还没有记录。打开一节课，试着做一道题吧。')}`
}
function pool(s,k,d=''){
 return R.filter(r=>(s===-1||r.s===s)&&(k==='wrong'?wrong(r):r.group==='练习'&&({
 mix:true,ch:r.ch===d,choice:!!r.opts,recall:!r.opts&&!r.img,image:!!r.img,past:r.k==='原题',dec:r.key.startsWith('dec')
 })[k]))
}
let run=null
function shuffle(a){a=a.slice();for(let j=a.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function runPage(s,k,d){
 if(!run||run.hash!==location.hash)run={hash:location.hash,deck:shuffle(pool(s,k,d)).slice(0,10),n:0,ok:0}
 let {deck,n,ok}=run,r=deck[n]
 if(!r)return cr(s,'练习结束')+`<div class="box goal"><h2>${n?'这轮完成了':'暂无待练题目'}</h2><p class="lead">完成 ${n} 题，掌握 ${ok} 题，待复练 ${n-ok} 题。</p><div class="links"><button class="btn" data-rerun>再来一轮</button>${elink('#mine/wrong/'+s,'查看错题')}${elink(s<0?'#start':courseLink(s,2),'结束练习')}</div></div>`
 recent(r)
 return cr(s,'练习')+`<div class="line"><b>第 ${n+1} / ${deck.length} 题</b>${elink(s<0?'#start':courseLink(s,2),'结束本轮')}</div>`+card(r,true)
}
let order=[],currentId=''
const paras=x=>`<div class="body">${esc(x)}</div>`
function card(r,quiz=false){
 const exam=r.group==='练习'
 if(currentId!==r.id){currentId=r.id;selected=[];revealed=false;order=r.opts?shuffle(r.opts.map((_,i)=>i)):[]}
 let right=r.opts&&r.ans.length===selected.length&&r.ans.every(i=>selected.includes(i))
 let en=exam&&r.key.startsWith('dec')&&!revealed?'':r.sub
 return `<article class="box"><div class="line"><span class="tag">${names[r.s]} · ${r.k}</span>${favorites(r)}</div>
 <h1 class="title">${esc(r.title)}</h1>${en?'<p class="lead">'+esc(en)+'</p>':''}
 ${r.img?`<a class="pic" href="${esc(url(r.img))}" target="_blank" rel="noopener"><img src="${esc(url(r.img))}" alt="原图，点击放大"></a>`:''}
 ${r.opts?`<p class="hint">${r.ans.length>1?'多选题，请选出全部正确项':'单选题'}</p>`+order.map((i,j)=>`<button class="option ${revealed?r.ans.includes(i)?'good':selected.includes(i)?'bad':'':selected.includes(i)?'sel':''}" data-choice="${i}" aria-pressed="${selected.includes(i)}" ${revealed?'disabled':''}><b>${String.fromCharCode(65+j)}</b><span>${esc(r.opts[i])}</span>${revealed&&r.ans.includes(i)?' ✓':''}</button>`).join(''):''}
 ${exam?(revealed?`<div class="answer"><b>${r.opts?(right?'答对了':'已加入复练')+' · 答案 '+order.map((a,i)=>r.ans.includes(a)?String.fromCharCode(65+i):'').join(''):'参考要点'}</b>${paras(r.body)}</div>`:''):paras(r.body)}
 <div class="links">${exam&&!revealed?`<button class="btn" data-reveal>${r.opts?'提交答案':'查看答题要点'}</button><small role="status" id="msg"></small>`:quiz||exam?`<button class="btn" data-grade="known">${quiz?'掌握了，下一题':mem.grade[r.id]==='known'?'已掌握 ✓':'标记掌握'}</button><button class="btn secondary" data-grade="again">${quiz?'再练，下一题':wrong(r)?'待复练 ✓':'加入复练'}</button>`:''}
 ${quiz?'':elink(url(r.url),r.k==='资料'?'打开资料页 →':r.k==='图解'?'查看原图解 ↗':'进入原课程 ↗',r.k==='资料'?'':'secondary')}</div>
 <p class="hint">${esc(r.source)}</p>${r.k==='资料'?'<div class="links"><button class="btn" data-page="'+P.findIndex(x=>x[0]===Number(r.url.split('file=')[1].split('#')[0]))+'">在这里翻阅</button></div>':''}</article>`
}
function chapter(r){
 let s=r.s,a=lessons(s,r.ch),cs=chap[s],j=cs.indexOf(r),next=cs[j+1]
 let lecture=a.filter(x=>['讲解','考点'].includes(x.k)),fig=a.filter(x=>['图解','识图','原题'].includes(x.k)),terms=a.filter(x=>x.k==='名词')
 let done=mem.done[r.id]
 return `<div class="box goal"><div class="line"><span class="step">第 ${j+1} 节 / ${cs.length}</span>${favorites(r)}</div><h1 class="title">${esc(r.title)}</h1>${paras(r.body)}<div class="links">${elink(url(r.url),'阅读本节原课 →','')}${elink(courseLink(s,1),'全部章节')}</div><p class="hint">${esc(r.source)}</p></div>
 ${lecture.length?heart('梳理知识点')+stack(lecture,'',8)+(lecture.length>8?'<details><summary>其余 '+(lecture.length-8)+' 条讲解</summary>'+stack(lecture.slice(8),'',500)+'</details>':'‌'):''}
 ${fig.length?heart('看图与辨认',fig.length+' 项')+stack(fig,'',3)+(fig.length>3?'<details><summary>更多图解和识图题</summary>'+stack(fig.slice(3),'',500)+'</details>':''):''}
 ${terms.length?`<details class="box"><summary>中英名词 · ${terms.length} 个</summary>${stack(terms,'',800)}</details>`:''}
 <div class="box"><h2>合上资料，试着回忆</h2><div class="links">${elink('#run/'+s+'/ch/'+r.ch,'开始本节自测 →','')}<button class="btn secondary" data-done="${r.id}">${done?'已学完 ✓　撤销':'标记本节学完'}</button>${next?elink(slug(next),'下一节 · '+next.title):elink(courseLink(s,3),'进入考前冲刺')}</div></div>`
}
function relatedPics(q,s){
 const terms=expand(q);if(!terms.length)return []
 const lung=terms.includes('气血屏障')
 return R.filter(x=>x.img&&(s===-1||x.s===s)&&(terms.some(t=>x.t.includes(t)||x.text.includes(t)||x.b.includes(t))||(lung&&x.text.includes('肺泡'))))
}
function detail(r,q){
 recent(r)
 let parent=chap[r.s]?.find(x=>x.ch===r.ch),back=q?elink('#find/'+enc(q),'← 返回搜索结果'):parent&&parent!==r?elink(slug(parent),'← '+parent.title):''
 let h=cr(r.s,r.k)+(back?'<div class="links">'+back+'</div>':'')
 let term=q||(r.key.startsWith('dec')?r.sub:r.title.split(/[ ·，：、与]/)[0])
 if(r.k==='章节'&&!q)return h+chapter(r)+toolset(r.s)
 let rel=term.length>=2?matches(term,r.s).filter(x=>x!==r):[]
 let extra=parent?lessons(r.s,r.ch).filter(x=>x!==r&&!rel.includes(x)):[]
 let found=term.length>=2?pageHits(term,r.s):[]
 let images=term.length>=2?relatedPics(term,r.s).filter(x=>x!==r).slice(0,3):[]
 let visual=images.length?heart('相关识图')+'<div class="related">'+images.map(x=>`<a class="group" href="${slug(x)}"><img alt="相关练习图" loading="lazy" src="${esc(url(x.img))}">${esc(x.title.slice(0,30))}</a>`).join('')+'</div>':''
 let blocks=groups.map(g=>{let b=rel.filter(x=>x.group===g),same=!b.length;if(same)b=extra.filter(x=>x.group===g)
 return b.length?heart((same?'本章':'相关')+g,b.length+' 项')+stack(b,'',3)+(b.length>3?'<details><summary>展开其余 '+(b.length-3)+' 项</summary>'+stack(b.slice(3),'',500)+'</details>':''):''}).join('')
 return h+(r.k==='章节'?chapter(r):card(r))+(r.group==='练习'&&!revealed?'':`${found.length?'<details class="box"><summary>回查笔记与试题 · '+found.length+' 页</summary>'+pages(found)+'</details>':''}${visual}${blocks}`)+ (r.s<5?`<div class="links">${elink(courseLink(r.s,1),'知识目录')}${elink('#library/'+r.s,'原始资料')}</div>`:'')
}
let pack=null,table=[],pageText=[],bytes=0,localURL='',indexPage=-1
const localButton=()=>`<button class="btn secondary" data-load>${pack?'已加载本地 871 页 · 更换':'加载本地原页包'}</button>`
const input=document.createElement('input'),reader=document.createElement('dialog')
input.type='file';input.accept='.review';input.hidden=true;root.append(input,reader)
async function readPack(){
 const f=input.files[0];input.value='';if(!f)return
 try{
  let h=await f.slice(0,12).arrayBuffer()
  if(new TextDecoder().decode(h.slice(0,8))!=='REV1215A')throw 0
  let n=new DataView(h).getUint32(8,true)+12;if(n>15000000)throw 0
  let [t]=JSON.parse(await f.slice(12,n).text())
  if(t.length!==P.length||n+t.at(-1)[1]+t.at(-1)[2]!==f.size||!t.every(([a,b,c])=>typeof a==='string'&&Number.isInteger(b)&&Number.isInteger(c)&&c>0&&b>=0&&b+c+n<=f.size))throw 0
  bytes=n;table=t;pageText=t.map(a=>norm(a[0]));pack=f
  render(true)
  if(reader.open)openLocal(indexPage)
 }catch{alert('请选择完整的「五科原页-1215.review」文件。')}
}
input.addEventListener('change',readPack)
function openLocal(n){
 if(!P[n])return
 indexPage=n;const [f,j,l,t]=P[n]
 if(localURL)URL.revokeObjectURL(localURL)
 if(pack)localURL=URL.createObjectURL(pack.slice(bytes+table[n][1],bytes+table[n][1]+table[n][2],'image/webp'))
 reader.innerHTML=`<div class="line"><b>${esc(S[f][1])}</b><button class="pill" data-close>关闭 ×</button></div>
 <div class="line subhead"><button class="pill" data-page="${n-1}" ${j===1?'disabled':''}>上一页</button><small>第 ${j} / ${S[f][3]} 页</small><button class="pill" data-page="${n+1}" ${j===S[f][3]?'disabled':''}>下一页</button></div>
 ${pack?`<div class="localpic"><img src="${localURL}" data-zoom alt="原页图，可点击放大"></div><details><summary>核对文字 · OCR 可能有误</summary>${paras(table[n][0]||'本页以图片为主。')}</details>`:`<p class="lead">${esc(l||'')}　${esc(t.join(' · '))}</p><p class="hint">完整原题与笔记从本机加载。选择「五科原页-1215.review」后即可翻页、放大图片，并在全站搜索中查询正文。</p><div class="links">${localButton()}</div>`}`
 if(!reader.open)reader.showModal();reader.scrollTop=0
}
reader.addEventListener('close',()=>{if(localURL)URL.revokeObjectURL(localURL);localURL=''})
root.addEventListener('click',e=>{
 const z=e.target.dataset||{}
 if('load'in z)input.click()
 if('page'in z){e.preventDefault();openLocal(Number(z.page))}
 if('close'in z)reader.close()
 if('zoom'in z)e.target.classList.toggle('zoom')
})

function collect(){
 const d=['medical-immunology-i-study-v1','huaxi-biochem-study-v1','huaxi-histology-review-v1','huaxi-anatomy-studio-2026-v1','mayuan-final-review-v1'].map((k,s)=>account&&s<3?read('huaxi-review-progress:'+window.REVIEW_ACCOUNT_CONFIG.url+':'+account.id+':'+['immunology','biochemistry','histology'][s]).value||{}:read(k))
 const marks=read('review1215marks')
 oldWrong.clear()
 for(let r of R){
  let a=d[r.s],k=r.key
  if(!k||!a)continue
  let w=false
  if(k.startsWith('dec'))w=marks[k.slice(3)]===1
  else if(r.s===0)w=a.answers?.[k]==='wrong'
  else if(r.s===1)w=a.attempts?.[k]===false
  else if(r.s===2)w=a.wrong?.[k]
  else if(r.s===3)w=a.again?.includes(k)
  else if(r.s===4){const ans=k.startsWith('multi')?a.multiAttempts?.[k.slice(12)]:a.attempts?.[k.slice(7)];w=ans!=null&&String([ans].flat().sort())!==String([...r.ans].sort())}
  if(w)oldWrong.add(r.id)
 }
}
function render(keep=false){
 const hash=location.hash||'#start',parts=hash.slice(1).split('/'),[page,x,y,z]=parts
 const custom=['start','find','course','browse','item','run','library','mine'].includes(page)
 host.hidden=!custom;document.body.classList.toggle('new-room',custom)
 if(!custom){
  document.title='原版目录 · 医学基础课复习室'
  if(!document.getElementById('room-return')){
   const a=document.createElement('a');a.id='room-return';a.href='#start';a.textContent='← 新版首页';a.style.fontWeight='bold';document.querySelector('.directory-header nav')?.prepend(a)
  }
  requestAnimationFrame(()=>{let dest=document.getElementById(page);if(dest)dest.scrollIntoView();else window.scrollTo(0,0)})
  return
 }
 const isNew=prev!==hash
 if(isNew){let returning=prev.startsWith('#item/')&&page==='find'&&scrolls[hash];if(prev)scrolls[prev]=[window.scrollY,limit,group,course];prev=hash;currentId='';limit=returning?returning[1]:25;group=returning?returning[2]:'';course=returning?returning[3]:'';if(returning)requestAnimationFrame(()=>window.scrollTo(0,returning[0]));if(page!=='run')run=null}
 let s= /^[0-4]$/.test(x)?Number(x):0,body=''
 if(!ready&&page!=='start')body=err?empty('索引暂时无法打开。请刷新页面，或先从原版目录进入课程。'):empty('正在打开课程索引…')
 else if(page==='course')body=courseView(s,/^[0-3]$/.test(y)?Number(y):0)
 else if(page==='find')body=results(dec(x||'').slice(0,90))
 else if(page==='browse'){
  let a=all(s).filter(r=>y==='term'?r.k==='名词':['考点','讲解','图解'].includes(r.k))
  body=cr(s)+heart(y==='term'?'中英名词':'知识点',a.length+' 项')+stack(a)+more(a.length)
 }else if(page==='item'&&dict.has(x))body=detail(dict.get(x),dec(y||'').slice(0,90))
 else if(page==='run')body=runPage(x==='-1'?-1:s,y,z)
 else if(page==='library')body=library(/^[0-4]$/.test(x)?s:-1)
 else if(page==='mine'){collect();body=mine(['wrong','fav','history'].includes(x)?x:'wrong',/^[0-4]$/.test(y)?+y:-1)}
 else body=home()
 const top=window.scrollY
 $('#app').innerHTML=nav+`<main>${body}<div class="foot">${saveError?'浏览器未允许保存，记录仅在本页有效。':'新版记录仅保存在本机。'}　<a href="#all">完整目录</a>　<a href="#account">账号与同步</a></div></main>`
 document.title=($('h1')?.textContent||$('h2')?.textContent||'课程')+' · 华西复习室'
 window.scrollTo(0,keep?top:0)
 if(page==='find'&&!x)$('input')?.focus()
}
root.addEventListener('submit',e=>{e.preventDefault();let q=$('input').value.trim();if(q)location.hash='find/'+enc(q)})
root.addEventListener('change',e=>{if(e.target.id==='course'){course=e.target.value;limit=25;render()}})
root.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn||btn.closest('form'))return
 const D=btn.dataset,r=dict.get(currentId)
 if('filter'in D){group=D.filter;limit=25;render();return}
 if('more'in D){limit+=25;render(true);return}
 if('fav'in D){mem.fav[D.fav]=!mem.fav[D.fav];save();btn.textContent=mem.fav[D.fav]?'★ 已收藏':'☆ 收藏';btn.classList.toggle('star',mem.fav[D.fav]);return}
 if('done'in D){mem.done[D.done]=!mem.done[D.done];save();btn.textContent=mem.done[D.done]?'已学完 ✓　撤销':'标记本节学完';return}
 if('rerun'in D){run=null;currentId='';render();return}
 if(!r)return
 if('choice'in D){
  let i=+D.choice
  selected=r.ans.length===1?[i]:selected.includes(i)?selected.filter(a=>a!==i):[...selected,i]
  root.querySelectorAll('.option').forEach(b=>{let v=selected.includes(+b.dataset.choice);b.classList.toggle('sel',v);b.setAttribute('aria-pressed',v)})
  $('#msg').textContent='';return
 }
 if('reveal'in D){
  if(r.opts&&!selected.length){$('#msg').textContent='请先选择答案';return}
  revealed=true
  if(r.opts){let ok=r.ans.length===selected.length&&r.ans.every(a=>selected.includes(a));mem.grade[r.id]=ok?'known':'again';save()}
  render(true);$('.answer')?.scrollIntoView({block:'nearest'});return
 }
 if('grade'in D){
  mem.grade[r.id]=D.grade;save()
  if(run){run.n++;if(D.grade==='known')run.ok++;currentId='';render()}
  else{render(true);let msg=$('.answer');if(msg)msg.insertAdjacentHTML('beforeend','<strong class="status">'+(D.grade==='known'?'已标记掌握':'已加入错题与待复练')+'</strong>')}
 }
})
window.addEventListener('hashchange',()=>render())
window.addEventListener('pageshow',e=>{if(e.persisted){mem=read('hx-room-v2',mem);collect();render(true)}})
render()
fetch('hub/index.json?v=2').then(r=>r.json()).then(([rows,files,pages])=>{
 S=files;P=pages;R=rows.map(([s,ch,k,title,sub,body,source,url,img,opts,ans,key,id])=>({s,ch,k,title,sub,body,source,url,img,opts,ans,key,id,group:classOf(k),t:norm(title),b:norm(sub),text:norm(body+' '+(opts||[]).join(' ')),src:norm(source)}))
 dict=new Map(R.map(r=>[r.id,r]));chap=names.map((_,i)=>R.filter(r=>r.s===i&&r.k==='章节'));ready=true;collect()
 if(!ready||!$('input')?.value&&root.activeElement?.tagName!=='INPUT')render(true)
}).catch(e=>{console.error(e);err=true;if(!ready)render()})
window.StudyAccount?.initialize().then(u=>{account=u;collect();if(location.hash.startsWith('#mine/'))render(true)}).catch(()=>{})
})()
