"""Add illustrated anatomy routes to the generated review directory and finals pages."""

import sys
from pathlib import Path


def insert_links(path, marker, replacements):
    page = path.read_bytes().decode("utf-8")
    if marker in page:
        return

    newline = "\r\n" if "\r\n" in page else "\n"
    for expected, replacement in replacements:
        expected = expected.replace("\n", newline)
        replacement = replacement.replace("\n", newline)
        if page.count(expected) != 1:
            raise SystemExit(f"Expected one anatomy-route insertion point in {path}")
        page = page.replace(expected, replacement, 1)
    path.write_bytes(page.encode("utf-8"))


public = Path(sys.argv[1])
directory_anchor = '              <li><a href="../anatomy/#finals">期末导读</a></li>'
insert_links(
    public / "review/index.html",
    'href="../anatomy/routes/"',
    [(directory_anchor, directory_anchor + '\n'
      '              <li><a href="../anatomy/routes/">血管与神经走行图解</a></li>')],
)

insert_links(
    public / "anatomy/index.html",
    'src="review.js?v=routes1"',
    [('src="review.js?v=finals4"', 'src="review.js?v=routes1"')],
)

entry = '''  function illustratedRoutesEntry() {
    return '<section class="finals-entry"><div><h2>Vessel and nerve routes ' + zh("血管与神经走行图解") +
      '</h2><p>38 illustrated routes with labelled landmarks and fill-in recall. ' + zh("按部位看走行，遮住图文标注自测。") +
      '</p></div><a class="button" href="routes/">Open diagrams ' + zh("打开图解") + '</a></section>';
  }

'''
index_anchor = "  function finalsIndex(group) {"
finals_topics_anchor = '''      '<section class="focus-directory"><h2>Exam topics ' + zh("考点专题") + '</h2>' + finalsFocusMenu() + '</section>' +'''
focus_anchor = '''      '<p class="focus-heading">' + zh(topic.cn) + '</p>' + finalsFocusMenu(topic.id) +'''
insert_links(
    public / "anatomy/review.js",
    "function illustratedRoutesEntry()",
    [
        (index_anchor, entry + index_anchor),
        (finals_topics_anchor, finals_topics_anchor + "\n      illustratedRoutesEntry() +"),
        (focus_anchor, focus_anchor + '\n'
         '      (["nerves", "vessels"].includes(topic.id) ? illustratedRoutesEntry() : "") +'),
    ],
)
