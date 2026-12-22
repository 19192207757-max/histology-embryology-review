'use strict';
const sprint=(()=>{
 const aliases=[
 'Schwann cell|Neurolemmocyte','Filter slit|Filtration slit|Slit pore','Presynaptic membrane|Pre-synaptic membrane','Postsynaptic membrane|Post-synaptic membrane',
 'Neuromuscular junction|Motor end plate','Fenestra|Endothelial pore','Osteon|Haversian system','Germinal center|Germinal centre','Foot process|Pedicel|Secondary process|Podocyte foot process','Terminal cisterna|Terminal cisternae','Mitochondria with tubular cristae|Mitochondrion with tubular cristae','Hassall corpuscle|Thymic corpuscle','Lipid droplets|Lipid droplet','Leydig cell|Interstitial cell of testis','Myelinated nerve fiber|Myelinated nerve fibers',
 'Stave cell|Rod-shaped endothelial cell of splenic sinus','Steroid-secreting cell|Steroid hormone-secreting cell','Intracellular secretory canaliculus|Intracellular canaliculus','Plasma membrane infolding|Basal infoldings|Basal plasma membrane infoldings','Hepatic sinusoidal lumen|Hepatic sinusoid','Spermatozoon|Human spermatozoon','Parietal layer of Bowman’s capsule|Parietal layer','Splenic trabecula|Trabecula','Internal elastic lamina|IEL','High endothelial venule|HEV','Middle piece|Midpiece','Unmyelinated nerve fiber|Unmyelinated nerve fibers',
 'Vas deferens|Ductus deferens','Uterine tube|Fallopian tube|Oviduct','Transitional epithelium|Urothelium',
 'Leydig cell|Interstitial cell of testis|Interstitial cell of the testis|Testicular interstitial cell',
 'Club cell|Clara cell','Lamellar corpuscle|Pacinian corpuscle|Lamellated corpuscle','Tactile corpuscle|Meissner corpuscle',
 'Type I pneumocyte|Type I alveolar cell|Type I alveolar epithelial cell','Type II pneumocyte|Type II alveolar cell|Type II alveolar epithelial cell',
 'Thyroid gland|Thyroid','Adrenal gland|Suprarenal gland|Adrenal','Desmosome|Macula adherens','Tight junction|Zonula occludens',
 'Zonula adherens|Adherens junction','Gap junction|Nexus','Z disc|Z line','A band|Dark band','I band|Light band','H zone|H band','T tubule|Transverse tubule',
 'PALS|Periarteriolar lymphoid sheath|Periarterial lymphatic sheath|Periarterial lymphoid sheath',
 'Splenic cord|Cord of Billroth','Splenic sinusoid|Splenic sinus','Parafollicular cell|C cell','Esophagus|Oesophagus',
 'Space of Disse|Perisinusoidal space','Hepatic stellate cell|Ito cell|Fat storing cell','Pancreatic islet|Islet of Langerhans',
 'Blood-air barrier|Air-blood barrier|Alveolar capillary barrier|Respiratory membrane','Podocyte|Visceral epithelial cell of Bowman capsule',
 'Slit diaphragm|Filtration slit diaphragm','Glomerular filtration barrier|Blood urine barrier|Glomerular filtration membrane',
 'Foot process|Pedicel|Podocyte foot process','Proximal convoluted tubule|PCT','Distal convoluted tubule|DCT','Juxtaglomerular apparatus|JGA|Juxtaglomerular complex',
 'Thin limb|Thin segment|Thin limb of the loop of Henle','Distal straight tubule|Thick ascending limb','Proximal straight tubule|Thick descending limb',
 'Sertoli cell|Sustentacular cell|Supporting cell of testis','Spermatozoon|Sperm|Human spermatozoon','Epididymal duct|Duct of epididymis|Ductus epididymidis',
 'Graafian follicle|Mature follicle','Secondary follicle|Antral follicle','Granulosa lutein cell|Granulosa luteal cell','Theca lutein cell|Theca luteal cell',
 'Motor end plate|Motor endplate|Neuromuscular junction|NMJ','Node of Ranvier|Ranvier node','Myelin sheath|Myelin','Dyad|Diad',
 'Schwann cell|Neurolemmocyte','Microglia|Microglial cell','Stratum basale|Stratum germinativum',
 'Muscular artery|Medium-sized artery','Elastic artery|Large artery','Internal elastic membrane|Internal elastic lamina','External elastic membrane|External elastic lamina',
 'Striated duct|Intralobular striated duct','Goblet cell|Goblet epithelial cell','Chief cell|Gastric chief cell|Zymogenic cell',
 'Steroid-secreting cell|Steroid producing cell|Steroid hormone secreting cell','Esophagus|Oesophagus','Thymic corpuscle|Hassall corpuscle',
 'Brunner gland|Duodenal gland','Rough endoplasmic reticulum|RER|Granular endoplasmic reticulum','Smooth endoplasmic reticulum|SER',
 'Urinary bladder|Bladder','Appendix|Vermiform appendix','Submandibular gland|Submaxillary gland','Pituitary gland|Hypophysis|Pituitary',
 'Blood-brain barrier|BBB','Blood-testis barrier|Blood testicular barrier','Golgi apparatus|Golgi complex','Nerve fiber bundle|Nerve fascicle',
 'Proliferative endometrium|Proliferative phase','Secretory endometrium|Secretory phase','Menstrual endometrium|Menstrual phase'
 ];
 const norm=s=>String(s||'').normalize('NFKC').toLowerCase().trim().replace(/[’']s\b/g,'').replace(/type\s*(ii|i|1|2)\b/g,(_,n)=>'type '+({1:'i',2:'ii'}[n]||n)).replace(/fibre/g,'fiber').replace(/keratinis/g,'keratiniz').replace(/disc\b/g,'disk').replace(/[\s.'’‐‑–—-]/g,'');
 const irregular='nucleus nuclei,nucleolus nucleoli,glomerulus glomeruli,epithelium epithelia,mitochondrion mitochondria,cilium cilia,microvillus microvilli,stereocilium stereocilia,villus villi,canaliculus canaliculi,acinus acini,bronchus bronchi,spermatozoon spermatozoa,spermatogonium spermatogonia,cisterna cisternae,lamina laminae,lamella lamellae,alveolus alveoli,plexus plexuses,phalanx phalanges,body bodies,artery arteries,ovary ovaries,capillary capillaries,foot feet,process processes,sinus sinuses,synapse synapses,axis axes,calyx calyces'.split(',').map(x=>x.split(' '));
 const regular='osteoblast fibril cell fiber fibre organelle granule particle follicle structure band line disk disc duct ductule tubule corpuscle nephron sheath cord nodule bundle fascicle vessel vein layer neuron astrocyte oligodendrocyte pneumocyte podocyte osteocyte osteon platelet erythrocyte leukocyte neutrophil lymphocyte eosinophil basophil reticulocyte osteoclast fibroblast fibrocyte macrophage spermatid spermatocyte junction barrier complex gland node islet endplate plate space vesicle canal membrane gap receptor pedicel projection sinusoid papilla zone muscle tendon dyad triad lobule channel wall bronchiole crypt'.split(' ').filter(x=>!['complex','papilla'].includes(x));
 const pairs=[...irregular,...regular.map(x=>[x,x+'s']),['complex','complexes'],['papilla','papillae']];
 const synonym=new Map();
 for(const row of aliases){const a=row.split('|');for(const w of a)synonym.set(norm(w),a)}
 function forms(s){
  const a=s.toLowerCase().split(/(\s+|-)/);
  for(let i=0;i<a.length;i+=2){
   if(a[i]==='of')break;
   const pair=pairs.find(p=>p.includes(a[i]));
   if(pair&&(i===a.length-1||a[i+2]==='of'))return [s,a.map((w,j)=>j===i?pair[1-pair.indexOf(w)]:w).join(' ')]
  }return [s]
 }
 const variants=a=>[...new Map([a.target_name_en,...(a.acceptable_answers||[])].flatMap(s=>[s,...(synonym.get(norm(s))||[])]).map(s=>[norm(s),s])).values()];
 const accepted=a=>new Set(variants(a).flatMap(forms).map(norm));
 const exact=(a,s)=>!!norm(s)&&accepted(a).has(norm(s));
 const known=new Set(terms.flatMap(w=>forms(w[1])).map(norm));
 function typo(a,s){
  const x=norm(s);
  if(x.length<3||known.has(x)||exact(a,s))return '';
  for(const word of variants(a).flatMap(forms)){
   const y=norm(word);
   if(Math.abs(x.length-y.length)>1)continue;
   let i=0;while(i<x.length&&x[i]===y[i])i++;
   const [u,v]=x.length>y.length?[1,0]:x.length<y.length?[0,1]:[1,1];
   const swap=u&&v&&x[i]===y[i+1]&&x[i+1]===y[i]&&x.slice(i+2)===y.slice(i+2);
   if(!swap&&x.slice(i+u)!==y.slice(i+v))continue;
   const mark=(w,j)=>enc(w.slice(0,i))+'<mark>'+enc(w.slice(i,i+j)||'□')+'</mark>'+enc(w.slice(i+j));
   return mark(x,swap?2:u)+' → '+mark(y,swap?2:v)
  }return ''
 }
 const recall=[];
 sprintFocus.forEach(([chapter,unit,data],i)=>data.split('\n').forEach((row,j)=>{
  const [z,en,question_text,explanation_cn]=row.split('|');
  recall.push({question_id:'H'+i+'_'+j,chapter,unit,question_type:'Term',image_type:'Recall',field:'term'+norm(en),target_name_cn:z,target_name_en:en,acceptable_answers:[en],question_text,explanation_cn,kind:'鉴别练习',frequency:1})
 }));
 const old=examDB.items.filter(q=>q.verification_status==='Verified');
 const all=[...old,...sprintData,...recall,...atlasExtra];
 const wordPool=new Map();
 for(const a of [...recall,...all]){
  for(const w of accepted(a))known.add(w);
  const k=norm(a.target_name_en);
  if(!wordPool.has(k))wordPool.set(k,{...a,question_id:'W'+a.question_id,image_type:'Spelling',field:'word'+k,kind:'中译英',question_text:'Write the English term.',weight:0});
  wordPool.get(k).weight+=a.image_type==='Recall'?0:a.frequency||1
 }
 const usedWords=new Set(),spelling=[...wordPool.values()].sort((a,b)=>b.weight-a.weight).filter(q=>{
  const forms=accepted(q)
  if([...forms].some(x=>usedWords.has(x)))return false
  forms.forEach(x=>usedWords.add(x));return true
 });
 const reasons=['完全不认识','器官判断错误','结构或细胞混淆','英文单词不会','英文拼写错误'];
 const hold=new Set('V107 V108 V114 V115 V104 V106 QB24 QD24 RD24 QA11'.split(' '));
 const outside={QC3:'QA3',QC20:'QB7',QD12:'QB12',QD13:'QB13',QD14:'QB14',QD15:'QB15',QC12:'QC12',QC32:'A30',RC32:'A30',QA26:'A25',QC35:'A12',QA23:'A47',QC30:'A47',QA29:'A33',QC39:'A33',QC8:'s22',RC8:'s22',QC14:'L36',QA15:'L17',QA25:'B21',QB25:'B21',QD25:'B21',QB19:'A36',RB19:'A36',QC29:'em05',QA10:'L42',QC9:'L42',QC13:'QB13',QC2:'QB12',QD4:'QC7',QB21:'QD21',QD6:'QC11',QA14:'s04',QC5:'s04',QB8:'L44',QC21:'QC21',QC10:'s32t',QC17:'s07',QC6:'QA2',QB23:'A26',QD23:'A26',QB2:'QA1',QA7:'L3',QD7:'s24'};
 for(const a of old){
  a.field=outside[a.image_id]||a.field;
  if(a.image_id==='L13')a.mask=[.51,.03,.49,.13];
  if(a.image_id==='A32')a.mask=[.72,.82,.28,.18];
  if(a.image_id==='B6')a.mask=[0,.73,1,.27];
  if(a.image_id==='L36')a.mask=[0,0,.153,1];
  if(a.image_id==='L38'||a.image_id==='L39')a.mask=[.8,0,.2,.15];
  if(a.question_id==='QA24')a.question_text='Identify the projections within the dashed outline.'
  if(['QB23','QD23'].includes(a.question_id))a.question_text='Name the junction traced by the stepped red outline.'
  if(a.question_id==='QC22')a.question_text='Name the pale structures inside the dashed outlines.'
  if(a.question_id==='QB12'||a.question_id==='QD12')a.question_text='Identify the entire region inside the outline.'
  if(['V99','V100'].includes(a.question_id)){
   a.annotation_coordinates=[];a.annotation_type='original-arrow'
   a.question_text='Identify the astrocyte subtype indicated by the blue arrows.'
  }
  if(a.question_id==='V103')delete a.group;
  if(a.question_id==='V105')delete a.group;
  if(a.question_id==='V98')delete a.group;
  if(a.question_id==='V97')a.annotation_coordinates=[.61,.12,.517,.28];
  if(a.question_id==='V96')a.annotation_coordinates=[.30,.40,.447,.315];
  if(a.question_id==='V105')a.annotation_coordinates=[.13,.17,.251,.366];
  if(a.question_id==='V112')a.question_text='Name the filtration barrier between capillary blood and the urinary space.';
  if(a.question_id==='QA8')a.question_text='Name the adrenal zone inside the red box.';
  if(a.question_id==='QA26')a.question_text='Name the band inside the dashed blue outline.';
  if(a.question_id==='QB1')a.question_text='Identify the splenic compartment inside the yellow outline.';
  if(a.question_id==='QC12')a.question_text='Identify the concentric pink structures indicated by the arrows.';
  if(a.question_id==='QC29')a.question_text='Identify the circled transverse profile.';
  if(a.question_id==='QD1')a.question_text='Name the cortical zone between the dashed lines.';
  if(a.question_id==='QA20')a.question_text='Identify the outlined pale cluster.';
  if(a.question_id==='QC32')a.question_text='Identify the circled junction.';
  if(a.question_id==='QA16')a.question_text='Identify the outlined tissue.';
  if(a.question_id==='QB15'||a.question_id==='QD15')a.question_text='Classify the outlined ovarian follicle using the course convention.';
  if(a.question_id==='V112'||a.question_id==='V113')a.annotation_type='none';
 }
 const eligible=a=>!hold.has(a.question_id);
 const text=a=>['Recall','Spelling'].includes(a.image_type);
 function prompt(a){
  const t=a.question_type,p=a.question_text.replace(/^\d+\.\s*/,'');
  if(/^[YZ]/.test(a.question_id)||text(a)||a.kind==='真题变式')return p;
  if(a.image_id==='QA18')return 'Identify the organ on the left.'
  if(t==='Organ')return shuffle(['Identify the organ.','Which organ is shown in this section?',p])[0];
  if(/epithelium/i.test(a.target_name_en)&&t==='Tissue')return shuffle(['What type of epithelium is shown?','Classify the epithelium in this image.',p])[0];
  if(a.annotation_type==='original-arrow'&&!/blue|green|red|two|between|epithelium/i.test(p)){
   if(t==='Cell')return shuffle([p,'Identify the cell indicated by the arrow.'])[0]
   if(t==='Structure')return shuffle([p,'Name the structure indicated by the arrow.'])[0]
  }
  if(a.annotation_type==='arrow')return t==='Cell'?'Identify the cell indicated by the arrow.':'Name the structure indicated by the arrow.';
  if(t==='Tissue'&&a.annotation_type==='none')return shuffle([p,'Identify the tissue.'])[0];
  return p.replace(/ in the left picture/i,' in this image').replace(/in the picture on the left/i,'in this image').replace(/(shown|organ) below/i,'$1 here')
 }
 return {accepted,all,spelling,recall,eligible,text,exact,variants,typo,norm,reasons,prompt}
})();
