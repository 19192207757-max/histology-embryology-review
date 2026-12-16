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
 if b'data-room-v2' in html:continue
 prefix='../'*path.count('/')+'review/hub/'
 script='study.js' if i==9 else 'bridge.js'
 tag=f'<script defer data-room-v2 data-course="{i}" src="{prefix}{script}?v=2"></script>'
 anchor=b'</body>' if b'</body>' in html else b'</html>'
 assert html.count(anchor)==1,p
 p.write_bytes(html.replace(anchor,tag.encode()+anchor))

