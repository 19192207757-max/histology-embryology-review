from pathlib import Path
import sys,shutil
site=Path(sys.argv[1])
target=site/'review'/'dec15'
target.mkdir(exist_ok=True)
shutil.copyfile('review-dec15/index.html',target/'index.html')
p=site/'review/index.html'
page=p.read_bytes().decode()
if 'href="dec15/"' not in page:
 anchor='<h1>医学基础课复习室</h1>'
 assert page.count(anchor)==1
 page=page.replace(anchor,anchor+"""
    <section class="directory-typing" aria-label="五科考点与自测">
      <a class="typing-link" href="dec15/"><div><h2>五科考点与自测</h2>
      <p>12 月 15 日整理版 · 41 份资料索引、124 道自测和组胚识图</p></div>
      <span class="typing-action">进入复习 →</span></a>
    </section>""")
 for i,key in enumerate(['../immunology/#flow','../biochemistry/#pathways','../#book','../anatomy/#handbook','../mayuan/#cram']):
  anchor='<li><a href="'+key+'">'
  assert page.count(anchor)==1
  page=page.replace(anchor,'<li><a href="dec15/#c'+str(i)+'">12 月整理版 · 考点自测</a></li>'+anchor)
 p.write_bytes(page.encode())

