"""Link the mobile specimen practice area from the assembled study site."""

import sys
from pathlib import Path


def insert(path, marker, anchor, replacement):
    html = path.read_bytes().decode('utf-8')
    if marker in html:
        return
    newline = '\r\n' if '\r\n' in html else '\n'
    anchor = anchor.replace('\n', newline)
    replacement = replacement.replace('\n', newline)
    if html.count(anchor) != 1:
        raise SystemExit(f'Expected one specimen practice insertion point in {path}')
    path.write_bytes(html.replace(anchor,replacement,1).encode('utf-8'))


site = Path(sys.argv[1])
directory = '              <li><a href="../anatomy/#finals">期末导读</a></li>'
insert(site/'review/index.html','href="../anatomy/specimen/"',directory,
       directory+'\n              <li><a href="../anatomy/specimen/">标本精讲·辨认与拼写</a></li>')

label = '        <a href="#finals" data-nav="finals" aria-label="Finals">Finals <span class="nav-zh zh" lang="zh-CN">期末</span></a>'
insert(site/'anatomy/index.html','href="specimen/"',label,label+'\n'
       '        <a href="specimen/" aria-label="Specimen practice">Specimens <span class="nav-zh zh" lang="zh-CN">标本实训</span></a>')
script = 'src="review.js?v=routes1"'
insert(site/'anatomy/index.html','src="review.js?v=specimen1"',script,'src="review.js?v=specimen1"')

anchor = '''      '<section class="focus-directory"><h2>Exam topics ' + zh("考点专题") + '</h2>' + finalsFocusMenu() + '</section>' +'''
card = '''      '<section class="finals-entry"><div><h2>Specimen practice ' + zh("标本精讲和实训") +
      '</h2><p>Study each image in context, zoom in on the key landmarks, then practise identification and English spelling. ' +
      zh("按章看整图与局部，练辨认、拼写和错词，也可做限时模拟。") +
      '</p></div><a class="button" href="specimen/">Open specimen practice ' + zh("打开标本实训") + '</a></section>' +'''
insert(site/'anatomy/review.js','href="specimen/"',anchor,card+'\n'+anchor)

# Add the December study collection after assembling course links.
import runpy
runpy.run_path("review-dec15/install.py")

# The new directory and shared navigation are additive.
runpy.run_path("hub/assemble.py")
