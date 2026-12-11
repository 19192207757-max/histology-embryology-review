import * as THREE from './vendor/three.module.min.js';

const holdSeconds = 0.38;
const lineEnd = 1.001;
const workingPoint = new THREE.Vector3();
const trackColors = {artery: 0xf84c58, vein: 0x348dff, nerve: 0xffba2f, organ: 0x2aa988};

function pointAt(line, progress) {
  const index = THREE.MathUtils.clamp(progress, 0, 1) * (line.length - 1);
  const before = line[Math.floor(index)];
  const after = line[Math.ceil(index)];
  const fraction = index % 1;
  return new THREE.Vector3(...before.map((value, i) => THREE.MathUtils.lerp(value, after[i], fraction) / 10000));
}

function makeHighlight(base, field, color) {
  if (!base.geometry.hasAttribute('walkDistance')) {
    const words = Uint8Array.from(atob(field), character => character.charCodeAt(0));
    const values = Float32Array.from(new Uint16Array(words.buffer), value => value / 65535);
    if (values.length !== base.geometry.attributes.position.count) throw new Error('Route distance field does not match mesh.');
    base.geometry.setAttribute('walkDistance', new THREE.BufferAttribute(values, 1));
  }
  const uniforms = {walkFrom: {value: 0}, walkTo: {value: 0}, walkFront: {value: 0}};
  const material = new THREE.MeshBasicMaterial({
    color, side: THREE.DoubleSide, depthWrite: false, transparent: true,
    polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -2,
  });
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'attribute float walkDistance; varying float vWalkDistance;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvWalkDistance = walkDistance;',
    );
    shader.fragmentShader = `varying float vWalkDistance;
uniform float walkFrom;
uniform float walkTo;
uniform float walkFront;
${shader.fragmentShader}`.replace('#include <color_fragment>', `#include <color_fragment>
if (vWalkDistance < walkFrom || vWalkDistance > walkTo) discard;
float tip = walkFront * (1.0 - smoothstep(0.0, 0.025, walkTo - vWalkDistance));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.94, 0.77), tip * 0.85);`);
  };
  material.customProgramCacheKey = () => 'anatomy-flow-highlight';
  const highlight = new THREE.Mesh(base.geometry, material);
  highlight.frustumCulled = false;
  highlight.renderOrder = 6;
  highlight.visible = false;
  return {highlight, uniforms};
}

export function createRouteFlow(panel, scene, viewport, camera, actions) {
  const root = panel.querySelector('[data-flow]');
  const controls = root.querySelector('[data-flow-controls]');
  const button = root.querySelector('[data-flow-play]');
  const reset = root.querySelector('[data-flow-reset]');
  const range = root.querySelector('[data-flow-range]');
  const status = root.querySelector('[data-flow-status]');
  const notes = root.querySelector('[data-flow-notice]');
  const steps = root.querySelector('[data-flow-steps]');
  const markers = panel.querySelector('[data-flow-markers]');
  const callout = document.createElement('span');
  callout.className = 'flow-callout';
  const group = new THREE.Group();
  const ball = new THREE.SphereGeometry(1, 14, 10);
  scene.add(group);
  let phases = [];
  let overlays = [];
  let modelParts = new Map();
  let fields;
  let enabled = false;
  let quiz = false;
  let playing = false;
  let elapsed = 0;
  let duration = 0;
  let frame = 0;
  let stamp;
  let currentIndex = -1;

  function phaseLabel(index) {
    return quiz ? `关键位置 ${index + 1}` : phases[index].label;
  }

  function setButtons() {
    button.textContent = playing ? '暂停' : (elapsed >= duration && duration > 0 ? '重新播放' : elapsed > 0 ? '继续播放' : '播放走行');
    reset.disabled = !enabled;
    for (const [index, phase] of phases.entries()) {
      const label = phaseLabel(index);
      phase.step.setAttribute('aria-label', `${index + 1} · ${label}`);
      phase.step.title = label;
    }
  }

  function pause() {
    playing = false;
    stamp = undefined;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    setButtons();
  }

  function removeHighlights(restore) {
    pause();
    for (const node of group.children) node.material.dispose();
    group.clear();
    overlays = [];
    elapsed = 0;
    currentIndex = -1;
    const hadFlow = enabled;
    enabled = false;
    range.value = '0';
    range.removeAttribute('aria-valuetext');
    callout.hidden = true;
    for (const phase of phases) {
      phase.pin.hidden = true;
      phase.step.removeAttribute('aria-current');
      phase.step.dataset.passed = 'false';
    }
    if (restore && hadFlow) actions.end();
    if (phases.length) status.textContent = '';
    setButtons();
    actions.render();
  }

  function clear() {
    removeHighlights(false);
    phases = [];
    fields = undefined;
    modelParts = new Map();
    steps.replaceChildren();
    markers.replaceChildren(callout);
    notes.textContent = '';
    notes.hidden = true;
    controls.hidden = true;
    root.hidden = true;
  }

  function use(payload, title, parts, hideLabels) {
    clear();
    quiz = hideLabels;
    const modelFlow = payload.flows[title];
    root.hidden = false;
    if (!modelFlow?.length) {
      unavailable('当前三维网格缺少这条路线的关键结构。请切换到二维图解查看完整走行。');
      return;
    }
    fields = payload.fields;
    modelParts = parts;
    duration = 0;
    phases = modelFlow.map(({label, runs, anchor}, index) => {
      const step = document.createElement('button');
      step.type = 'button';
      step.textContent = String(index + 1);
      const wrapper = document.createElement('li');
      wrapper.append(step);
      steps.append(wrapper);
      const pin = document.createElement('span');
      pin.className = 'flow-pin';
      pin.textContent = String(index + 1);
      pin.hidden = true;
      markers.insertBefore(pin, callout);
      const start = duration;
      const longest = Math.max(...runs.map(([key, from, to]) => {
        const line = fields[key][0].line;
        return pointAt(line, from).distanceTo(pointAt(line, to));
      }));
      const span = THREE.MathUtils.clamp(1.14 + 4.6 * Math.sqrt(longest), 1.35, 3.4);
      duration += span + holdSeconds;
      const phase = {label, runs, pin, step, start, finish: start + span, end: duration, point: pointAt(fields[anchor[0]][0].line, anchor[1])};
      step.addEventListener('click', () => {
        pause();
        startFlow();
        paint(index === phases.length - 1 ? duration : phase.finish);
        setButtons();
      });
      return phase;
    });
    controls.hidden = false;
    setButtons();
  }

  function unavailable(message) {
    root.hidden = false;
    notes.hidden = false;
    notes.textContent = message;
  }

  function startFlow() {
    if (enabled || !phases.length) return;
    enabled = true;
    const selectedParts = new Set();
    const bounds = new THREE.Box3();
    for (const phase of phases) {
      for (const [key, from, to] of phase.runs) {
        const part = modelParts.get(key);
        const data = fields[key];
        const color = trackColors[part.layer] ?? 0x306a92;
        selectedParts.add(key);
        const sections = part.group.children.map((mesh, index) => {
          const line = data[index].line;
          for (let step = 0; step <= 16; step++) bounds.expandByPoint(pointAt(line, THREE.MathUtils.lerp(from, to, step / 16)));
          const section = makeHighlight(mesh, data[index].field, color);
          section.uniforms.walkFrom.value = from;
          group.add(section.highlight);
          return section;
        });
        const orb = new THREE.Mesh(ball, new THREE.MeshBasicMaterial({color, depthTest: false}));
        orb.scale.setScalar(THREE.MathUtils.clamp(bounds.getSize(workingPoint).length() * .013, .0015, .005));
        orb.renderOrder = 8;
        orb.visible = false;
        group.add(orb);
        overlays.push({sections, orb, line: data[0].line, from, to, phase, part});
      }
    }
    actions.start(selectedParts, bounds);
  }

  function paint(time) {
    elapsed = THREE.MathUtils.clamp(time, 0, duration);
    range.value = String(Math.round(elapsed / duration * 1000));
    const index = phases.findIndex(phase => elapsed < phase.end);
    const phaseIndex = index < 0 ? phases.length - 1 : index;
    if (phaseIndex !== currentIndex) {
      currentIndex = phaseIndex;
      status.textContent = phaseLabel(currentIndex);
      range.setAttribute('aria-valuetext', phaseLabel(currentIndex));
      for (const [i, phase] of phases.entries()) {
        phase.step.dataset.passed = String(i < currentIndex);
        if (i === currentIndex) phase.step.setAttribute('aria-current', 'step');
        else phase.step.removeAttribute('aria-current');
        phase.pin.dataset.active = String(i === currentIndex);
      }
    }
    for (const {sections, orb, from, to, phase, line, part} of overlays) {
      const amount = THREE.MathUtils.clamp((elapsed - phase.start) / (phase.finish - phase.start), 0, 1);
      const position = THREE.MathUtils.lerp(from, to, amount);
      const moving = amount > 0 && amount < 1;
      for (const {highlight, uniforms} of sections) {
        highlight.visible = amount > 0 && part.group.visible;
        uniforms.walkTo.value = position === 1 ? lineEnd : position;
        uniforms.walkFront.value = moving ? 1 : 0;
      }
      orb.visible = moving && part.group.visible;
      if (moving) orb.position.copy(pointAt(line, position));
    }
    actions.render();
  }

  function tick(now) {
    if (!playing || panel.hidden) { pause(); return; }
    paint(elapsed + (stamp === undefined ? 0 : (now - stamp) / 1000));
    stamp = now;
    if (elapsed >= duration) pause();
    else frame = requestAnimationFrame(tick);
  }

  function project() {
    if (!enabled || currentIndex < 0) return;
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    let labelPoint;
    const latestReached = phases.findLastIndex(phase => elapsed >= phase.finish);
    for (const [index, phase] of phases.entries()) {
      const coords = workingPoint.copy(phase.point).project(camera);
      const x = (coords.x + 1) * width / 2;
      const y = (1 - coords.y) * height / 2;
      const inside = coords.z >= -1 && coords.z <= 1 && x > 10 && x < width - 10 && y > 10 && y < height - 44;
      const reached = elapsed >= phase.finish || index < currentIndex;
      phase.pin.hidden = !inside || !reached;
      if (inside && reached) {
        phase.pin.style.left = `${x}px`;
        phase.pin.style.top = `${y}px`;
      }
      if (index === latestReached && inside && reached) labelPoint = [x, y];
    }
    callout.hidden = !labelPoint;
    if (!labelPoint) return;
    callout.textContent = phaseLabel(latestReached);
    const [x, y] = labelPoint;
    const labelWidth = callout.offsetWidth;
    const labelHeight = callout.offsetHeight;
    const fitsRight = x + 15 + labelWidth < width - 8;
    const fitsLeft = x - 15 - labelWidth > 8;
    const offsetX = fitsRight ? x + 15 : fitsLeft ? x - 15 - labelWidth : x - labelWidth / 2;
    const offsetY = fitsRight || fitsLeft ? y - labelHeight / 2 : y > labelHeight + 21 ? y - labelHeight - 15 : y + 15;
    callout.style.left = `${THREE.MathUtils.clamp(offsetX, 8, width - 8 - labelWidth)}px`;
    callout.style.top = `${THREE.MathUtils.clamp(offsetY, 8, height - 54 - labelHeight)}px`;
  }

  function setQuiz(value) {
    quiz = value;
    if (currentIndex >= 0) status.textContent = phaseLabel(currentIndex);
    setButtons();
    actions.render();
  }

  function refresh() {
    if (enabled && currentIndex >= 0) paint(elapsed);
  }

  button.addEventListener('click', () => {
    if (playing) { pause(); return; }
    startFlow();
    if (elapsed >= duration) paint(0);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const next = phases.find(phase => elapsed < phase.finish && elapsed >= phase.start) ?? phases[currentIndex + 1] ?? phases[0];
      paint(next.finish);
      button.textContent = elapsed >= phases.at(-1).finish ? '重新逐段查看' : '下一关键位置';
      if (elapsed >= phases.at(-1).finish) elapsed = duration;
      return;
    }
    playing = true;
    setButtons();
    frame = requestAnimationFrame(tick);
  });
  range.addEventListener('input', () => {
    const value = Number(range.value) / 1000 * duration;
    pause();
    startFlow();
    paint(value);
    setButtons();
  });
  reset.addEventListener('click', () => removeHighlights(true));
  return {clear, use, pause, project, setQuiz, refresh, unavailable};
}
