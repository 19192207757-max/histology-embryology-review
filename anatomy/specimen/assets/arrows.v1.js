'use strict';

(() => {
  const byId = id => document.getElementById(id);
  const study = byId('arrow-study');
  const canvas = byId('arrow-crop');
  const frame = byId('arrow-frame');
  const status = byId('arrow-loading');
  const magnifier = byId('arrow-zoom');
  const spelling = byId('arrow-input');
  const answerToggle = byId('arrow-answer-toggle');
  const diagrams = new Map();
  let selected = null;
  let extraZoom = false;
  let hiddenAnswer = false;

  function paintCrop() {
    if (!study.open || !selected) return;
    const { point, picture } = selected;
    if (!point.at || !picture.naturalWidth) return;
    const width = picture.naturalWidth;
    const height = picture.naturalHeight;
    const w = frame.clientWidth;
    const h = frame.clientHeight;
    if (!w || !h) return;
    const magnification = extraZoom ? 0.18 : 0.34;
    const sw = Math.min(width, height * w / h, Math.min(width, height) * magnification * Math.max(1, w / h));
    const sh = sw * h / w;
    const x = point.at[0] * width;
    const y = point.at[1] * height;
    const sx = Math.max(0, Math.min(width - sw, x - sw / 2));
    const sy = Math.max(0, Math.min(height - sh, y - sh / 2));
    const density = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    const ctx = canvas.getContext('2d');
    ctx.scale(canvas.width / w, canvas.height / h);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(picture, sx, sy, sw, sh, 0, 0, w, h);
    const cx = Math.max(3, Math.min(w - 3, (x - sx) * w / sw));
    const cy = Math.max(3, Math.min(h - 3, (y - sy) * h / sh));
    ctx.beginPath();
    ctx.arc(cx, cy, extraZoom ? 16 : 12, 0, Math.PI * 2);
    ctx.strokeStyle = '#172520';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = '#ffdb58';
    ctx.lineWidth = 2;
    ctx.stroke();
    canvas.hidden = false;
    status.hidden = true;
  }

  function setZoom(next) {
    extraZoom = next;
    magnifier.setAttribute('aria-pressed', String(next));
    magnifier.textContent = next ? '缩回一点' : '再放大';
    paintCrop();
  }

  function setAnswer(next) {
    hiddenAnswer = next;
    byId('arrow-answer').hidden = next;
    answerToggle.setAttribute('aria-pressed', String(next));
    answerToggle.textContent = next ? '显示答案' : '遮住答案';
  }

  function spellWords(english) {
    const output = byId('arrow-english');
    output.replaceChildren();
    english.split(' ').forEach((word, i) => {
      if (i > 0) output.append(' ');
      const segment = document.createElement('span');
      segment.textContent = word;
      output.append(segment);
    });
  }

  function open(diagram, index, trigger) {
    const point = diagram.data.points[index];
    const picture = diagram.fullPicture;
    selected = { diagram, point, index, picture, trigger };
    const current = selected;
    byId('arrow-position').textContent = `${diagram.title} · ${index + 1}/${diagram.data.points.length}`;
    byId('arrow-name').textContent = point.label;
    byId('arrow-find').textContent = point.find;
    byId('arrow-compare').textContent = point.compare;
    byId('arrow-side').textContent = point.side;
    spellWords(point.en);
    byId('arrow-aliases').textContent = point.aliases.length ? '也可写 ' + point.aliases.join(' ／ ') : '';
    byId('arrow-aliases').hidden = !point.aliases.length;
    spelling.value = '';
    spelling.removeAttribute('aria-invalid');
    byId('arrow-result').textContent = '';
    byId('arrow-result').className = '';
    byId('arrow-prev').disabled = index === 0;
    byId('arrow-next').disabled = index === diagram.data.points.length - 1;
    byId('arrow-local').hidden = !point.at;
    canvas.hidden = true;
    canvas.setAttribute('aria-label', point.cn + '的放大局部，黄色细圈标出落点');
    status.textContent = '正在加载局部图…';
    status.hidden = false;
    setAnswer(hiddenAnswer);
    if (!study.open) study.showModal();
    study.scrollTop = 0;
    byId('arrow-close').focus({ preventScroll: true });
    setZoom(false);
    if (point.at && !picture.naturalWidth) {
      if (!picture.src) picture.src = diagram.figure.dataset.full;
      picture.decode().then(
        () => { if (selected === current) paintCrop(); },
        () => { if (selected === current) status.textContent = '局部图未能加载。请关闭后重试，或先看下方讲解。'; }
      );
    }
  }

  function convert(point, rect, width, height) {
    const [x0, y0, x1, y1] = rect;
    return [(point[0] - x0) / (x1 - x0) * width, (point[1] - y0) / (y1 - y0) * height];
  }

  function segmentDistance(x, y, a, b) {
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
  }

  function hitPoint(diagram, x, y) {
    let nearest = null;
    for (const point of diagram.visible) {
      const distance = Math.hypot(x - point.tip[0], y - point.tip[1]);
      if (distance < 11 && (!nearest || distance < nearest.distance)) nearest = { point, distance };
    }
    if (nearest) return nearest.point.index;
    for (const point of diagram.visible) {
      const distance = point.path.reduce((best, end, i, path) => i ?
        Math.min(best, segmentDistance(x, y, path[i - 1], end)) : best, 8);
      if (distance < 8 && (!nearest || distance < nearest.distance)) nearest = { point, distance };
    }
    return nearest?.point.index;
  }

  function layout(diagram) {
    const { img, layer, data, stage } = diagram;
    const box = img.getBoundingClientRect();
    if (!img.naturalWidth || !box.width || !box.height) {
      diagram.visible = [];
      layer.hidden = true;
      return;
    }
    const ratio = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
    const width = img.naturalWidth * ratio;
    const height = img.naturalHeight * ratio;
    const rect = diagram.detail ? data.detail : [0, 0, 1, 1];
    const parent = stage.getBoundingClientRect();
    layer.hidden = false;
    layer.style.left = (box.left - parent.left + (box.width - width) / 2) + 'px';
    layer.style.top = (box.top - parent.top + (box.height - height) / 2) + 'px';
    layer.style.width = width + 'px';
    layer.style.height = height + 'px';
    diagram.visible = [];
    data.points.forEach((point, index) => {
      const marker = diagram.markers[index];
      if (!point.at) return;
      const tip = convert(point.at, rect, width, height);
      marker.hidden = tip[0] < 0 || tip[1] < 0 || tip[0] > width || tip[1] > height;
      if (marker.hidden) return;
      marker.style.left = tip[0] + 'px';
      marker.style.top = tip[1] + 'px';
      diagram.visible.push({ index, tip, path: point.path.map(p => convert(p, rect, width, height)) });
    });
  }

  for (const stage of document.querySelectorAll('[data-arrow-group]')) {
    const id = stage.dataset.arrowGroup;
    const card = stage.closest('.walk-card');
    const diagram = {
      title: card.querySelector('summary').textContent.trim(),
      data: window.specimenArrows[id],
      img: stage.querySelector('img'),
      layer: stage.querySelector('.arrow-layer'),
      figure: stage.closest('figure'),
      stage, fullPicture: new Image(), detail: false, visible: []
    };
    diagrams.set(card, diagram);
    diagram.markers = diagram.data.points.map((point, index) => {
      if (!point.at) return null;
      const marker = document.createElement('span');
      marker.className = point.number !== null && !point.path.length ? 'arrow-pin arrow-number' : 'arrow-pin';
      marker.dataset.pin = index;
      diagram.layer.append(marker);
      return marker;
    });
    const directory = card.querySelector('.arrow-directory');
    const list = directory.querySelector('.arrow-choices');
    const count = diagram.data.points.filter(p => p.at).length;
    directory.querySelector('span').textContent = `${count} 处`;
    diagram.data.points.forEach((point, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = point.number === null ? point.label : `${point.number} · ${point.label}`;
      if (!point.at) button.textContent += '（文字讲解）';
      button.addEventListener('click', () => open(diagram, index, button));
      list.append(button);
    });
    stage.addEventListener('click', event => {
      if (!event.detail) return;
      const box = diagram.layer.getBoundingClientRect();
      const index = hitPoint(diagram, event.clientX - box.left, event.clientY - box.top);
      if (index === undefined) return;
      event.preventDefault();
      event.stopPropagation();
      open(diagram, index, stage.querySelector('button'));
    }, true);
    diagram.img.addEventListener('load', () => layout(diagram));
    new ResizeObserver(() => layout(diagram)).observe(stage);
    card.querySelectorAll('.walk-toggle[data-view]').forEach(toggle => toggle.addEventListener('click', () => {
      diagram.detail = toggle.dataset.view === 'detail';
      layout(diagram);
    }));
    if (diagram.img.complete) layout(diagram);
  }

  function openLinkedFigure() {
    const card = document.getElementById(location.hash.slice(1));
    if (!diagrams.has(card)) return;
    card.open = true;
  }
  window.addEventListener('hashchange', openLinkedFigure);
  openLinkedFigure();
  new ResizeObserver(paintCrop).observe(frame);
  byId('arrow-close').addEventListener('click', () => study.close());
  magnifier.addEventListener('click', () => setZoom(!extraZoom));
  answerToggle.addEventListener('click', () => setAnswer(!hiddenAnswer));
  study.addEventListener('close', () => {
    selected?.trigger.focus({ preventScroll: true });
    selected = null;
  });
  byId('arrow-prev').addEventListener('click', () => open(selected.diagram, selected.index - 1, selected.trigger));
  byId('arrow-next').addEventListener('click', () => open(selected.diagram, selected.index + 1, selected.trigger));
  byId('arrow-spelling-form').addEventListener('submit', event => {
    event.preventDefault();
    if (!spelling.value.trim()) return;
    const result = grade(spelling.value, selected.point.check);
    const output = byId('arrow-result');
    output.textContent = result.correct ? '拼写正确。' : result.message + '。可再写一次，或看答案核对。';
    output.className = result.correct ? 'arrow-correct' : 'arrow-retry';
    spelling.setAttribute('aria-invalid', String(!result.correct));
  });
})();
