(()=>{
const loader=document.currentScript,base=new URL('../',loader.src),s=+loader.dataset.course
const params=new URLSearchParams(location.search)
if(s===8){
 const r=document.querySelector('[data-region]'),t=document.querySelector('[data-route]')
 if(params.has('line')&&params.has('region')&&r&&t){
   r.value=params.get('region');if(r.selectedIndex>=0){r.dispatchEvent(new Event('change'));t.value=params.get('line');if(t.selectedIndex>=0)t.dispatchEvent(new Event('change'))}
 }
}
if(s===6){
 const n=key=>params.has(key)&&/^\d+$/.test(params.get(key))?+params.get(key):-1
 const file=n('file'),p=n('page'),c=n('card')
 if(P[p]){tab(2);el('source').value=P[p][0];reset();openPage(p)}
 else if(S[file]){tab(2);el('source').value=file;reset()}
 else if(C[c]){el('q').value=C[c][2];reset()}
}
const head=document.createElement('div'),r=head.attachShadow({mode:'open'}),id=s<=4?s:s===6?Number(location.hash.slice(2))||0:3
const paths=['开始复习','知识目录','刷题训练','考前冲刺']
r.innerHTML=`<style>:host{display:block;position:relative;z-index:1;background:#144f45;isolation:isolate;color:white;font:14px/1.5 "Segoe UI","Microsoft YaHei",sans-serif}nav{display:flex;align-items:center;max-width:1180px;gap:26px;margin:auto;padding:11px 4%}a{color:white;text-decoration:none;white-space:nowrap}a:hover{text-decoration:underline}a:first-child{font-weight:bold;margin-right:auto}a:last-child{margin-left:auto;color:#ffe3ac}@media(max-width:690px){nav{padding:9px 3%;font-size:13px;gap:10px;justify-content:space-between}a:first-child,a:last-child{margin:0}a:nth-child(2){display:none}span{display:none}}@media(max-width:355px){nav{font-size:12px;gap:5px}}@media print{:host{display:none}}</style><nav aria-label="统一复习导航"><a href="${base}#start">← 复习室</a>${s===5?'':paths.map((v,i)=>`<a href="${base}#course/${id}/${i}">${v}</a>`).join('')}<a href="${base}#find">⌕ <span>全站</span>搜索</a></nav>`
document.body.prepend(head)
function storePage(){
 if(s>4||!/^#(chapter|chapters|lesson|book|lab|flow|plate|key|source|path|finals|cram|focus|classics|handbook|definitions|chain|map|terms|abbr|cd|cards|atlas)(\/|$)/.test(location.hash))return
 try{localStorage.setItem('hx-room-last',JSON.stringify({s,hash:location.hash,time:Date.now()}))}catch{}
}
storePage();addEventListener('hashchange',storePage)
})()
