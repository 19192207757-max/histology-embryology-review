from pathlib import Path
import sys,shutil
site=Path(sys.argv[1])
src=Path(__file__).resolve().parent
dst=site/'review/hub'
dst.mkdir(exist_ok=True,parents=True)
for name in ['study.css','study.js','bridge.js','index.json']:shutil.copyfile(src/name,dst/name)
for i,path in enumerate(['immunology/','biochemistry/','','anatomy/','mayuan/','connections/','review/dec15/','anatomy/specimen/','anatomy/routes/','review/']):
 p=site/path/'index.html'
 html=p.read_bytes()
 if i==9:
  html=html.replace(b'</body>',b'<script defer src="../atlas/plan-data.js?v=4"></script><script defer src="../atlas/launch.js?v=4"></script></body>')
 if b'data-room-v2' in html:continue
 prefix='../'*path.count('/')+'review/hub/'
 script='study.js' if i==9 else 'bridge.js'
 tag=f'<script defer data-room-v2 data-course="{i}" src="{prefix}{script}?v=4"></script>'
 anchor=b'</body>' if b'</body>' in html else b'</html>'
 assert html.count(anchor)==1,p
 p.write_bytes(html.replace(anchor,tag.encode()+anchor))


shutil.copytree(src.parent/'atlas',site/'atlas',dirs_exist_ok=True)
app=site/'app.js'
js=app.read_text(encoding='utf8')
anchor="link('lab',L('进入识图训练','Open slide identification'),'btn light')"
assert js.count(anchor)==1
atlas='''' <a class="btn ghost" href="./atlas/">'+L('组胚识图全册 · 逐图词根','Slide atlas · Word roots')+'</a>' '''
app.write_text(js.replace(anchor,anchor+'+'+atlas),encoding='utf8')
page=site/'index.html'
page.write_text(page.read_text(encoding='utf8').replace('app.js?v=practical-1','app.js?v=atlas-1'),encoding='utf8')
