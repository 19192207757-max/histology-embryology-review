// Recall prompts are separate from verified image questions.
const sprintFocus=[
[1,'上皮与细胞连接',`角化复层扁平上皮|Keratinized stratified squamous epithelium|An anucleate keratin layer covers several cell layers.|表面有无核角质层，向深部追至有核棘细胞。
未角化复层扁平上皮|Nonkeratinized stratified squamous epithelium|Superficial squames retain their nuclei in a moist lining.|表层扁平却有核，食管是典型例子。
变移上皮|Transitional epithelium|Dome-shaped umbrella cells flatten during distension.|先找表层伞细胞，再看扩张时层数减少。
假复层纤毛柱状上皮|Pseudostratified ciliated columnar epithelium|Nuclei lie at different heights, yet all cells contact the basal lamina. Motile projections line the lumen.|细胞均贴基膜，只有部分到达腔面。
微绒毛|Microvillus|An actin core supports each short projection of the brush border.|刷状缘的细密指状突起，内部为微丝。
纤毛|Cilium|This motile projection has a basal body and a typical 9 + 2 axoneme.|观察基体和微管，与微丝支撑的微绒毛区分。
静纤毛|Stereocilium|Long nonmotile actin-based projections line the epididymal duct.|附睾的特长微绒毛，无运动纤毛轴丝。
基膜|Basement membrane|This supporting sheet includes the basal and reticular laminae.|上皮基底面下的支持层，电镜下基板只是其中一部分。
紧密连接|Tight junction|This apical sealing junction limits paracellular diffusion.|相邻细胞顶侧封闭，阻止细胞间隙渗漏。
黏着带|Zonula adherens|A belt-like junction anchors actin just below the apical seal.|环绕细胞，与微丝相连。
桥粒|Desmosome|Two dense plaques anchor intermediate filaments between adjacent cells.|相邻细胞两侧对称致密斑。
半桥粒|Hemidesmosome|A basal adhesion links keratin filaments to the basal lamina.|角蛋白丝锚定基板，只有细胞侧有斑。
缝隙连接|Gap junction|Paired connexons permit ions to pass between neighboring cells.|相邻细胞通过通道通讯，不是封闭屏障。`],
[2,'结缔组织',`成纤维细胞|Fibroblast|A large pale oval nucleus and abundant rough ER indicate active matrix synthesis.|核大浅染，胞质较多，活跃合成基质。
纤维细胞|Fibrocyte|A quiescent connective tissue cell has a thin dark nucleus and scant cytoplasm.|核扁长深染，胞质少，别把整条胶原束当成细胞。
肥大细胞|Mast cell|Coarse metachromatic granules pack a resident cell near a small vessel.|血管旁异染颗粒多，与偏心核的浆细胞区分。
浆细胞|Plasma cell|An eccentric clock-face nucleus lies beside a pale Golgi zone.|车轮核、核旁浅区，粗面内质网丰富。
巨噬细胞|Macrophage|This irregular phagocyte contains lysosomes and ingested debris.|轮廓不规则，可见吞噬物。
肌腱|Tendon|Parallel collagen bundles contain rows of flattened tenocyte nuclei.|腱细胞核排列成行，胶原束无肌节。`],
[4,'三种肌与肌节',`骨骼肌|Skeletal muscle|Long striated fibers contain many peripheral nuclei.|平行长纤维，多核靠边。
心肌|Cardiac muscle|Branching striated cells meet at intercalated discs.|闰盘连接分支细胞，核多居中。
平滑肌|Smooth muscle|Spindle-shaped cells have central cigar-shaped nuclei and no cross striations.|梭形单核，横切大小不一。
肌节|Sarcomere|What contractile unit extends between two adjacent Z discs?|从一条 Z 线到下一条 Z 线。
暗带|A band|This band spans the full length of the thick filaments.|粗肌丝全长，收缩时长度基本不变。
明带|I band|This light band contains thin but no thick filaments and is bisected by a Z disc.|只有细肌丝，收缩时变窄。
H带|H zone|This central region of the A band lacks thin filaments in relaxed muscle.|暗带中央较浅，只有粗肌丝。
Z线|Z disc|Thin filaments anchor at this boundary of a contractile unit.|在明带中央，是肌节边界。
M线|M line|This line crosslinks thick filaments at the center of the H zone.|粗肌丝在肌节中央相互固定。
横桥|Cross-bridge|A myosin head binds actin during contraction. Name this link.|肌球蛋白头连接肌动蛋白。
横小管|T tubule|An invagination of the sarcolemma conducts excitation into the fiber.|肌膜内陷，腔与细胞外相通。
终池|Terminal cisterna|An expanded sac of sarcoplasmic reticulum flanks a T tubule.|肌质网末端膨大，储钙。
三联体|Triad|One T tubule lies between two terminal cisternae.|骨骼肌 A、I 带交界，数两侧终池。
二联体|Dyad|A single terminal cisterna pairs with a T tubule at a cardiac Z line.|心肌 Z 线附近，只有一侧终池。`],
[5,'神经',`有髓神经纤维|Myelinated nerve fiber|Concentric layers of compact membrane surround an axon.|髓鞘环绕一段轴突，普通制片可留下白环。
无髓神经纤维|Unmyelinated nerve fiber|Several small axons occupy grooves of one Schwann cell without compact wrapping.|多个小轴突共用施万细胞，无致密同心鞘。
郎飞结|Node of Ranvier|Compact myelin stops briefly but the axon continues between two internodes.|有髓纤维纵切看鞘断、轴突不断。
原浆性星形胶质细胞|Protoplasmic astrocyte|A gray matter glial cell has short bushy processes and vascular endfeet.|灰质，短粗分支丰富，特殊染色看突起。
纤维性星形胶质细胞|Fibrous astrocyte|This white matter astroglial subtype has long slender processes.|白质突起细长，不能单凭普通染色的小核分型。
少突胶质细胞|Oligodendrocyte|One CNS cell myelinates segments of several axons.|中枢一对多，周围有髓节段由施万细胞形成。
施万细胞|Schwann cell|This cell forms one compact myelin internode in a peripheral nerve.|一个有髓节段对应一个细胞。
小胶质细胞|Microglia|These CNS immune cells retract fine processes during phagocytic activation.|静息突起细，活化后可呈阿米巴样。
室管膜细胞|Ependymal cell|A ciliated glial lining borders the cerebral ventricles.|脑室、中央管腔面排列。
卫星细胞|Satellite cell|A ring of support cells surrounds a sensory ganglion cell body.|神经节围胞体，施万细胞沿轴突。
突触|Synapse|A vesicle-rich terminal faces a postsynaptic density across a narrow cleft.|看小泡、不对称致密带与间隙。
突触小泡|Synaptic vesicle|Small membrane-bound spheres cluster at the presynaptic active zone.|突触前膜内侧小圆泡，不是有嵴的线粒体。
运动终板|Motor end plate|A motor axon terminal faces folds of a skeletal muscle membrane.|肌膜有接合褶皱，深面有肌原纤维。
血脑屏障|Blood-brain barrier|Tight junctions seal continuous CNS capillaries supported by pericytes and astrocytic endfeet.|主要封闭处是内皮紧密连接，外有基膜、周细胞与星形胶质细胞终足。`],
[6,'循环',`大动脉|Elastic artery|Multiple elastic lamellae span the tunica media.|中膜多层弹性板，不只一条内弹性膜。
中动脉|Muscular artery|A conspicuous wavy internal elastic lamina borders many layers of smooth muscle.|中膜环行平滑肌为主。
小动脉|Small artery|Several concentric smooth muscle layers surround a narrow lumen, more than in an arteriole.|肌层少于中动脉，仍可见数层。
微动脉|Arteriole|Only one or two smooth muscle layers surround this resistance vessel.|与微静脉比，壁腔比大。
大静脉|Large vein|Longitudinal muscle bundles dominate the thick adventitia of this vessel.|外膜纵行肌束突出，中膜薄。
中静脉|Medium-sized vein|A thin media and a valve characterize this companion to a muscular artery.|腔常塌陷，可见瓣膜。
小静脉|Small vein|A relatively wide irregular lumen is bounded by a thin wall with scant muscle.|与同级动脉比较，肌层薄、腔大。
内弹性膜|Internal elastic lamina|A wavy elastic sheet separates the intima from the media.|靠腔面，外弹性膜在中膜外侧。
外弹性膜|External elastic lamina|This elastic sheet borders the adventitia on the outside of the media.|先认平滑肌中膜，再找远腔侧弹性膜。
浦肯野纤维|Purkinje fiber|Large pale conducting cells lie beneath the endocardium.|糖原多、肌原纤维靠周边，区别于普通心肌纤维。`],
[7,'免疫',`胸腺|Thymus|Lobules have dark cortices, continuous pale medullae and Hassall corpuscles.|小叶内深皮浅髓，无典型淋巴小结。
淋巴结|Lymph node|A subcapsular sinus, cortical follicles and medullary cords coexist.|看被膜下窦与皮髓分区。
脾|Spleen|White pulp surrounds arterial branches within red pulp.|无皮髓分界，先找中央动脉。
动脉周围淋巴鞘|Periarteriolar lymphoid sheath|Which T-cell zone surrounds a central arteriole in splenic white pulp?|沿中央动脉呈鞘状，淋巴小结以 B 细胞为主。
脾索|Splenic cord|Cell-rich strands lie between venous sinuses in red pulp.|网状组织与血细胞形成实性索。
脾窦|Splenic sinusoid|Elongated stave cells line these red pulp vascular spaces.|看腔及杆状内皮，与细胞密集的脾索区分。
血胸腺屏障|Blood-thymus barrier|Which cortical barrier shields developing thymocytes from blood-borne antigens?|连续内皮紧密连接及基膜、血管周隙与巨噬细胞、上皮性网状细胞及其基膜。`],
[8,'内分泌',`嗜酸性细胞|Acidophil|A pink granular endocrine cell belongs to the anterior pituitary.|远侧部红染，不能仅凭 HE 细分激素。
嗜碱性细胞|Basophil|A purple granular endocrine cell lies in a cord of the pars distalis.|垂体远侧部紫染，与血涂片嗜碱粒细胞看背景区分。
嫌色细胞|Chromophobe|This anterior pituitary cell has weakly stained scant cytoplasm.|胞质浅、细胞界限不清。
垂体细胞|Pituicyte|Name the glial support cell of the pars nervosa.|神经部浅染纤维间的小核，赫令体是轴突膨大。
球状带|Zona glomerulosa|Rounded cell clusters lie immediately under the adrenal capsule.|最外侧成团，紧贴被膜。
束状带|Zona fasciculata|Long radial cords of pale lipid-rich adrenal cells fill the broad middle zone.|宽且浅染，细胞呈直索。
网状带|Zona reticularis|Darker anastomosing cortical cords border the adrenal medulla.|最内层皮质，深染索交织。
滤泡旁细胞|Parafollicular cell|A pale calcitonin-producing cell does not border thyroid colloid.|位于滤泡基部或滤泡之间，不接触胶质。
类固醇分泌细胞|Steroid-secreting cell|Smooth ER, lipid droplets and tubular mitochondrial cristae dominate the cytoplasm.|与粗面内质网、发达高尔基体和分泌颗粒丰富的蛋白质分泌细胞对比。`],
[9,'消化管与消化腺',`食管|Esophagus|A nonkeratinized stratified squamous lining overlies submucosal mucous glands.|复层扁平上皮，黏膜下食管腺。
胃|Stomach|Gastric pits open into glands, with no villi.|胃小凹下接腺体，胃底腺有壁细胞和主细胞。
十二指肠|Duodenum|Villi and submucosal Brunner glands occur together.|黏膜下腺与绒毛同时出现。
阑尾|Appendix|Numerous lymphoid nodules surround a small irregular colonic-type lumen.|淋巴小结密集，肠腺不如结肠规整。
结肠|Colon|Straight crypts rich in goblet cells extend from a flat surface without villi.|直管腺密集，杯状细胞多。
胆囊|Gallbladder|Tall mucosal folds rest on irregular muscle without a muscularis mucosae or submucosa.|皱襞不是肠绒毛，无典型黏膜肌、黏膜下层。
黏膜肌层|Muscularis mucosae|A thin muscle sheet separates the lamina propria from the submucosa.|黏膜从腔面向外为上皮、固有层、黏膜肌。
黏膜下层|Submucosa|This connective layer contains the Meissner plexus and lies deep to the muscularis mucosae.|再向外才是肌层，肌层外为浆膜或外膜。
肌层|Muscularis externa|The myenteric plexus lies between its inner circular and outer longitudinal layers.|肌间神经丛位于两层肌之间，别认成黏膜肌。
浆膜|Serosa|Mesothelium covers this outer connective tissue coat.|有间皮为浆膜，纤维性外膜表面无间皮。
浆液性腺泡|Serous acinus|A small lumen is surrounded by cells with round nuclei and dark protein granules.|核圆，基部粗面内质网多，顶端颗粒深。
黏液性腺泡|Mucous acinus|Pale mucin pushes flat nuclei toward the basal surface.|胞质泡沫样，核扁靠基底。
闰管|Intercalated duct|A narrow low cuboidal duct directly drains an acinus.|低立方，管腔小，紧接腺泡。
纹状管|Striated duct|Columnar duct cells have basal infoldings packed with mitochondria.|基底纵纹来自膜内褶和线粒体。
肝星形细胞|Hepatic stellate cell|Which vitamin A storing cell lies in the space of Disse?|窦周隙内储脂，区别于血窦内的巨噬细胞。
库普弗细胞|Kupffer cell|Which macrophage faces the hepatic sinusoidal lumen?|突向血窦腔吞噬，非窦周隙储脂细胞。
胰岛|Pancreatic islet|A pale vascular endocrine cluster interrupts dark exocrine acini.|浅色细胞团间毛细血管多，无腺泡腔。
细胞内分泌小管|Intracellular secretory canaliculus|Deep apical invaginations with microvilli occur in a parietal cell.|腔与腺腔相通，表面有微绒毛。
微管泡系统|Tubulovesicular system|Which parietal cell membrane reservoir supplies proton pumps during secretion?|静息期胞质内丰富，分泌时并入小管膜。
线粒体|Mitochondrion|Cristae project from the inner membrane of this abundant parietal cell organelle.|壁细胞泌酸耗能，线粒体多。
胃主细胞|Chief cell|A basophilic gastric gland cell releases pepsinogen.|胃底腺底部为主，壁细胞较大、嗜酸性强。
胰腺腺泡细胞|Pancreatic acinar cell|This enzyme-secreting cell surrounds centroacinar cells.|基部粗面内质网、顶端酶原颗粒，腺泡中央可见泡心细胞。
酶原颗粒|Zymogen granule|Name the apical enzyme precursor granules shared by chief and pancreatic acinar cells.|成群圆形颗粒，基底侧平行膜囊为粗面内质网。
糖原颗粒|Glycogen granule|Nonmembranous electron-dense rosettes occur in hepatocytes.|肝细胞胞质内花簇状，无限界膜。
窦周隙|Space of Disse|Which space lies between sinusoidal endothelium and hepatocyte microvilli?|血窦内皮外侧，可见肝细胞微绒毛。
胆小管|Bile canaliculus|Adjacent hepatocytes enclose a tiny channel sealed by tight junctions.|两肝细胞间，无独立上皮管壁。`],
[10,'呼吸',`肺内支气管|Intrapulmonary bronchus|Cartilage plates and glands accompany a folded airway within lung tissue.|大、中、小支气管逐渐变细，软骨片和腺体递减，细支气管两者均无。
细支气管|Bronchiole|Smooth muscle surrounds this small airway without cartilage or glands.|平滑肌相对突出，向远端上皮降低。
终末细支气管|Terminal bronchiole|A continuous cuboidal lining marks the final conducting airway.|管壁连续，无肺泡开口。
呼吸性细支气管|Respiratory bronchiole|Scattered alveoli interrupt stretches of cuboidal bronchiolar lining.|既有成段上皮，又有肺泡开口。
肺泡管|Alveolar duct|Almost the entire passage is lined by alveolar openings with small muscle knobs.|连续肺泡开口，隔端有小结节。
肺泡囊|Alveolar sac|Several alveoli open into a common terminal chamber.|共同囊腔，不是继续延伸的管道。
克拉拉细胞|Club cell|A nonciliated bronchiolar secretory cell has a dome-shaped apex.|圆顶突向腔面，无纤毛。
Ⅰ型肺泡细胞|Type I pneumocyte|A very thin squamous cell covers most of the gas exchange surface.|胞质扁薄，构成气血屏障。
Ⅱ型肺泡细胞|Type II pneumocyte|A cuboidal alveolar cell stores surfactant in lamellar bodies.|肺泡隔转角处较圆，含板层小体。
板层小体|Lamellar body|Which organelle stores pulmonary surfactant in concentric layers?|内部膜层套叠，与线粒体嵴区分。
气血屏障|Blood-air barrier|What separates alveolar air from capillary blood at the thin side of a septum?|表面液层、Ⅰ型肺泡细胞、融合基板、毛细血管内皮。`],
[10,'泌尿',`肾小体|Renal corpuscle|Name the glomerulus and its surrounding capsule together.|血管球加肾小囊，单指毛细血管丛不能这样答。
血管球|Glomerulus|Name only the capillary tuft inside the renal capsule.|不含肾小囊及囊腔。
近曲小管|Proximal convoluted tubule|A cortical convoluted tubule has a brush border and granular pink cytoplasm.|皮质迷路，刷状缘使腔缘模糊。
远曲小管|Distal convoluted tubule|A cortical convoluted tubule has a clear lumen and lacks a brush border.|细胞较低，截面核较密。
近直小管|Proximal straight tubule|The thick descending segment retains a shorter brush border.|髓放线或外髓外带，看走行再分曲直。
远直小管|Distal straight tubule|Name the cuboidal thick ascending limb without a brush border.|粗升支，单凭横切面不强分曲直。
细段|Thin limb|A simple squamous lining forms the narrow thin portion of the nephron loop.|核突向腔，无红细胞不能单独作为排除毛细血管的依据。
集合管|Collecting duct|A regular lumen is lined by pale cells with distinct lateral borders.|胞界清，管腔规则，向乳头逐渐汇合。
球旁复合体|Juxtaglomerular apparatus|Macula densa, granular cells and extraglomerular mesangial cells form which unit?|血管极看致密斑、球旁细胞和球外系膜细胞。
致密斑|Macula densa|A plaque of crowded tubular nuclei faces the vascular pole.|小管壁一侧核密集，球旁细胞在入球微动脉壁。
足细胞|Podocyte|The visceral epithelial cell sends processes around glomerular capillaries.|胞体在尿腔侧，突起包裹毛细血管。
足突|Pedicel|Interdigitating terminal processes of podocytes rest on the basal lamina.|足突之间为滤过裂隙，裂隙上跨裂孔膜。
裂孔膜|Slit diaphragm|Name the thin bridge spanning a filtration slit.|位于相邻足突之间，不是连续基膜。
肾小球滤过屏障|Glomerular filtration barrier|Which barrier contains fenestrated endothelium, a shared basement membrane and slit diaphragms?|由血到尿按内皮、基膜、足突间裂孔膜排列。`],
[11,'男性生殖',`精原细胞|Spermatogonium|A mitotic germ cell rests directly on the seminiferous basal lamina.|贴基底，初级精母细胞更大、更靠腔。
初级精母细胞|Primary spermatocyte|Large prophase I nuclei contain coarse threads of chromatin.|粗线状染色质，数量多。
次级精母细胞|Secondary spermatocyte|This short-lived cell lies between the two meiotic divisions.|存在时间短，普通切片不轻易定性。
精子细胞|Spermatid|A small postmeiotic germ cell remodels its nucleus before release.|靠腔面，尚在变形，不等同游离精子。
精子|Spermatozoon|A released male gamete has a condensed head and flagellum.|看游离头尾和腔内位置。
支持细胞|Sertoli cell|A pale irregular nucleus with a prominent nucleolus belongs to a supporting cell inside a seminiferous tubule.|在管内，胞质跨越生精上皮。
睾丸间质细胞|Leydig cell|A steroid-producing cell lies between seminiferous tubules.|间质内成群嗜酸性细胞。
血睾屏障|Blood-testis barrier|What barrier divides the seminiferous epithelium into basal and adluminal compartments?|关键是相邻支持细胞近基底侧的紧密连接。
输出小管|Efferent ductule|Alternating tall ciliated and short absorptive cells produce a scalloped lumen.|腔缘凹凸，不同于规则附睾管。
附睾管|Epididymal duct|A regular pseudostratified lining with stereocilia surrounds stored sperm.|管腔较规则，静纤毛长。
输精管|Vas deferens|A narrow folded lumen is surrounded by a strikingly thick three-layered muscle coat.|肌层内纵、中环、外纵。`],
[11,'女性生殖',`原始卵泡|Primordial follicle|One layer of flattened follicular cells surrounds the oocyte.|卵巢皮质浅层，扁平单层。
初级卵泡|Primary follicle|Cuboidal granulosa cells surround an oocyte before an antrum forms.|颗粒细胞立方，无卵泡腔。
次级卵泡|Secondary follicle|Using the course convention, name the growing follicle in which an antrum appears.|按本课有腔分期，注意不同教材分期差异。
成熟卵泡|Graafian follicle|A single huge antrum displaces the oocyte and its mound to one side.|大腔偏心，卵丘向腔内突出。
透明带|Zona pellucida|An acellular glycoprotein coat surrounds the oocyte.|均质无核层，外侧才有放射冠。
放射冠|Corona radiata|Granulosa cells form the innermost radial layer outside the zona pellucida.|紧贴透明带的一圈细胞。
卵丘|Cumulus oophorus|A mound of granulosa cells anchors the oocyte to the follicular wall.|连接卵母细胞与卵泡壁的细胞团。
颗粒黄体细胞|Granulosa lutein cell|Large pale luteal cells occupy most of the corpus luteum.|较大浅染，膜黄体细胞较小深染。
膜黄体细胞|Theca lutein cell|Smaller darker luteal cells lie at the periphery and along septa.|多靠边缘与间隔。
增生期子宫内膜|Proliferative endometrium|Straight narrow uterine glands show mitoses during estrogen-driven growth.|腺较直，间质致密。
分泌期子宫内膜|Secretory endometrium|Tortuous uterine glands show secretions and saw-toothed lumina.|腺弯曲，间质水肿，早期可见核下空泡。
月经期子宫内膜|Menstrual endometrium|The functional layer breaks down with hemorrhage.|功能层脱落、出血，基底层保留。
输卵管|Uterine tube|Complex branching mucosal folds project into a tubal lumen lined by ciliated and secretory cells.|黏膜皱襞多级分支，与输精管厚肌壁区分。`],
[11,'皮肤',`基底层|Stratum basale|A single proliferative row rests on the epidermal basement membrane.|最深单层，半桥粒连基膜。
棘层|Stratum spinosum|Polygonal keratinocytes show intercellular bridges.|细胞间桥与桥粒相连。
颗粒层|Stratum granulosum|Flattened cells contain coarse keratohyalin granules.|深染颗粒明显，浅面为透明层或角质层。
透明层|Stratum lucidum|A thin translucent band intervenes between granular and cornified layers in thick skin.|厚皮明显，薄皮通常不显。
角质层|Stratum corneum|Anucleate flattened squames form the outermost epidermal layer.|细胞扁平无核，厚皮特别厚。
毛囊|Hair follicle|Concentric epithelial sheaths surround a hair shaft.|中央毛干，常伴皮脂腺。
汗腺分泌部|Sweat gland secretory portion|A pale coiled secretory segment has myoepithelial cells and a relatively wide lumen.|单层分泌细胞，较浅、腔较宽。
汗腺导管|Sweat gland duct|Two layers of dark cuboidal cells surround a narrow lumen.|双层立方，腔小、深染。
皮脂腺|Sebaceous gland|Pale foamy cells disintegrate to release lipid into a hair follicle.|腺泡周边深染，中央细胞泡沫样。
环层小体|Lamellar corpuscle|This deep receptor has concentric onion-like lamellae.|深部洋葱样感受器。
触觉小体|Tactile corpuscle|This oval receptor lies within a dermal papilla of glabrous skin.|真皮乳头浅部。
黑素体|Melanosome|This pigment organelle is transferred from melanocytes to keratinocytes.|含黑色素，可在角质形成细胞核上方聚集。
透明角质颗粒|Keratohyalin granule|These irregular nonmembranous dense granules occur in the granular layer.|无界膜，不同于含色素的黑素体。`]
];
