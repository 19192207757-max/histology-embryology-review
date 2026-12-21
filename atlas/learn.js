'use strict';
const $=id=>document.getElementById(id), el=$('screen'), nativeApp=!!window.MedlexNative, local=location.protocol==='file:';
const info = {L:'光镜 PPT',A:'电镜复习',B:'电镜扫描',T:'华西图谱',M:'男性生殖',F:'女性生殖'};
const labels={all:'合并重复页',L:'光镜 PPT',AB:'电镜',T:'华西图谱',MF:'生殖课件',LABFM:'课程资料',ok:'已核题',full:'全部原页',star:'我的标记',replies:'补答复习 · 12 页',audit:'本轮核对 · 23 页',partial:'局部待核'};
const enc=t=>String(t==null?'':t).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const icons={scope:'M3 21h18 M8 17a7 7 0 1 0 8-11 M5 13h8 M10 2l6 2-3 8-6-2z M11 17v4',today:'M3 6h18v15H3z M3 11h18 M7 3v5 M17 3v5 M7 15h3',learn:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',practice:'M5 19l1-5L17 3l4 4-11 11-5 1z M14 6l4 4 M3 22h18',book:'M6 3h12v18l-6-4-6 4z',lex:'M3 18l6-14 6 14 M5 14h8 M15 9h6 M18 9v11',speak:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',close:'M6 6l12 12M6 18L18 6',arrow:'M4 12h16m-6-6 6 6-6 6',back:'M19 12H4m6-6-6 6 6 6',zoom:'M4 9V4h5 M15 4h5v5 M4 15v5h5 M15 20h5v-5',tick:'M4 12l5 5L20 6',search:'M21 21l-6-6m2-6a7 7 0 1 1-14 0 7 7 0 1 1 14 0'};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`;
const btn=(act,label,cl='',more='')=>`<button class="${cl}" data-do="${enc(act)}" ${more}>${label}</button>`;
const link=(hash,label,cl='')=>`<a class="${cl}" href="#${hash}">${label}</a>`;
const select=(id,options,val,label)=>`<select id="${id}" aria-label="${label}">${Object.keys(options).map(k=>`<option value="${enc(k)}" ${String(val)===k?'selected':''}>${enc(options[k])}</option>`).join('')}</select>`;
const pad=n=>('0'+n).slice(-2), day=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const dateLabel=k=>Number(k.slice(5,7))+' 月 '+Number(k.slice(-2))+' 日';
const key='hx-atlas.v4', rowMap={}, wordMap={}, chapterMap={}, terms=[].concat(...words);
rows.forEach(r=>rowMap[r[1]]=r);
words.forEach((group,c)=>{chapterMap[c]=(c+1)+'　'+names[c];group.forEach((w,j)=>wordMap['w'+c+'_'+j]=w)});
const valid=r=>checkedKeys.includes(r[1])&&!pending.includes(r[1])&&!duplicates[r[1]]&&r[8]>0;
const canonical=rows.filter(r=>!duplicates[r[1]]), verified=rows.filter(valid);
const baseState=()=>({seen:{},tasks:{},log:{},stars:{},pins:{},history:[],bookmark:{},round:null});
const warn=()=>{$('notice').hidden=false;$('notice').textContent='当前无法保存学习记录。请导出进度，或检查设备存储空间。'};
function readState(){
 let s=baseState();
 try{
  Object.assign(s,JSON.parse(localStorage.getItem(key)||'{}'));
  const old=JSON.parse(localStorage.getItem('histoStars')||'[]');
  old.filter(k=>rowMap[k]).forEach(k=>{if(!s.stars[k]||!s.stars[k].on)s.stars[k]={at:Date.now(),on:true}});
  Object.keys(s.stars).forEach(k=>{if(s.stars[k].on&&!old.includes(k))s.stars[k]={on:false,at:Date.now()}});
 }catch(e){warn()}
 return s;
}
let st=readState(), route='', params=[], timer, overlayFocus;
const active=(obj,k)=>obj[k]&&obj[k].on;
function save(){
 try{
  localStorage.setItem(key,JSON.stringify(st));
  localStorage.setItem('histoStars',JSON.stringify(Object.keys(st.stars).filter(k=>active(st.stars,k))));
 }catch(e){warn()}
}
function toast(t){clearTimeout(timer);$('toast').textContent=t;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,2800)}
function toggle(group,k){st[group][k]={on:!active(st[group],k),at:Date.now()};save()}
// View positions are independent of the graded history and backup schema.
const trail=(()=>{
 const key='hx-atlas-views.v1',read=()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
 let views=read(),current='',snapshot=null;
 if('scrollRestoration' in history)history.scrollRestoration='manual';
 function put(id,value){
  views=read();delete views[id];views[id]=value;
  const pages=Object.keys(views).filter(k=>k.startsWith('page:'));
  while(pages.length>100)delete views[pages.shift()];
  try{localStorage.setItem(key,JSON.stringify(views))}catch{}
 }
 function capture(){
  if(!current)return;
  const v={y:window.scrollY};
  if(snapshot)Object.assign(v,snapshot());
  if(route==='lex'&&$('find')){
   v.query=$('find').value;v.main=$('mainOnly').checked;v.mask=$('results').classList.contains('masked');
   v.open=Array.from(el.querySelectorAll('.revealed'),e=>e.closest('.wordrow').dataset.word);
  }
  if(route==='book')v.open=Array.from(el.querySelectorAll('.mistake details[open]'),e=>e.closest('.mistake').dataset.card);
  if(route==='practice'&&$('types')){
   v.type=$('types').querySelector('.selected').dataset.do.split(':')[1];
   v.ch=Array.from(el.querySelectorAll('#chaplist input:checked'),e=>e.value);v.n=$('quantity').value;
  }
  if(route==='quiz')v.round=st.round&&st.round.at+'-'+st.round.i;
  if(route==='exam'&&!$('xmode'))return;
  put('page:'+current,v)
 }
 function enter(){
  const origin=lookupOrigin();
  if(origin&&(current===origin||current.endsWith('/via/'+origin)&&current.startsWith('learn/'))){
   history.replaceState({atlasSource:origin},'',location.href)
  }
  current=[route,...params].join('/');snapshot=null;
  if(route==='lex'&&/^(lex)(\/(all|\d+)(\/w\d+_\d+)?)?$/.test(current))put('lexTab',current);
  if(route==='learn'&&!lookupOrigin()&&rowMap[params[0]]&&labels[params[1]||'all']&&params.length<=2){
   const c=rowMap[params[0]][0],f=params[1]||'all';
   if(!['star','audit','partial','replies','pending'].includes(f)){
    put('chapter:'+c,current);put('source:'+c+':'+f,params[0])
   }
  }
 }
 const view=()=>views['page:'+current]||{};
 function restore(){
  const v=view();if(v.y==null)return;
  if(route==='lex'&&$('find')){
   $('find').value=v.query||'';$('mainOnly').checked=!!v.main;$('find').oninput();
   if(v.mask){$('results').classList.add('masked');$('hide').textContent='显示英文'}
   for(const row of el.querySelectorAll('.wordrow'))if((v.open||[]).includes(row.dataset.word))row.querySelector('.meaning').classList.add('revealed')
  }
  if(route==='book')for(const item of el.querySelectorAll('.mistake'))if((v.open||[]).includes(item.dataset.card))item.querySelector('details').open=true;
  if(route==='practice'&&v.type&&$('types')){
   for(const input of el.querySelectorAll('#chaplist input'))input.checked=v.ch.includes(input.value);
   $('quantity').value=v.n;const t=Array.from($('types').children).find(t=>t.dataset.do==='form:'+v.type);if(t)t.click()
  }
  if(route==='learn'||route==='exam'&&!$('xmode')||route==='plates'||route==='quiz'&&v.round!==(st.round&&st.round.at+'-'+st.round.i))return;
  window.scrollTo(0,v.y)
 }
 window.addEventListener('pagehide',capture);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)capture()});
 return {capture,enter,view,restore,put,get:id=>views[id],bind:fn=>snapshot=fn}
})();

function navigate(hash,replace=false){
 if(location.hash==='#'+hash)return render();
 if(replace){location.replace('#'+hash)}else location.hash=hash
}
let layerBack=false;
function modal(html){
 if(['learn','plates'].includes(route)&&$('overlay').hidden){
  history.pushState({atlasOverlay:true},'',location.href);layerBack=true
 }
 overlayFocus=document.activeElement;
 $('overlay').innerHTML=`<div class="pane"><div class="end">${btn('close',icon('close'),'bare','aria-label="关闭"')}</div>${html}</div>`;
 $('overlay').hidden=false;document.body.classList.add('locked');
 $('overlay').querySelector('button').focus()
}
function closeModal(navigating=false){
 if(layerBack&&!navigating&&history.state&&history.state.atlasOverlay)history.back();
 layerBack=false;
 $('overlay').hidden=true;$('overlay').innerHTML='';document.body.classList.remove('locked');
 if(overlayFocus&&document.contains(overlayFocus))overlayFocus.focus({preventScroll:true});
 overlayFocus=null;
}
window.addEventListener('popstate',()=>{
 if(layerBack&&!(history.state&&history.state.atlasOverlay))closeModal(true)
});
function say(text){
 try{
  if(nativeApp)return MedlexNative.speak(text);
  const u=new SpeechSynthesisUtterance(text);u.lang='en-US';u.rate=.84;u.onerror=()=>toast('请启用系统英文语音');speechSynthesis.cancel();speechSynthesis.speak(u);
 }catch(e){toast('当前设备没有可用的英语朗读')}
}
const voice=en=>btn('say',icon('speak'),'audio',`aria-label="朗读 ${enc(en)}" data-text="${enc(en)}"`);

function termCard(v,c){
 const [label,zh,en,alt]=v, pool=words[c].concat(terms);
 const w=pool.find(w=>w[0]===zh&&w[1]===en)||pool.find(w=>w[1].toLowerCase()===en.toLowerCase())||pool.find(w=>w[0]===zh);
 return `<div class="pair"><div class="line"><strong>${label?'<em>'+enc(label)+'</em> ':''}${enc(zh)}</strong>${voice(en)}</div><div class="english" lang="en">${enc(en)}</div>${alt?'<small>'+enc(alt)+'</small>':''}<small>构词记忆　${enc(w&&w[5]||({淋巴结:'lymph 淋巴 + node 结',胸腺:'thymus 胸腺，相关词根 thym- 胸腺'})[zh]||'原词记忆，不推断词源')}</small></div>`
}
const revLabel={astro:'两型星形胶质细胞',myelin:'周围神经髓鞘怎样形成',sheaths:'横切与纵切看三层被膜',muscle:'一个肌节的条带与横桥',kidney:'从血侧到尿侧'};
const revGroup={
 astro:'L38 L39 T39',myelin:'A31 A32 A33 A34 A35 A36 A37 T41 T98',sheaths:'L40 L41 L42 T40',
 muscle:'A21 A22 A23 A25 L34 T34 T97',kidney:'B1 B3 B4 B5 B6 B7 T81 T106 A42'
};
function revLinks(keys){return keys.split(' ').filter(k=>rowMap[k]).map(k=>libraryLink(k,k,'chip')).join(' ')}
function revStatus(id){
 const w=wordMap[id],c=+id.slice(1).split('_')[0];
 return enc(names[c])+' · '+(rev.marks[id]?'原图考点 · 已核题':rev.figs[id]?'原图图例相关 · 非判分依据':w[4]?'原课主词 · 箭头未单核':'基础补充 · 非指定箭头')
}
function revBtn(z,id,show,inline){
 const w=wordMap[id];
 if(inline){
  const name=z==='神经元胞体'?'Neuronal cell body':w[1];
  return `<a class="revword" data-revword="${id}" href="#lex/${id.slice(1).split('_')[0]}/${id}">${enc(z)}${show?'<span lang="en">（'+enc(name)+'）</span>':''}</a>`
 }
 return `<button type="button" class="revword" data-revword="${id}" aria-label="${enc(z+' '+w[1]+' 查看词根')}">${enc(z)}${show?' <span lang="en">'+enc(w[1])+'</span>':''}</button>`
}
function revText(s,map,english,done){
 const zs=Object.keys(map).sort((a,b)=>b.length-a.length);
 if(!zs.length)return enc(s);
 const re=new RegExp(zs.map(z=>z.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')).join('|'),'g');
 let start=0,out='',match,seen={};
 while((match=re.exec(s))){
  let z=match[0], id=map[z];
  if(seen[z]||z==='白质'&&s[match.index-1]==='蛋'||z==='内膜'&&s[match.index-1]==='宫')continue;
  const supplied=s.slice(re.lastIndex).trim().toLowerCase().startsWith(wordMap[id][1].toLowerCase());
  out+=enc(s.slice(start,match.index))+revBtn(z,id,english&&!supplied&&(!done||!done[id]),true);seen[z]=1;start=re.lastIndex;
  if(done)done[id]=1;
 }
 return out+enc(s.slice(start))
}
function revDiagram(key){
 return `<div class="revfig"><button type="button" data-revfig="${key}" aria-label="放大${revLabel[key]}">${rev.figures[key]}<span>${icon('zoom')} ${revLabel[key]} · 放大示意图</span></button>
 <small>教学示意 · 非真实切片，颜色与比例仅用于定位</small></div>`
}
function revBrain(id){
 let direct=Object.keys(revGroup).find(a=>revGroup[a].split(' ').includes(id));
 let html=direct?revDiagram(direct):'';
 if(!rowMap[id]||rowMap[id][0]!==5)return html;
 let tabs=`<div class="revtable"><table><thead><tr><th>对照</th><th>原浆性<br>Protoplasmic</th><th>纤维性<br>Fibrous</th></tr></thead>
 <tbody><tr><th>位置</th><td>以灰质 Gray matter 为主</td><td>以白质 White matter 为主</td></tr>
 <tr><th>外形</th><td>灌木状，主支较粗短，细分支密</td><td>放射状，突起长而细，分叉较少，可顺纤维走行</td></tr>
 <tr><th>GFAP</th><td>许多区域信号较弱或不均，细分支易漏显</td><td>中间丝通常较丰富，主支信号多较明显</td></tr>
 <tr><th>普通 HE</th><td>在神经元胞体间找核</td><td>在纤维束间找核</td></tr>
 <tr><th>特殊染色</th><td>银浸看短而密的树丛样分支</td><td>银浸看长主支，GFAP 免疫染色看纤维走向</td></tr></tbody></table></div>
 <small>两型都有血管周足。HE 单看核不能分型，GFAP 强弱没有固定阈值。</small>`
 if(direct==='astro')html+=tabs;
 html+=`<details class="revplus"><summary>神经组织基础 · 神经元与六类胶质细胞</summary><small>按功能和位置归类。下列知识跨图对照，不代表本页全部可见。</small>`;
 rev.extras.forEach(([refs,title,p,q,m],i)=>{
  html+=`<details ${refs.split(' ').includes(id)?'open':''}><summary>${title}</summary><p>${revText(p,m,true)}</p><p>${revText(q,m,true)}</p>
  ${i===1&&direct!=='astro'?revDiagram('astro')+tabs:''}
  ${i===4?['myelin','sheaths'].filter(k=>direct!==k).map(revDiagram).join(''):''}
  <div class="refs">对照原图 ${revLinks(refs)}</div></details>`
 });
 return html+'</details>'
}
// Compare the teaching data, never infer an arrow from similar pixels.
// Share the glossary with recall, handwriting, comparisons and plate keys.
const rootIndex36=new Map();
for(const w of terms)if(w[5]&&!rootIndex36.has(w[1].toLowerCase()))rootIndex36.set(w[1].toLowerCase(),w[5]);
const plateRoots36={
 "lymph node": "lymph 淋巴 + node 结",
 "thymus": "thym- 胸腺",
 "spermatozoa": "spermat(o)- 精子 + -zoa 动物（复数形式）",
 "zymogen granule": "zymo- 酶 + -gen 前体 + granule 小颗粒",
 "mucinogen": "mucin 黏蛋白 + -ogen 前体",
 "microvillus": "micro- 微小 + villus 绒毛",
 "hemidesmosome": "hemi- 半 + desmo- 连接 + -some 体",
 "ground substance": "ground 基础 + substance 物质",
 "periosteum": "peri- 周围 + oste- 骨",
 "interstitial lamella": "interstitial 间隙的 + lamella 薄板",
 "inner circumferential lamella": "inner 内 + circumferential 环周的 + lamella 薄板",
 "endosteum": "end- 内 + oste- 骨",
 "osteon lamella": "osteon 骨单位 + lamella 薄板",
 "outer circumferential lamella": "outer 外 + circumferential 环周的 + lamella 薄板",
 "perforating canal": "perforating 穿通的 + canal 管",
 "h band": "H 取自德语 hell（亮） + band 带",
 "thick myofilament": "thick 粗 + myo- 肌 + filament 丝",
 "thin myofilament": "thin 细 + myo- 肌 + filament 丝",
 "half i band": "half 一半 + I（isotropic 各向同性）+ band 带",
 "t tubule": "T（transverse 横向）+ tubule 小管",
 "reticular fibers": "reticul- 网 + -ar 的 + fibers 纤维",
 "axodendritic synapse": "axo- 轴突 + dendritic 树突的 + synapse 突触",
 "axosomatic synapse": "axo- 轴突 + somatic 胞体的 + synapse 突触",
 "axoaxonic synapse": "axo- 轴突 + axonic 轴突的 + synapse 突触",
 "microfilament": "micro- 微小 + filament 丝",
 "vasa vasorum": "vasa 血管 + vasorum 血管的，即供应血管壁的血管",
 "external elastic membrane": "external 外 + elastic 弹性的 + membrane 膜",
 "nerve": "nerv- 神经",
 "internal elastic membrane": "internal 内 + elastic 弹性的 + membrane 膜",
 "subendothelial layer": "sub- 下 + endothelial 内皮的 + layer 层",
 "process of epithelial cell": "process 突起 + epithelial 上皮的 + cell 细胞",
 "epithelial basement membrane": "epithelial 上皮的 + basement 基底 + membrane 膜",
 "endothelium and basal lamina": "endothelium 内皮 + basal 基底的 + lamina 薄层",
 "median eminence": "median 正中的 + eminence 隆起",
 "pars tuberalis": "pars 部 + tuberalis 结节的",
 "capsule": "capsul- 囊、被膜",
 "infundibular stalk": "infundibular 漏斗形的 + stalk 柄",
 "hepatic sinusoids": "hepat- 肝 + -ic 的 + sinusoids 血窦",
 "entrances of hepatic sinusoids": "entrances 入口 + hepatic 肝的 + sinusoids 血窦",
 "hepatic cords": "hepat- 肝 + -ic 的 + cords 索",
 "portal vein": "portal 门的 + vein 静脉",
 "alveolar pore": "alveol- 小泡 + -ar 的 + pore 孔",
 "extraglomerular mesangial cells": "extra- 外 + glomerular 肾小球的 + mesangial 系膜的 + cells 细胞",
 "visceral layer of renal capsule": "visceral 脏侧的 + layer 层 + renal 肾的 + capsule 囊",
 "glomerular capillary": "glomerul- 小球 + -ar 的 + capillary 毛细血管",
 "capsular space": "capsul- 囊 + -ar 的 + space 间隙",
 "parietal layer of renal capsule": "parietal 壁侧的 + layer 层 + renal 肾的 + capsule 囊",
 "testicular lobule": "testicular 睾丸的 + lob- 叶 + -ule 小",
 "tunica albuginea": "tunica 膜 + albuginea 白色的",
 "tunica vaginalis": "tunica 膜 + vaginalis 鞘状的",
 "interstitial tissue": "interstitial 间隙的 + tissue 组织",
 "efferent duct": "ef- 向外 + fer- 携带 + duct 管",
 "epididymis": "epi- 在…之上 + didymis 睾丸",
 "ductus deferens": "ductus 管 + deferens 输送的",
 "tubulus rectus": "tubulus 小管 + rectus 直的",
 "primary follicles": "primary 初级的 + follicles 卵泡",
 "ovulation": "ovul- 卵 + -ation 过程",
 "mature corpus luteum": "mature 成熟的 + corpus 体 + luteum 黄色的"
};
function rootFor36(en){
 const key=en.trim().toLowerCase();
 return rootIndex36.get(key)||plateRoots36[key]||'原词记忆，不推断词源'
}
function rootLine36(root){return `<small class="root36">词根与构词　${enc(root)}</small>`}
function imageTerms(r){
 const k=r[1],id=duplicates[k]||k,terms=new Map();
 function add(z,en,mark,root){
  const key=en.trim().toLowerCase().replace(/\s+/g,' ');
  if(!terms.has(key))terms.set(key,{z,en,key,marks:[],root:root||rootFor36(en)});
  const a=terms.get(key);
  if(mark&&!a.marks.includes(mark))a.marks.push(mark)
 }
 if(checkedKeys.includes(k)&&!pending.includes(k))r[7].slice(0,r[8]).forEach(([mark,z,en])=>add(z,en,mark||'原题'));
 rev.data[id][3].forEach(w=>add(wordMap[w][0],wordMap[w][1],null,wordMap[w][5]));
 return Array.from(terms.values())
}
function difference(r,other){
 const data=x=>rev.data[duplicates[x[1]]||x[1]];
 const items=imageTerms(r),old=other?imageTerms(other):[],ref=other&&other[1];
 const groups={added:[],changed:[],common:[],removed:old.filter(a=>!items.some(b=>b.key===a.key))};
 for(const a of items){
  const before=old.find(b=>a.key===b.key);
  const kind=!before?'added':before.z!==a.z||before.marks.join('、')!==a.marks.join('、')?'changed':'common';
  groups[kind].push({...a,kind,before})
 }
 const {added,changed,common,removed}=groups;
 const same=other&&data(r)[0]===data(other)[0];
 const brief=[];
 if(added.length)brief.push('新 '+added.length);
 if(changed.length)brief.push('变 '+changed.length);
 if(removed.length)brief.push('仅前图 '+removed.length);
 if(common.length)brief.push('同 '+common.length);
 const summary=brief.length===1&&common.length?'考词相同，看图示差别':brief.join(' · ');
 const hint=(a)=>a.marks.join('、')||'关联词';
 const list=(label,arr)=>arr.length?`<div class="deltaList"><b>${label}</b>${arr.map(a=>`<div>${enc(a.z)} <span lang="en">${enc(a.en)}</span>${rootLine36(a.root)}${a.kind==='changed'?'<small>'+enc((a.before.z!==a.z?a.before.z+' · ':'')+hint(a.before)+' → '+hint(a))+'</small>':''}</div>`).join('')}</div>`:'';
 function html(){
  if(!other)return '';
  const obs=data(r)[1],prior=data(other)[1];
  return `<div class="delta34"><b>${ref} → ${r[1]}　${summary}</b>
   <p><strong>${r[1]}</strong>　${enc(obs)}</p>
   ${obs===prior?'<small>两页共用观察说明，请按各图标记辨认。</small>':'<p><strong>'+ref+'</strong>　'+enc(prior)+'</p>'}
   ${list('这张新增',added)}${list('同一英文，标注或考法有变',changed)}${list('仅 '+ref+' 列出',removed)}
   ${common.length?'<details><summary>相同词条 · '+common.length+'</summary>'+list('',common)+'</details>':''}
   <small>比较的是配文与题目标注。未列入本页考词，不代表图中没有该结构。</small></div>`
 }
 return {ref,summary,html,items,same,groups,ordered:other?[...added,...changed,...common]:items}
}

// Paper practice is self-reported and does not award quiz points.
function paperPractice(r,delta,remembered,warning){
 const c=r[0],k=r[1],host=$('copy34'),flip=$('flip32');
 const dict=new Map(),doneKey='copied:'+c;
 for(const x of canonical.filter(x=>x[0]===c&&x[1][0]!=='T').concat([r])){
  for(const a of imageTerms(x))if(!dict.has(a.key))dict.set(a.key,{...a,no:dict.size+1,source:x[1]})
 }
 let log=trail.get(doneKey)||{},all=!!remembered.all34,hide=!!trail.get('copyMask34');
 let page=0,batches=[],anchor=remembered.anchor34,undo=null;
 const has=a=>Object.prototype.hasOwnProperty.call(log,a.key);
 const count=()=>delta.items.filter(has).length;
 host.innerHTML=`<div class="line copyHead"><b id="copyCount"></b><button id="copyAll" class="bare"></button></div>
 <div id="copySheet"></div><div class="line copyBtns"><button id="copyUndo" class="bare">撤销</button><button id="copyDone" class="primary">本组抄完</button><button class="soft" id="copyNext">换组</button></div>`;
 const sheet=$('copySheet');
 function row(a){
  const num=dict.get(a.key).no;
  return `<div class="item32 copyItem"><i>${has(a)?'✓ ':''}${pad(c+1)}-${String(num).padStart(3,'0')}</i><b>${enc(a.z)}</b><span lang="en">${enc(a.en)}</span>${rootLine36(a.root)}</div>`
 }
 function show(){
  const batch=batches[page]||[],rest=delta.items.length-count();
  anchor=batch[0]&&batch[0].key;
  $('copyCount').textContent=(warning?'待核 · ':'')+'本图剩 '+rest+' / '+delta.items.length+(batches.length>1?'　'+(page+1)+'/'+batches.length+' 组':'');
  $('copyAll').textContent=all?'只看未抄':'全部词';
  $('copyNext').hidden=batches.length<2;
  $('copyUndo').disabled=!undo;
  $('copyDone').disabled=!batch.some(a=>!has(a));
  $('copyDone').textContent=!batch.length?'本图已抄完':$('copyDone').disabled?'本组已抄':'本组抄完';
  flip.textContent=hide?'核对英文':'遮英文';
  sheet.classList.toggle('paperMask',hide);
  sheet.innerHTML=batch.map(row).join('')||`<div class="copyEnd"><b>这张没有漏抄的词</b><p>本章已抄 ${Array.from(dict.values()).filter(has).length} / ${dict.size} 词。点「全部词」可重默。</p></div>`;
  sheet.scrollTop=0
 }
 function fit(){
  if(host.hidden||!host.isConnected)return;
  log=trail.get(doneKey)||{};
  const rows=delta.ordered.filter(a=>all||!has(a));
  sheet.innerHTML='';batches=[];let part=[];
  for(const a of rows){
   sheet.insertAdjacentHTML('beforeend',row(a));
   if(part.length&&sheet.scrollHeight>sheet.clientHeight+1){
    batches.push(part);part=[];sheet.innerHTML=row(a)
   }
   part.push(a)
  }
  if(part.length)batches.push(part);
  const i=batches.findIndex(b=>b.some(a=>a.key===anchor));
  page=i>=0?i:Math.max(0,Math.min(page,batches.length-1));show()
 }
 $('copyNext').onclick=()=>{page=(page+1)%batches.length;show()};
 $('copyAll').onclick=()=>{all=!all;page=0;anchor=null;fit()};
 $('copyDone').onclick=()=>{
  const fresh=batches[page].filter(a=>!has(a));if(!fresh.length)return;
  undo=fresh.map(a=>a.key);
  for(const a of fresh)log[a.key]=k;
  trail.put(doneKey,log);anchor=null;if(all&&page+1<batches.length)page++;fit()
 };
 $('copyUndo').onclick=()=>{
  if(!undo)return;anchor=undo[0];for(const id of undo)delete log[id];undo=null;trail.put(doneKey,log);fit()
 };
 return {fit,mask(){hide=!hide;trail.put('copyMask34',hide);show()},snapshot:()=>({all34:all,hide34:hide,anchor34:anchor})}
}

function sources34(k,topic){
 const orig=same34[k]||[],text=extra34[k],no=diagramByTopic[topic];
 if(!orig.length&&!text&&!no)return '';
 return `<section class="source34">
  ${text?'<p>'+enc(text)+'</p>':''}
  ${orig.length?'<b>图谱同一视野 · 局部对照</b><div class="chips">'+orig.map(([t,where])=>libraryLink(t,t+' · '+where,'chip')).join('')+'</div>':''}
  ${no?link('plates/'+no,'相关示意图填空 · 图 '+plateData[no-1].fig,'chip'):''}
 </section>`
}
function explain(r,delta){
 const [c,k,t,cn,en,desc,q,pairs,count]=r,id=duplicates[k]||k;
 const [index,obs,m,focus]=rev.data[id], [title,base,rel,em,diff,answer]=rev.topics[index];
 const audit=rev.audit[k];
 const auditLines=s=>(s.match(/[^。]+。?/g)||[]).filter(Boolean).map(line=>'<span class="auditLine">'+txt(line,true)+'</span>').join('');
 const pendingHere=pending.includes(k),ok=checkedKeys.includes(k)&&!pendingHere, scheme=Object.keys(schemes).find(s=>s.split(' ').includes(id));
 const step=(n,z,s)=>{
  const block=`<section class="revstep"><h3><span>0${n}</span>${z}</h3>${s}</section>`;
  return delta&&delta.same&&[1,2,5].includes(n)?`<details data-follow="same${n}" class="same34"><summary>${z} · 与 ${delta.ref} 相同</summary>${block}</details>`:block
 };
 const shown={};
 const txt=(s,b)=>revText(s,m,true,b?null:shown);
 const same=rev.data, refs=Object.keys(same).filter(x=>x!==id&&same[x][0]===index);
 const more={T38:'T44',T39:'T44 T45',T40:'T41 A32',T41:'T40 A33',T98:'A26 T37 A33',T99:'A28 A39',T100:'L55 A45 T49',T101:'T49 T56 T65',T102:'T68',T103:'B12 B15 B17',T104:'T75 B19 B21',T105:'T74 T77 B10',T106:'T82 B3 B4',T107:'M5 F6 M9',T90:'F17 F13',T86:'M7',T74:'T75',T68:'T69',T94:'L16',T95:'A18 A15',T96:'L28 L29 L30',T97:'A23 A24',T93:'A8',T43:'A38',T59:'L59',T66:'T67',L37:'A28 T45 T39',L41:'A34',L42:'A33',T45:'T39',B5:'B3',T81:'B3 B4 T82',A42:'B3 B5',T82:'T106 L7',L7:'T82 A12',L34:'A21',L36:'A26',L10:'B17',L17:'A15',L25:'A20',L45:'T52'};
 const sameRefs=Array.from(new Set(((more[id]||'')+' '+refs.join(' ')).trim().split(' '))).filter(x=>rowMap[x]&&x!==id);
 const all=Array.from(new Set(focus.concat(Object.values(m))));
 const primary=ok?pairs.slice(0,count):[];
 const groups=[[],[],[]];
 all.forEach(wid=>{
  const w=wordMap[wid];
  const match=primary.find(v=>w[0]===v[1]||w[1].toLowerCase()===v[2].toLowerCase());
  const label=match?(match[0]||'原题'):'';
  const row=`<div class="revline" data-term="${wid}">
   <div class="revhead"><div>${label?'<em>'+enc(label)+'</em> ':''}${revBtn(w[0],wid,true)}</div>${voice(w[1])}</div>
   <small class="revroot">${enc(w[5])}</small>
   ${w[2]?'<small class="revalt">又称或缩写　'+enc(w[2])+'</small>':''}
   </div>`;
  groups[match?0:focus.includes(wid)?1:2].push(row)
 });
 const list=(i,title)=>groups[i].length?`<div class="revkeys"><div class="revcap">${title}<b>${groups[i].length}</b></div>${groups[i].join('')}</div>`:'';
 const guide=audit||['T66','T68','T98','T48','T100'].includes(id)?null:guides[id];
 const legacy=!audit&&desc!==obs&&!pendingHere&&id!=='T66'&&id!=='T68'&&!/用原图下方的双语图例/.test(desc);
 return `<article class="rev">
 ${pendingHere?'<p class="warn">本页标记待核。只练观察和鉴别，不给唯一答案，不参与判分。</p>':''}
 ${rev.localCheck[k]?'<p class="warn">局部待核 · '+enc(rev.localCheck[k])+'。这一点不作为唯一答案。</p>':''}
 <h2>${enc(cn)}</h2>${audit?'<small lang="en">'+enc(audit.en)+'</small>':''}${cn.indexOf(title)<0?'<small>'+enc(title)+'</small>':''}
 <div class="revshort"><button type="button" data-revjump="4">本图考词 ↓</button><button type="button" data-revjump="6">箭头怎么答 ↓</button></div>
 ${step(1,'基础知识','<p>'+txt(base)+'</p>')}
 ${step(2,'结构关系','<p>'+txt(rel)+'</p><div class="revmicro"><b>放大对照</b> '+txt(em)+'</div>')}
 ${step(3,'图片观察 · '+k,(k!==id?'<small>与 '+id+' 同源，按本页实际标记位置读图。</small>':'')+'<p class="revobs">'+txt(obs,true)+'</p>'+sources34(k,index)+
 (audit?'<div class="auditSource"><b>核对依据</b> '+enc(audit.source)+'<div class="refs">对照原图 '+revLinks(audit.refs)+'</div></div>':''))}
 ${step(4,'中英文对应',list(0,'原题指认')+list(1,pendingHere?'同类图辨认 · 本页待核':'本图与换位识别')+'<small>换位词用于辨认其他可能的指向，具体落点以原图为准。</small>')}
 ${step(5,'识图鉴别','<p>'+txt(diff,true)+'</p>')}
 ${step(6,'考试答案',(ok?'<b>原题 · 按所指范围</b>'+pairs.slice(0,count).map(v=>termCard(v,c)).join(''):'')+
 (rev.org[id]?'<p><b>实物片问器官</b> '+enc(rev.org[id])+'</p>':'')+
 (pendingHere?'<p class="warn">当前箭头待核。下面只作同类图练习。</p>':'')+
 (audit?'<div class="revcase"><small>'+(pendingHere?'能辨认的结构与条件式答法':'本图指认 · 按所问范围作答')+'</small><p>'+auditLines(audit.answer)+'</p></div>'+
 (audit.guess||audit.tip?'<div class="auditGuess"><b>'+(audit.guess?'待核推测':'超出图例的推测')+' · 不参与判分</b><p>'+txt(audit.guess||audit.tip,true)+'</p></div>':''):
 '<div class="revcase"><small>换位练习 · 条件成立时才这样答</small><p>'+txt(rev.keyed[id]||answer,true)+'</p></div>'))}
 ${revBrain(id)}
 ${list(2,'基础与鉴别用词 · 不一定在图中可见')}
 ${scheme?btn('scheme:'+id,'看原有对照示意图 '+icon('zoom'),'light wide'):''}
 ${sameRefs.length&&!audit?'<div class="refs revrefs">原图对照 '+revLinks(sameRefs.join(' '))+'</div>':''}
 ${legacy||guide||audioNotes[t]?`<details data-follow="course"><summary>原课笔记与老师提示 ${enc(t)}</summary>${legacy?'<p class="desc">'+enc(desc)+'</p>':''}${guide?'<p>'+enc(guide[0])+'</p><small>'+enc(guide[2])+'</small>':''}
 ${audioNotes[t]?'<h3>课堂转写 · '+enc(t)+'</h3><small>机器转写可能有同音错误，时间对应相关话题。</small><p>'+enc(audioNotes[t])+'</p>':''}</details>`:''}
 <details data-follow="foundation"><summary>${names[c]} · 基础回顾</summary><p>${enc(foundations[c])}</p></details>
 ${link('lex/'+c,'去本章词表 · '+words[c].length+' 项 →','chip')}
 </article>`
}
document.addEventListener('click',e=>{
 const jump=e.target.closest('[data-revjump]');
 if(jump){
  const el=jump.closest('.rev').querySelectorAll('.revstep')[+jump.dataset.revjump-1];
  el.scrollIntoView({block:'start'});return
 }
 const b=e.target.closest('[data-revword],[data-revfig],[data-revclose]');
 if(!b)return;
 const id=b.dataset.revword,f=b.dataset.revfig;
 if(id)e.preventDefault();
 if(b.hasAttribute('data-revclose'))return b.closest('.revpop').remove();
 const scope=b.closest('.rev');
 if(!scope)return;
 const prior=scope.querySelector('.revpop');
 if(prior)prior.remove();
 const pop=document.createElement('div');pop.className='revpop';
 pop.innerHTML='<button type="button" class="bare" data-revclose>收起 ×</button>';
 if(id){
  const [z,en,a,refs]=wordMap[id],c=+id.slice(1).split('_')[0];
  pop.innerHTML+=termCard(['',z,en,a],c)+`<small>${revStatus(id)}</small><div class="refs">${revLinks(refs.join(' '))}</div>${link('lex/'+c+'/'+id,'定位章末词条 →','chip')}`;
  (b.closest('.revline,p,.revmicro')||b).insertAdjacentElement('afterend',pop);
 }else{
  const html=`<h3>${revLabel[f]} · 教学示意</h3><label>放大 <input class="revsize" type="range" min="100" max="400" value="165" step="5"></label><div class="revpan">${rev.figures[f]}</div><small>拖动滑块缩放，横向滑动查看细节。</small>`;
  if($('overlay').hidden){modal(html);$('overlay').firstElementChild.classList.add('large');return}
  pop.innerHTML+=html;b.closest('.revfig').insertAdjacentElement('afterend',pop)
 }
 pop.scrollIntoView({block:'nearest'})
});
document.addEventListener('input',e=>{
 if(e.target.classList.contains('revsize'))e.target.parentNode.nextElementSibling.firstElementChild.style.width=e.target.value+'%';
});

function stageHTML(k,blind=false){
 return `<div id="frame"><div id="stage"><img decoding="async" fetchpriority="high" id="micro" alt="${blind?'待辨认的原图':'图源 '+k}" src="${k}.jpg" draggable="false"></div><div class="glass">${btn('minus','−','','aria-label="缩小"')}${btn('reset','100%','','id="factor" aria-label="复位"')}${btn('plus','＋','','aria-label="放大"')}${btn('expand',icon('zoom'),'','aria-label="全屏看图"')}</div><button hidden id="retryImg" data-do="retryImg">图片未载入，点此重试</button></div>`
}
let zoomControl=()=>{};
function setupStage(saved){
 const img=$('micro'),stg=$('stage');
 if(!img)return;
 let scale=1,x=0,y=0,pts=new Map(),last,travel=0,tap=0;
 const draw=()=>{
  let maxX=stg.clientWidth*(scale-1)/2,maxY=stg.clientHeight*(scale-1)/2;
  x=Math.min(maxX,Math.max(-maxX,x));y=Math.min(maxY,Math.max(-maxY,y));
  img.style.transform=`translate(${x}px,${y}px) scale(${scale})`;$('factor').textContent=Math.round(scale*100)+'%';
 };
 function zoom(f,px=0,py=0){
  const sc=Math.max(1,Math.min(8,scale*f));x=px+(x-px)*sc/scale;y=py+(y-py)*sc/scale;scale=sc;draw();
 }
 zoomControl=act=>{
  if(act==='expand'){
   let full=$('frame').classList.toggle('max');
   document.body.classList.toggle('locked',full);
   $('frame').querySelector('[data-do=expand]').innerHTML=full?'退出':icon('zoom');
   $('frame').querySelector('[data-do=expand]').setAttribute('aria-label',full?'退出全屏':'全屏看图');
   zoom(0);
  }else if(act==='retryImg'){img.src=img.src.split('?')[0]+'?retry='+Date.now()}
  else zoom(act==='plus'?1.45:act==='minus'?1/1.45:0)
 };
 const retry=$('retryImg');
 img.onerror=()=>{retry.hidden=false;stg.classList.remove('loading')};
 img.onload=()=>{retry.hidden=true;stg.classList.remove('loading')};
 if(!img.complete)stg.classList.add('loading');
 if(img.complete&&!img.naturalWidth)img.onerror();
 function point(e){const rect=stg.getBoundingClientRect();return [e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2]}
 function pos(){
  let [u,v]=Array.from(pts.values());if(!u)return null;
  return !v?[u[0],u[1],0]:[(u[0]+v[0])/2,(u[1]+v[1])/2,Math.hypot(u[0]-v[0],u[1]-v[1])];
 }
 const position=()=>({scale,x:x/stg.clientWidth,y:y/stg.clientHeight});
 if(saved&&saved.scale>=1&&saved.scale<=8){
  scale=saved.scale;x=saved.x*stg.clientWidth;y=saved.y*stg.clientHeight;draw()
 }
 stg.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.16:1/1.16,...point(e))};
 stg.onpointerdown=e=>{stg.setPointerCapture(e.pointerId);pts.set(e.pointerId,point(e));last=pos();travel=pts.size>1?100:0};
 stg.onpointermove=e=>{
  if(!pts.has(e.pointerId))return;
  pts.set(e.pointerId,point(e));let p=pos(),dx=p[0]-last[0],dy=p[1]-last[1];
  travel+=Math.abs(dx)+Math.abs(dy);x+=dx;y+=dy;zoom(last[2]&&p[2]?p[2]/last[2]:1,p[0],p[1]);last=p;
 };
 stg.onpointerup=e=>{
  if(pts.size===1&&travel<8){let now=Date.now();if(now-tap<340){zoom(scale>1?0:2.5,...point(e));tap=0}else tap=now}
  pts.delete(e.pointerId);last=pos();
 };
 stg.onpointercancel=stg.onlostpointercapture=e=>{pts.delete(e.pointerId);last=pos()};
 return position;
}
function pages(c,f='all'){
 return rows.filter(r=>{
  const k=r[1];
  if(f==='replies')return rev.review30.includes(k);
  if(f==='audit')return !!rev.audit[k];
  if(f==='partial')return !!rev.localCheck[k];
  if(f==='pending')return pending.includes(k);
  if(f==='star')return active(st.stars,k);
  return r[0]===c&&(f==='full'||!duplicates[k]&&(f==='all'||(f==='ok'?valid(r):f.includes(k[0]))));
 })
}
const chapterFirst=c=>pages(c)[0][1];
function bookmark(c){
 const item=st.bookmark, r=rowMap[item.k];
 if(r&&(c===undefined||c===r[0]))return 'learn/'+item.k+'/'+item.f;
 if(c!==undefined){
  const previous=trail.get('chapter:'+c);
  if(previous){
   const [,k,f]=previous.split('/');
   if(rowMap[k]&&labels[f]&&pages(c,f).includes(rowMap[k]))return previous
  }
  const latest=rows.filter(x=>x[0]===c&&st.seen[x[1]]).sort((a,b)=>st.seen[b[1]]-st.seen[a[1]])[0];
  if(latest)return 'learn/'+latest[1]+'/'+(duplicates[latest[1]]?'full':'all')
 }
 return 'learn/'+chapterFirst(c===undefined?defaultC():c)+'/all'
}
function lookupOrigin(){
 if(route!=='learn'||params[2]!=='via')return '';
 const from=params.slice(3).join('/');
 return /^(book|lex(\/(all|\d+)(\/w\d+_\d+)?)?|quiz|plates(\/\d+)?|exam(\/wrong)?)$/.test(from)?from:''
}
function libraryLink(k,title,cl){
 const from=['lex','book','quiz','exam','plates'].includes(route)?[route,...params].join('/'):lookupOrigin();
 return link('learn/'+k+'/'+(duplicates[k]?'full':'all')+(from?'/via/'+enc(from):''),title,cl)
}
function launchChapter(c,filter='all'){
 let list=pages(c,filter);
 if(!list.length){toast('此范围暂无图片，请选择其他来源');return}
 const old=trail.get('source:'+c+':'+filter);
 const target=list.find(r=>r[1]===old)||list.find(r=>r[1]===params[0])||list[0];
 navigate('learn/'+target[1]+'/'+filter)
}
let stayFull=false,readerTurn=false;
let leaveReader=()=>{},turn=()=>{};
function compare(k,reference){
 const r=rowMap[k],c=r[0],group=pages(c);
 const match={L38:'T39',L39:'T39',T39:'L39',T40:'T41',T41:'T40',L40:'L42',L41:'A34',L42:'L40',A33:'A34',A34:'A33',A32:'T40',T44:'T45',A28:'T99',L37:'T39',L13:'T20',A31:'A32',A38:'T43',B33:'T43',B14:'B15',A46:'A45',B26:'A45',M4:'T85',F4:'T88',F5:'T88',F7:'T89',F9:'T89',F10:'T90',F11:'T107',L55:'T61',B4:'T106',B6:'T106',B5:'B3',T81:'T106',T82:'T106',T106:'T82',L7:'T82',L10:'B17',L17:'A15',L34:'L36',L35:'L36',L36:'L34',A21:'A22',A22:'A21',A23:'A24',A24:'A23',L45:'L48',L46:'L48',L48:'L45',L52:'L59',L59:'L52',A40:'A43',A43:'A40'};
 const other=reference||match[k]||(group.find(x=>x[1]!==k&&x[1]!==duplicates[k])||group[0])[1];
 const pane=(side,r)=>`<div><small>${names[r[0]]} · ${r[1]}${r[1]==='B14'?' · 原始拍照版':r[1]==='B15'?' · 清晰完整版':''}</small>
 <img decoding="async" loading="lazy" src="${r[1]}.jpg" alt="${r[1]} 原图"><details><summary>看名称与鉴别</summary>${explain(r)}</details></div>`;
 const opts={};group.concat(canonical.filter(x=>x[0]!==c)).forEach(x=>{if(x[1]!==k)opts[x[1]]=x[1]+' · '+x[3]});
 modal(`<h2>双图对照</h2><p class="muted">${k==='B14'?'B14 学习页采用 B15 清晰版。这里保留原拍照图，可用圆核和两颗黑星对齐。':'先找共同点，再各说出一个能区分它们的特征。'}</p>
 <label>对照图　${select('against',opts,other,'选择对照图')}</label>
 <div class="compare">${pane('left',r)}<section id="rightPhoto">${pane('right',rowMap[other])}</section></div><section id="diff34">${difference(r,rowMap[other]).html()}</section>`);
 $('overlay').firstElementChild.classList.add('large');
 $('against').onchange=e=>{
  const target=rowMap[e.target.value];
  $('rightPhoto').innerHTML=pane('right',target);$('diff34').innerHTML=difference(r,target).html()
 }
}
// B14 is a blurred crop of B15. Keep its own progress and original comparison scan.
function studyImage(k){return k==='B14'?'B15':k}
function study(){
 const r=rowMap[params[0]]||rowMap[chapterFirst(defaultC())], c=r[0],k=r[1];
 let f=labels[params[1]]?params[1]:'all';
 if(!pages(c,f).includes(r))f=duplicates[k]?'full':'all';
 const list=pages(c,f), n=list.indexOf(r);
 const from=lookupOrigin(),suffix=from?'/via/'+from:'';
 if(!from||!st.bookmark.k)st.bookmark={k,f,at:Date.now()};
 st.seen[k]=Date.now();save();
 turn=delta=>{
  if(!list[n+delta])return;
  readerTurn=true;stayFull=$('frame').classList.contains('max');
  navigate('learn/'+list[n+delta][1]+'/'+f+suffix,true);
 };
 let options={};list.forEach((x,i)=>options[x[1]]=(i+1)+' · '+x[1]+(st.cover?'':'  '+x[3]));
const bookPage=k[0]==='T', last=n===list.length-1, id=duplicates[k]||k;
 const [topic,obs]=rev.data[id];
 const previous=list.slice(0,n).reverse().find(x=>x[0]===c&&(x[1][0]==='T')===bookPage&&rev.data[duplicates[x[1]]||x[1]][0]===topic);
 const delta=difference(r,previous);
 const warning=pending.includes(k)?'待核 · 仅供观察':rev.localCheck[k]?'局部待核 · '+rev.localCheck[k]:'';
 const question=r[6]||'先定位，再说出结构、依据和英文名。';
 const feedback=rev.review30.includes(k)||['audit','partial','pending'].includes(f)?atlasFeedback.entry(k):'';
 const detail=()=>`${feedback}<div class="line">${valid(r)?btn('this:'+k,'自测这张图','soft'):link('practice/'+(c+1),'本章自测','soft')}${link('lex/'+c,'章末词表','bare')}</div><h3>${enc(question)}</h3>${delta.ref?'<details class="same34"><summary>与 '+delta.ref+' 的差别</summary>'+delta.html()+'</details>':''}${explain(r,delta)}`;
 el.innerHTML=`<div class="reader32${bookPage?' paper32':''}">
 <section class="toolbar">${select('chap',chapterMap,c,'章节')}${select('source',labels,f,'图源')}${select('choose',options,k,'选图')}
 ${btn('star:'+k,active(st.stars,k)?'★ 已标记':'☆ 标记',active(st.stars,k)?'star marked32':'star')}${link('lex/'+c,'词表','soft')}</section>
 <div class="spread32">
 <div class="left">${stageHTML(studyImage(k))}</div>
 ${bookPage?'':`<article class="panel answer">
 <div class="line readHead"><b id="readTitle"></b><button id="paper34" class="soft">抄写</button><button id="deep32" class="soft">完整讲解</button></div>
 <button hidden id="delta34" type="button"></button>
 <div id="copy34" hidden></div><div id="recall32"></div>
 <details id="expl" ${st.cover?'':'open'}><summary>讲解</summary><div id="detail32"></div></details>
 <div class="line step32"><span id="count32"></span><div>${btn('cover',st.cover?'每张先遮住':'每张先展开','bare')}<button id="batch32" class="soft">换组</button></div></div>
 </article>`}
 </div>
 <div class="progress"><i style="width:${100*(n+1)/list.length}%"></i></div>
 <div class="dock32">
 ${btn('prev','← 上一张','lite',n?'':'disabled')}
 <b>${n+1} / ${list.length}</b>
 <button class="soft" id="flip32"></button>
 ${btn('compare:'+k,'对照','bare')}
 ${btn('next',last?'已到末张':'下一张 →','primary',last?'disabled':'')}
 </div></div>`;
 const remembered=trail.view(),turning=readerTurn,mode=trail.get('readerMode34');
 readerTurn=false;
 const sameCover=typeof remembered.revealed==='boolean'&&remembered.cover===!!st.cover;
 let revealed=sameCover?remembered.revealed:!st.cover,deep=!bookPage&&sameCover&&remembered.deep,group=sameCover?remembered.group||0:0,batches=[],sheet=$('recall32');
 if(!bookPage&&mode&&(turning||!sameCover)){
  deep=mode==='deep';revealed=mode!=='hidden';
  if(!sameCover)group=0
 }
 const rememberMode=()=>trail.put('readerMode34',deep?'deep':revealed?'open':'hidden');
 const flip=$('flip32'),wrap=el.firstElementChild;
 let writing=!bookPage&&!!trail.get('paper34'),paper;
 const cards32=delta.ordered.map(a=>{
  const label=a.marks.join('、'),flag=!previous?'':{added:'新',changed:'变',common:'同'}[a.kind];
  return `<div class="item32 ${flag?a.kind:''}"><b>${flag?'<i>'+flag+'</i>':''}${label?'<em>'+enc(label)+'</em> ':''}${enc(a.z)}</b><span lang="en">${enc(a.en)}</span>${rootLine36(a.root)}</div>`
 });
 if(!bookPage){
  $('delta34').textContent=previous?'比 '+delta.ref+'　'+delta.summary+'　›':'';
  $('delta34').onclick=()=>compare(k,delta.ref);
  $('paper34').onclick=()=>{writing=!writing;trail.put('paper34',writing);paint32();fit32()};
 }
 function paint32(){
  if(bookPage){flip.textContent='查看讲解';return}
  wrap.classList.toggle('writing34',writing);
  $('copy34').hidden=!writing;$('paper34').textContent=writing?'退出抄写':'抄写';
  $('delta34').hidden=!previous||!revealed||deep||writing;
  $('deep32').hidden=writing;
  if(writing){
   if(!paper)paper=paperPractice(r,delta,remembered,warning);
   $('readTitle').textContent=k+' · 纸上抄写';sheet.hidden=true;$('expl').hidden=true;
   paper.fit();return
  }
  flip.textContent=revealed?'遮住答案':'看答案';
  $('deep32').textContent=deep?'返回速背':'完整讲解';
  $('readTitle').textContent=!revealed?'看图回忆':deep?'逐图精读':r[3];
  $('readTitle').title=$('readTitle').textContent;
  const pref=wrap.querySelector('[data-do="cover"]');
  pref.textContent=st.cover?'默认先遮':'默认展开';
  $('expl').hidden=!deep;$('expl').open=revealed;
  sheet.hidden=deep;
  $('batch32').hidden=deep||!revealed||batches.length<2;
  $('count32').textContent=deep?k:!revealed?'先想英文':(warning?'待核 · ':'')+(batches.length>1?'第 '+(group+1)+' / '+batches.length+' 组':'本图考点');
  if(deep){
   if(!$('detail32').childElementCount){
    $('detail32').innerHTML=detail();
    for(const section of $('detail32').querySelectorAll('details[data-follow]')){
     const pref='open34:'+section.dataset.follow;
     section.open=!!trail.get(pref);
     section.addEventListener('toggle',()=>{if(section.isConnected)trail.put(pref,section.open)})
    }
   }
   $('expl').scrollTop=0;
  }else sheet.innerHTML=revealed?(batches[group]||''):`<p>${enc(question)}</p>`;
  Array.from($('choose').options).forEach((o,j)=>o.textContent=(j+1)+' · '+o.value+(!revealed||st.cover?'':'  '+rowMap[o.value][3]));
 }
 function fit32(){
  if(writing)return paper.fit();
  if(bookPage||!sheet.isConnected||deep||!revealed)return;
  const chunks=cards32.slice();
  const note=obs?'<p><b>看图定位</b>　'+enc(obs)+'</p>':'';
  if(note){
   const index=delta.groups.added.length+delta.groups.changed.length;
   if(previous)chunks.splice(index,0,note);else chunks.push(note)
  }
  if(warning)chunks.unshift('<p class="warn">'+enc(warning)+'</p>');

  sheet.innerHTML='';batches=[];
  for(const line of chunks){
   sheet.insertAdjacentHTML('beforeend',line);
   if(sheet.lastElementChild.tagName==='P'&&sheet.lastElementChild.offsetHeight>sheet.clientHeight&&sheet.clientHeight>=60){
    const text=sheet.lastElementChild.textContent;sheet.lastElementChild.remove();
    if(sheet.childElementCount){batches.push(sheet.innerHTML);sheet.innerHTML=''}
    const part=document.createElement('p');sheet.appendChild(part);
    for(const char of text){
     const prev=part.textContent;part.textContent+=char;
     if(prev&&part.offsetHeight>sheet.clientHeight){batches.push('<p>'+enc(prev)+'</p>');part.textContent=char}
    }
   }
   if(sheet.children.length>1&&sheet.scrollHeight>sheet.clientHeight+1){
    const tail=sheet.lastElementChild;tail.remove();batches.push(sheet.innerHTML);sheet.innerHTML='';sheet.appendChild(tail)
   }
  }
  if(sheet.childElementCount)batches.push(sheet.innerHTML);
  group=Math.min(group,batches.length-1);paint32();sheet.scrollTop=0
 }
 flip.onclick=()=>{
  if(bookPage)return modal(detail());
  if(writing)return paper.mask();
  revealed=!revealed;deep=false;group=0;rememberMode();paint32();fit32()
 };
 if(!bookPage){
  $('batch32').onclick=()=>{group=(group+1)%batches.length;paint32();sheet.scrollTop=0};
  $('deep32').onclick=()=>{deep=!deep;revealed=true;rememberMode();paint32();fit32()};
 }
 wrap.querySelectorAll('[data-do="cover"]').forEach(b=>{
  b.onclick=e=>{e.stopPropagation();st.cover=!st.cover;save();b.textContent=st.cover?'每张先遮住':'每张先展开';revealed=!st.cover;deep=false;group=0;rememberMode();paint32();fit32()}
 });
 paint32();
 const size32=()=>{
  if(!wrap.isConnected)return;
  const tabs=$('tabs'),bottom=getComputedStyle(tabs).position==='fixed'?tabs.getBoundingClientRect().height:0;
  wrap.style.height=Math.max(220,window.innerHeight-wrap.getBoundingClientRect().top-bottom-6)+'px';
  fit32()
 };
 size32();requestAnimationFrame(size32);
 window.addEventListener('resize',size32);
 leaveReader=()=>{window.removeEventListener('resize',size32);leaveReader=()=>{}};

 $('chap').onchange=e=>navigate(bookmark(+e.target.value));
 $('source').onchange=e=>{launchChapter(c,e.target.value);e.target.value=f};
 $('choose').onchange=e=>{readerTurn=true;navigate('learn/'+e.target.value+'/'+f+suffix,true)};
 const position=setupStage(remembered.zoom);
 if(deep&&!writing&&!turning){
  for(const i of remembered.shared34||[]){const d=$('expl').querySelectorAll('.same34')[i];if(d&&!d.dataset.follow)d.open=true}
  $('expl').scrollTop=remembered.offset||0
 }
 trail.bind(()=>({...(paper?paper.snapshot():{}),shared34:deep&&!writing?Array.from($('expl').querySelectorAll('.same34'),(d,i)=>d.open?i:-1).filter(n=>n>=0):[],cover:!!st.cover,revealed,deep,group,zoom:position(),offset:deep?$('expl').scrollTop:0}));
 const frame=$('frame');
 frame.insertAdjacentHTML('beforeend',`<div class="fullTurn">${btn('fullPrev','←','bare',n?'aria-label="上一张"':'disabled')}<span>${n+1} / ${list.length}</span>${btn('fullNext','→','bare',last?'disabled':'aria-label="下一张"')}</div>`);
 if(stayFull){stayFull=false;zoomControl('expand')}
 if(list[n+1]&&!(navigator.connection&&navigator.connection.saveData)){
  const shown=$('micro'),later=()=>{if(shown.isConnected){let next=new Image();next.fetchPriority='low';next.decoding='async';next.src=studyImage(list[n+1][1])+'.jpg'}};
  if(shown.complete)later();else shown.addEventListener('load',later,{once:true})
 }
}
function star(k,node){
 toggle('stars',k);node.classList.toggle('marked32',active(st.stars,k));node.textContent=active(st.stars,k)?'★ 已标记':'☆ 标记';
 if(route==='learn'&&params[1]==='star'&&!active(st.stars,k)){
  toast('已取消标记，保留当前图片')
 }
 if(route==='book')render()
}
function lexicon(){
 let c=params[0]==='all'?'all':String(Number(params[0]) in chapterMap?Number(params[0]):currentC());
 el.innerHTML=`<div class="sectionhd"><h1>章末词表</h1>${btn('lexquiz','默写这一组 →','primary')}</div>
 <section class="panel"><div class="line filters">${select('lexChap',Object.assign({all:'全部章节'},chapterMap),c,'词表章节')}
 <input id="find" type="search" placeholder="搜中英文、别名、词根或图号" aria-label="搜索词表">
 ${btn('hide','遮住英文','soft','id="hide"')}<label><input type="checkbox" id="mainOnly"> 只看主要答案</label></div><p id="count" class="muted"></p><div id="results"></div></section>
 <p class="muted">图号可回到原页。补充术语用于理解，不一定在本图可见。构词提示供记忆参考。</p>`;
 const filterWords=()=>{
  const q=$('find').value.trim().toLowerCase(), ids=Object.keys(wordMap).filter(id=>{
   const w=wordMap[id];return (c==='all'||id.startsWith('w'+c+'_'))&&(!$('mainOnly').checked||w[4])&&(w.join(' ')+' '+revStatus(id)).toLowerCase().includes(q)
  });
  $('count').textContent=ids.length+' 项 · '+ids.filter(id=>wordMap[id][4]).length+' 项主要答案';
  $('results').innerHTML=ids.map(id=>{
   let [zh,en,alt,refs,main,root]=wordMap[id];
   return `<div class="wordrow" data-word="${id}"><div><b>${enc(zh)}</b><small>${main?'主要答案 · ':''}${revStatus(id)}</small></div>
   <div class="meaning">${btn('reveal','点此核对','mask')}<div><strong class="english">${enc(en)}</strong>${voice(en)}<small>别名或缩写　${enc(alt||'—')}</small><small>构词　${enc(root)}</small></div></div>
   <div class="refs">${refs.filter(k=>rowMap[k]).map(k=>libraryLink(k,((rev.marks[id]||[]).includes(k)?'✓ ':'')+k,'chip')).join('')}${btn('pin:'+id,active(st.pins,id)?'★':'☆','bare','aria-label="收藏词条"')}</div></div>`
  }).join('')||'<p>没有匹配词条，试试换个词或切到全部章节。</p>';
  el.querySelector('[data-do=lexquiz]').onclick=()=>ids.length?startRound(shuffle(ids).sort((a,b)=>Number(!!st.log[a])-Number(!!st.log[b])).slice(0,10),'词表默写'):toast('没有可练的词条');
 };
 if(wordMap[params[1]])$('find').value=wordMap[params[1]][0];$('find').oninput=filterWords;$('mainOnly').onchange=filterWords;
 $('lexChap').onchange=e=>navigate('lex/'+e.target.value,true);filterWords();
}
