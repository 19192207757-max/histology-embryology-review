'use strict';
const el=id=>document.getElementById(id);
const loadBank=id=>JSON.parse(el(id).textContent);
const baseBank=loadBank('question-bank');
const oldBank=loadBank('graded-bank');
const spellBank=loadBank('spelling-bank');
const archive=window.anatomyArchive;
const dialog=el('quiz'), review=el('review'), mark=el('mark');
const typed=el('typed-answer');
const missedKey='anatomy-spelling-missed-v1';
const session={queue:[], index:0, kind:'timed', seconds:0, remaining:0, endAt:0, timer:0, paused:false, marked:new Set(), replies:new Map()};
let missed=readMissed();

function node(tag,content,className){
  const n=document.createElement(tag);
  if(content)n.textContent=content;
  if(className)n.className=className;
  return n;
}

function readMissed(){
  try{return new Set(JSON.parse(localStorage.getItem(missedKey)||'[]'));}
  catch{return new Set();}
}
function updateMissed(){
  const control=el('retry-terms');
  const count=spellBank.filter(q=>missed.has(q.num)).length;
  control.textContent=`错词重练 ${count}`;control.disabled=!count;
  try{localStorage.setItem(missedKey, JSON.stringify([...missed]));}catch{}
}

function normalizeAnswer(text){
  return text.normalize('NFKC').toLowerCase()
    .replace(/\(\s*(?:cn|cranial nerve)\s+[ivx0-9]+\s*\)/gi,' ')
    .replace(/[^a-z0-9]+/g,' ').replace(/\bthe\b/g,' ').trim().replace(/\s+/g,' ');
}

const direction=/\b(left|right|medial|lateral|anterior|posterior|proximal|distal|superior|inferior)\b/g;
function grade(text,key){
  const matches=key.split(' / ').map(normalizeAnswer);
  const answer=normalizeAnswer(text);
  if(matches.includes(answer))return {correct:true, message:'正确'};
  if(!answer)return {correct:false, message:'本题跳过'};
  const clean=str=>str.replace(direction,' ').trim().replace(/\s+/g,' ');
  if(matches.some(known=>clean(known)===clean(answer)))return {correct:false,message:'检查方向或侧别'};
  return {correct:false,message:'检查词形或结构名称'};
}

function shuffle(list){
  const copy=list.slice();
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
  return copy;
}

function within(list,scope){
  if(scope==='all')return list;
  return list.filter(q=>scope==='core'?q.chapter<=6:q.chapter===Number(scope));
}

function startQuiz(event){
  const {chapter,mode,kind}=event.currentTarget.dataset;
  let queue=[];
  let seconds=0;
  if(kind==='spell'){
    const scope=chapter||el('spell-scope').value;
    const limit=el('spell-limit').value;
    queue=shuffle(within(spellBank,scope));
    if(limit!=='all')queue=queue.slice(0,Number(limit));
  }else if(kind==='missed'){
    queue=shuffle(spellBank.filter(q=>missed.has(q.num)));
  }else if(kind==='identify'){
    queue=chapter?within(baseBank,chapter):shuffle(within([...baseBank,...oldBank],el('picture-scope').value)).slice(0,12);
  }else{
    seconds=Number(el('pace').value);
    queue=mode==='archive'?[1,2,3,4,5,6].flatMap(ch=>within(oldBank,ch).slice(0,2)):within(baseBank,mode);
  }
  if(!queue.length)return;
  Object.assign(session,{queue,kind,seconds,index:0,marked:new Set(),replies:new Map()});
  review.hidden=true;review.replaceChildren();
  dialog.showModal();
  showStation();
}

function current(){return session.queue[session.index];}
function isSpelling(){return session.kind==='spell'||session.kind==='missed';}
function expectsInput(){return session.kind!=='timed';}

function layoutPhoto(q){
  const compact=window.innerWidth<700;
  const feedbackHeight=el('feedback').hidden?0:el('feedback').offsetHeight;
  const buffer=expectsInput()?(compact?350:355)+feedbackHeight:(compact?255:225);
  const maxHeight=Math.max(160,Math.min(490,window.innerHeight-buffer));
  el('exam-image').style.width=`${Math.min(750,window.innerWidth*.86,maxHeight*q.w/q.h)}px`;
  if(q.x!==undefined){
    el('marker').style.left=q.x+'%';el('marker').style.top=q.y+'%';
  }
}

function stopClock(){clearInterval(session.timer);session.timer=0;}
function tick(){
  session.remaining=Math.max(0,session.endAt-performance.now());
  const s=Math.ceil(session.remaining/1000);
  el('clock').textContent=s+' s';
  el('clock').classList.toggle('warn',s<=5);
  el('time-fill').style.width=(session.remaining/(session.seconds*1000)*100)+'%';
  if(session.remaining===0)nextQuestion();
}
function runClock(){session.endAt=performance.now()+session.remaining;session.timer=setInterval(tick,100);tick();}

function showStation(){
  stopClock();session.paused=false;
  const q=current();
  const spelling=isSpelling();
  const input=expectsInput();
  const label=spelling?'英文拼写':input?'看图辨认':'Station';
  el('status').textContent=`${label} ${session.index+1} / ${session.queue.length}`;
  el('station-title').textContent=spelling?q.cn:q.stem;
  el('station-title').lang=spelling?'zh-CN':'en';
  el('station').classList.toggle('word-station',spelling);
  el('exam-image').hidden=spelling;
  if(!spelling){
    el('exam-photo').src=q.img;
    el('marker').hidden=q.x===undefined;
    layoutPhoto(q);
  }
  el('next').textContent=session.index===session.queue.length-1?'完成 →':'下一题 →';
  el('next').disabled=input;
  el('pause').textContent='暂停';
  el('pause-state').hidden=true;
  el('station').hidden=false;
  el('exam-controls').hidden=false;
  el('pause').hidden=session.seconds===0;
  el('time-track').hidden=session.seconds===0;
  el('clock').textContent=input?'':session.seconds===0?'Untimed':'';
  el('clock').classList.remove('warn');
  el('answer-form').hidden=!input;
  el('feedback').hidden=true;el('feedback').replaceChildren();
  typed.value='';typed.readOnly=false;
  el('grade-answer').disabled=false;el('skip-answer').disabled=false;
  if(input)typed.focus();else el('next').focus();
  updateMark();
  if(session.seconds){session.remaining=session.seconds*1000;runClock();}
}

function updateMark(){
  const on=session.marked.has(current().num);
  mark.textContent=on?'已标记 ✓':'标记回看';
  mark.setAttribute('aria-pressed',String(on));
}

function saveAnswer(skipped){
  if(session.replies.has(current().num))return;
  const q=current();
  if(!skipped&&!typed.value.trim())return;
  const value=skipped?'':typed.value.trim();
  const result=grade(value,q.en);
  session.replies.set(q.num,{value,...result});
  if(isSpelling()){
    if(result.correct)missed.delete(q.num);else missed.add(q.num);
    updateMissed();
  }
  const feedback=el('feedback');feedback.hidden=false;
  feedback.classList.toggle('correct',result.correct);
  const verdict=node('strong',result.message+'　');
  const key=node('span',q.en,'feedback-key');key.lang='en';
  feedback.append(verdict,key);
  if(!isSpelling()&&q.reason)feedback.append(node('p',q.reason));
  if(!isSpelling())layoutPhoto(q);
  typed.readOnly=true;el('grade-answer').disabled=true;el('skip-answer').disabled=true;
  el('next').disabled=false;el('next').focus();
}

function togglePause(){
  if(!session.seconds||!review.hidden) return;
  session.paused=!session.paused;
  el('pause').textContent=session.paused?'继续':'暂停';
  el('pause-state').hidden=!session.paused;el('station').hidden=session.paused;el('exam-controls').hidden=session.paused;
  if(session.paused){
    stopClock();session.remaining=Math.max(0,session.endAt-performance.now());el('pause').focus();
  }else{
    el('next').focus();runClock();
  }
}

function nextQuestion(){
  if(session.paused||!review.hidden||el('next').disabled) return;
  stopClock();session.index++;
  if(session.index<session.queue.length)showStation();else showReview();
}

function reviewFigure(q){
  const fig=node('figure',null,'exam-image');
  fig.style.width=`${Math.min(410,270*q.w/q.h)}px`;
  const img=node('img');img.src=q.answer||q.img;img.alt=q.cn;
  fig.append(img);
  if(q.x!==undefined){
    const dot=node('span',null,'marker');dot.style.left=q.x+'%';dot.style.top=q.y+'%';dot.setAttribute('aria-hidden','true');fig.append(dot);
  }
  return fig;
}

function showReview(){
  el('station').hidden=true;el('pause-state').hidden=true;el('exam-controls').hidden=true;
  el('pause').hidden=true;el('time-track').hidden=true;el('answer-form').hidden=true;el('clock').textContent='';el('status').textContent='回看答案';
  const input=expectsInput();
  const score=[...session.replies.values()].filter(x=>x.correct).length;
  review.append(node('h2',input?`答对 ${score} / ${session.queue.length}`:'对照纸面答案'));
  review.append(node('p',isSpelling()?'拼错或跳过的术语可以在错词列表里重练。':'按结构名、侧别与拼写逐项检查。展开可以看定位依据。'));
  session.queue.forEach((q,i)=>{
    const reply=session.replies.get(q.num);
    const wrong=reply&&!reply.correct;
    const tagged=session.marked.has(q.num);
    const row=node('details');row.open=wrong||tagged;
    const status=reply?(reply.correct?' ✓':' ×'):(tagged?' ★':'');
    row.append(node('summary',`${i+1}. ${q.en} · ${q.cn}${status}`, wrong||tagged?'miss':''));
    if(reply)row.append(node('p','你写的是 '+(reply.value||'（未作答）'),'your-answer'));
    if(q.img)row.append(reviewFigure(q));
    if(q.reason)row.append(node('p',q.reason));
    const ref=q.key?`往年图题 ${q.blank}。`:q.page?`原讲义 PDF 第 ${q.page} 页，图 ${q.figure}。`:'';
    const source=node('p',ref,'refs');
    const link=node('a','回看本章');link.href=`#chapter-${q.chapter}`;link.addEventListener('click',()=>dialog.close());source.append(link);row.append(source);
    review.append(row);
  });
  review.hidden=false;review.scrollTop=0;el('close').focus();
}

document.querySelectorAll('.test').forEach(button=>button.addEventListener('click',startQuiz));
el('answer-form').addEventListener('submit',event=>{event.preventDefault();saveAnswer(false);});
el('skip-answer').addEventListener('click',()=>saveAnswer(true));
el('pause').addEventListener('click',togglePause);
el('next').addEventListener('click',nextQuestion);
mark.addEventListener('click',()=>{
  if(!review.hidden||session.paused)return;
  const q=current();
  if(session.marked.has(q.num))session.marked.delete(q.num);else session.marked.add(q.num);
  updateMark();
});
el('close').textContent='退出';el('close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',stopClock);
dialog.addEventListener('keydown',event=>{
  if(!review.hidden||event.repeat||event.altKey||event.ctrlKey||event.metaKey||event.target===typed)return;
  if(event.key==='ArrowRight'&&!session.paused){event.preventDefault();nextQuestion();}
  if(event.key.toLowerCase()==='p'){event.preventDefault();togglePause();}
  if(event.key.toLowerCase()==='m'&&!session.paused){event.preventDefault();mark.click();}
});
window.addEventListener('resize',()=>{if(dialog.open&&review.hidden&&current()&&!isSpelling())layoutPhoto(current());});
updateMissed();

const lib={mode:'review',chapter:'all',query:'',page:0,entries:[],viewIndex:0,answerShown:false};
const viewer=el('library-viewer');
const libraryPageSize=18;
const archiveNotes={31:'这处英文拼写按 accessory nerve 记。',86:'这一张旧题的标注对结构身份有疑问，复习时可和肺门示图并排核对。',92:'旧页保留问号。若指心后方的静脉通道，用 coronary sinus。',117:'头臂干的常用英文是 brachiocephalic trunk。头臂静脉才分别写 left 或 right brachiocephalic vein。',157:'这一张未提供可核对的结构名。'};

function searchable(value){return value.toLowerCase().replace(/\s+/g,'');}
function resultsForLibrary(){
  const {mode,chapter,query}=lib;
  const value=searchable(query);
  const requestedPage=/^\d+$/.test(value)?Number(value):0;
  const translated=/^[a-z]{3}/.test(value)?spellBank.filter(q=>searchable(q.en).includes(value)).map(q=>searchable(q.cn.split('（')[0])):[];
  const matches=(text,n)=>{
    if(requestedPage)return n===requestedPage;
    const indexed=searchable(text);
    return !value||indexed.includes(value)||translated.some(name=>indexed.includes(name));
  };
  if(mode==='atlas'){
    if(requestedPage)return requestedPage<=archive.sets[archive.sets.length-1].end?[{page:requestedPage,text:'打开此页'}]:[];
    if(value)return archive.atlas.filter(([page,text])=>matches(text,page)).map(([page,text])=>({page,text}));
    return archive.sets.map(s=>({page:s.start,text:s.title,span:`${s.start}–${s.end} 页`}));
  }
  if(mode==='review')return archive.review.filter(row=>(chapter==='all'||row.chapters.includes(Number(chapter)))&&matches(row.text,row.page));
  return archive.questions.filter(row=>(chapter==='all'||row.chapter===Number(chapter))&&matches(row.text,row.blank));
}

function renderLibrary(){
  lib.entries=resultsForLibrary();
  const pages=Math.max(1,Math.ceil(lib.entries.length/libraryPageSize));
  lib.page=Math.max(0,Math.min(lib.page,pages-1));
  const isAtlas=lib.mode==='atlas';
  el('open-atlas').hidden=!isAtlas;el('library-chapter-label').hidden=isAtlas;el('library-chapter').hidden=isAtlas;
  el('library-count').textContent=lib.entries.length?`${lib.entries.length} ${isAtlas&&!lib.query?'组':'条'}`:'未找到匹配项。可试术语的一部分或切换章节。';
  el('library-pages').hidden=pages<2;el('library-prev').disabled=lib.page===0;el('library-next').disabled=lib.page>=pages-1;
  el('library-page').textContent=`${lib.page+1} / ${pages}`;
  const panel=el('library-results');panel.replaceChildren();
  lib.entries.slice(lib.page*libraryPageSize,(lib.page+1)*libraryPageSize).forEach((row,i)=>{
    if(isAtlas){
      const link=node('a',null,'library-row');link.href=`assets/atlas.pdf#page=${row.page}`;link.target='_blank';link.rel='noopener';
      link.append(node('strong',row.span||`第 ${row.page} 页`),node('span',row.text.slice(0,125)));panel.append(link);
    }else{
      const item=node('button',null,'library-row');item.type='button';
      const head=lib.mode==='review'?`标注图 ${row.page}`:`图题 ${row.blank}`;
      item.append(node('strong',head),node('span',lib.mode==='review'?row.text.slice(0,78)||'标本图':'先辨认，答后翻看标注'));
      item.addEventListener('click',()=>openViewer(lib.page*libraryPageSize+i));panel.append(item);
    }
  });
}

function openViewer(index){
  lib.viewIndex=index;lib.answerShown=false;
  viewer.showModal();showViewer();
}

function showViewer(){
  const row=lib.entries[lib.viewIndex];
  const hasAnswer=lib.mode==='questions';
  el('viewer-title').textContent=hasAnswer?`图题 ${row.blank}`:`标注图 ${row.page}`;
  el('viewer-image').src='assets/'+(hasAnswer&&lib.answerShown?row.answer:row.img);
  el('viewer-caption').textContent=hasAnswer?(lib.answerShown?(archiveNotes[row.key]||`图题 ${row.blank} · 答案对照`):'先看图作答，之后可以翻看标注。'):`${lib.viewIndex+1} / ${lib.entries.length}`;
  el('viewer-answer').hidden=!hasAnswer;
  el('viewer-answer').textContent=lib.answerShown?'回到题图':'看答案';
  el('viewer-prev').disabled=lib.viewIndex===0;el('viewer-next').disabled=lib.viewIndex===lib.entries.length-1;
}

function flipViewer(){lib.answerShown=!lib.answerShown;showViewer();}
function stepViewer(delta){
  const index=lib.viewIndex+delta;
  if(index<0||index>=lib.entries.length)return;
  lib.viewIndex=index;lib.answerShown=false;showViewer();
}

el('library-mode').addEventListener('change',()=>{lib.mode=el('library-mode').value;lib.page=0;renderLibrary();});
el('library-chapter').addEventListener('change',()=>{lib.chapter=el('library-chapter').value;lib.page=0;renderLibrary();});
el('library-form').addEventListener('submit',e=>{e.preventDefault();lib.query=el('library-query').value.trim();lib.page=0;renderLibrary();});
el('library-query').addEventListener('search',()=>{lib.query=el('library-query').value.trim();lib.page=0;renderLibrary();});
el('library-prev').addEventListener('click',()=>{lib.page--;renderLibrary();});
el('library-next').addEventListener('click',()=>{lib.page++;renderLibrary();});
el('viewer-exit').addEventListener('click',()=>viewer.close());
el('viewer-answer').addEventListener('click',flipViewer);
el('viewer-prev').addEventListener('click',()=>stepViewer(-1));
el('viewer-next').addEventListener('click',()=>stepViewer(1));
viewer.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();stepViewer(event.key==='ArrowRight'?1:-1);}
});
document.querySelectorAll('.lookup-shortcut').forEach(button=>button.addEventListener('click',()=>{
  lib.mode=button.dataset.library;lib.chapter=button.dataset.topic||'all';lib.query='';lib.page=0;
  el('library-mode').value=lib.mode;el('library-chapter').value=lib.chapter;el('library-query').value='';
  renderLibrary();
  if(button.dataset.topic&&lib.entries.length)openViewer(0);else location.hash='lookup';
}));
renderLibrary();

document.querySelectorAll('.walk-toggle[data-view]').forEach(toggle=>toggle.addEventListener('click',()=>{
  const panel=toggle.closest('.walk-content');
  const figure=panel.querySelector('.walk-figure');
  const img=figure.querySelector('img');
  const detail=toggle.dataset.view==='detail';
  panel.querySelectorAll('.walk-toggle[data-view]').forEach(button=>button.setAttribute('aria-pressed',String(button===toggle)));
  img.src=detail?figure.dataset.detail:figure.dataset.full;
  figure.querySelector('figcaption').textContent=detail?figure.dataset.detailCaption:figure.dataset.fullCaption;
  img.alt=figure.querySelector('figcaption').textContent;
}));

const zoomViewer=el('zoom-viewer');
const zoomScroll=el('zoom-scroll');

function setZoom(expanded){
  zoomScroll.classList.toggle('zoom-enlarged',expanded);
  el('zoom-size').setAttribute('aria-pressed',String(expanded));
  el('zoom-size').textContent=expanded?'适合宽度':'放大 2 倍';
  if(!expanded)zoomScroll.scrollTo(0,0);
}

function openFigureZoom(button, overview=false){
  const src=button.querySelector('img');
  const figure=button.closest('figure');
  const label=overview?figure.dataset.fullCaption:figure.querySelector('figcaption').textContent.trim();
  el('zoom-photo').src=overview?figure.dataset.full:src.src;
  el('zoom-photo').alt=overview?label:src.alt;
  el('zoom-caption').textContent=label;
  setZoom(false);
  zoomViewer.showModal();
}
document.querySelectorAll('.figure-zoom').forEach(button=>button.addEventListener('click',()=>openFigureZoom(button)));
document.querySelectorAll('.walk-overview').forEach(button=>button.addEventListener('click',()=>{
  openFigureZoom(button.closest('.walk-content').querySelector('.figure-zoom'),true);
}));
el('zoom-close').addEventListener('click',()=>zoomViewer.close());
el('zoom-size').addEventListener('click',()=>setZoom(el('zoom-size').getAttribute('aria-pressed')!=='true'));
