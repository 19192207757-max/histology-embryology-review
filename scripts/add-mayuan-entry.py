"""Add the Marxism review card to the assembled course directory."""

import sys
from pathlib import Path

index = Path(sys.argv[1])
page = index.read_bytes().decode('utf-8')
if 'id="public-courses"' in page:
    if 'href="../mayuan/#cram"' not in page:
        page = page.replace('<li><a href="../mayuan/#plan/20">复习路线</a></li>', '<li><a href="../mayuan/#cram">考前速背</a></li>' + '\n            '+'<li><a href="../mayuan/#plan/20">复习路线</a></li>', 1)
        index.write_bytes(page.encode('utf-8'))
    if 'href="../mayuan/#practice/mock/chain"' not in page:
        page = page.replace('<li><a href="../mayuan/#practice/mock/a">模拟卷</a></li>', '<li><a href="../mayuan/#practice/mock/chain">考前自测</a></li>' + '\n            '+'<li><a href="../mayuan/#practice/mock/a">模拟卷</a></li>', 1)
        index.write_bytes(page.encode('utf-8'))
    raise SystemExit(0)

newline = '\r\n' if '\r\n' in page else '\n'
entry = """
    <section class="directory-typing" id="public-courses" aria-labelledby="public-course-title">
      <div class="directory-section-head">
        <h2 id="public-course-title">公共基础课</h2>
      </div>
      <div class="course-grid">
        <article class="directory-course directory-biochem">
          <h3><a href="../mayuan/">马克思主义基本原理</a></h3>
          <p>六个专题的考点讲解、考前速记与整卷练习。</p>
          <ul class="directory-jumps">
            <li><a href="../mayuan/#cram">考前速背</a></li>
            <li><a href="../mayuan/#plan/20">复习路线</a></li>
            <li><a href="../mayuan/#practice/short/0/summary">简答速记</a></li>
            <li><a href="../mayuan/#practice/mock/chain">考前自测</a></li>
            <li><a href="../mayuan/#practice/mock/a">模拟卷</a></li>
          </ul>
        </article>
      </div>
    </section>
""".replace('\n', newline)
anchor = '    <div class="directory-layout">'
if anchor in page:
    page = page.replace(anchor, entry.lstrip('\r\n') + newline + anchor, 1)
else:
    page = page.replace('  </main>', entry + '  </main>', 1)
page = page.replace('<a href="#courses">课程</a>',
                    '<a href="#courses">课程</a><a href="#public-courses">公共课</a>', 1)
page = page.replace('从总站进入医学英语打字练习，或按课程和跨科主题复习。',
                    '从总站进入医学英语打字练习，或按医学课程、公共课程和跨科主题复习。', 1)
if 'id="public-courses"' not in page:
    raise SystemExit('Cannot find the main content in the course directory.')
index.write_bytes(page.encode('utf-8'))