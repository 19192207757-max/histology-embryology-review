import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { createRouteFlow } from './atlas-flow.js?v=1';

const regionKeys = ['upper', 'lower', 'thorax', 'abdomen', 'pelvis'];
const layers = {
  artery: {name: '动脉', color: 0xb73f42},
  vein: {name: '静脉', color: 0x3876ae},
  nerve: {name: '神经', color: 0xb27b19},
  bone: {name: '骨骼', color: 0xc4ad84},
  muscle: {name: '肌肉与韧带', color: 0xa9695b},
  organ: {name: '器官与管道', color: 0x789b96},
};
const views = {
  front: new THREE.Vector3(0, 0, 1),
  back: new THREE.Vector3(0, 0, -1),
  side: new THREE.Vector3(-1, 0, 0),
};

function plainFetch(url) {
  return fetch(new URL(url, import.meta.url)).then(response => {
    if (!response.ok) throw new Error(`Model resource ${response.status}`);
    return response;
  });
}

export function createAtlas(panel) {
  const viewport = panel.querySelector('[data-atlas-canvas]');
  const layerControls = panel.querySelector('[data-atlas-layers]');
  const inventory = panel.querySelector('[data-atlas-parts]');
  const status = panel.querySelector('[data-atlas-status]');
  const details = panel.querySelector('[data-atlas-details]');
  const limitation = panel.querySelector('[data-atlas-limit]');
  const toolbar = panel.querySelector('[data-atlas-toolbar]');
  const selection = panel.querySelector('[data-atlas-selection]');
  const isolate = panel.querySelector('[data-atlas-isolate]');
  const model = new THREE.Group();
  const scene = new THREE.Scene();
  scene.add(model, new THREE.HemisphereLight(0xffffff, 0xd1bda3, 2.2));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.25);
  keyLight.position.set(0.7, 1.6, 2);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0xc7d9f2, 1.35);
  rimLight.position.set(-0.8, 0.5, -1.7);
  scene.add(rimLight);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-label', '交互式三维解剖模型');
  canvas.tabIndex = 0;
  viewport.prepend(canvas);
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.004, 6);
  const controls = new OrbitControls(camera, canvas);
  controls.enablePan = true;
  controls.enableDamping = false;
  controls.minZoom = 0.4;
  controls.maxZoom = 5;
  controls.rotateSpeed = 0.65;
  controls.zoomSpeed = 0.85;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const enabled = new Set(Object.keys(layers));
  const inputs = new Map();
  const packs = new Map();
  const flowPacks = new Map();
  const parts = new Map();
  const buttons = new Map();
  const focusBox = new THREE.Box3();
  let manifest;
  let route;
  let selected;
  let onlySelected = false;
  let hidden = false;
  let currentKey = '';
  let requestId = 0;
  let frame = 0;
  let pointerDown;
  let activeView = 'front';
  let followFlow = false;
  const flow = createRouteFlow(panel, scene, viewport, camera, {
    render,
    start(keys, bounds) {
      selected = undefined;
      onlySelected = false;
      followFlow = true;
      for (const key of keys) {
        const layer = parts.get(key).layer;
        enabled.add(layer);
        inputs.get(layer).checked = true;
      }
      focusBox.copy(bounds).expandByScalar(.018);
      const center = focusBox.getCenter(new THREE.Vector3());
      camera.position.add(center.clone().sub(controls.target));
      controls.target.copy(center);
      camera.zoom = 1;
      controls.update();
      updateFrustum();
      updateMeshes();
    },
    end() {
      followFlow = false;
      setFocusBounds();
      showView(activeView);
      updateMeshes();
    },
  });

  function render() {
    if (frame || panel.hidden) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!panel.hidden) {
        renderer.render(scene, camera);
        flow.project();
      }
    });
  }

  function updateFrustum() {
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    if (!width || !height || focusBox.isEmpty()) return;
    const delta = focusBox.getSize(new THREE.Vector3());
    const aspect = width / height;
    const half = Math.max(delta.y * 0.65, Math.hypot(delta.x, delta.z) * 0.66 / aspect, 0.032);
    camera.left = -half * aspect;
    camera.right = half * aspect;
    camera.top = half;
    camera.bottom = -half;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }

  function showView(direction) {
    if (focusBox.isEmpty()) return;
    activeView = direction;
    const center = focusBox.getCenter(new THREE.Vector3());
    camera.position.copy(center).addScaledVector(views[direction], 2.4);
    controls.target.copy(center);
    camera.zoom = 1;
    controls.update();
    updateFrustum();
  }

  function zoomBy(multiplier) {
    camera.zoom = THREE.MathUtils.clamp(camera.zoom * multiplier, controls.minZoom, controls.maxZoom);
    camera.updateProjectionMatrix();
    render();
  }

  for (const [key, layer] of Object.entries(layers)) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = true;
    input.addEventListener('change', () => {
      if (input.checked) enabled.add(key);
      else enabled.delete(key);
      updateMeshes();
    });
    const swatch = document.createElement('span');
    swatch.className = 'atlas-dot';
    swatch.style.setProperty('--part-color', `#${layer.color.toString(16).padStart(6,'0')}`);
    label.append(input, swatch, layer.name);
    layerControls.append(label);
    inputs.set(key, input);
  }

  function meshFrom(buffer, [offset, values, faces], color) {
    const coordinates = new Int16Array(buffer, offset, values);
    const points = Float32Array.from(coordinates, value => value / 10000);
    const indices = new Uint16Array(buffer, offset + values * 2, faces);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();
    const surface = new THREE.MeshStandardMaterial({color, roughness: 0.62, side: THREE.DoubleSide});
    return new THREE.Mesh(geometry, surface);
  }

  async function load(key) {
    manifest ??= plainFetch('models/atlas.json?v=1').then(response => response.json()).catch(error => {
      manifest = undefined;
      throw error;
    });
    if (!packs.has(key)) {
      const next = plainFetch(`models/${key}.bin.gz?v=1`).then(async response => {
        const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
        return new Response(stream).arrayBuffer();
      }).catch(error => {
        packs.delete(key);
        throw error;
      });
      packs.set(key, next);
    }
    const [atlas, buffer] = await Promise.all([manifest, packs.get(key)]);
    return [atlas[key], buffer];
  }

  function loadFlow(key) {
    if (!flowPacks.has(key)) {
      const next = plainFetch(`models/flow-${key}.json.gz?v=1`).then(response => {
        return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
      }).catch(error => {
        flowPacks.delete(key);
        throw error;
      });
      flowPacks.set(key, next);
    }
    return flowPacks.get(key);
  }

  function updateMeshes() {
    for (const [key, part] of parts) {
      const visible = enabled.has(part.layer) && (!onlySelected || selected === key);
      const opaque = selected === key || (part.focus && !selected && !followFlow);
      const opacity = opaque ? 1 : ['bone','muscle','organ'].includes(part.layer) ? 0.31 : followFlow ? 0.18 : 0.46;
      part.group.visible = visible;
      for (const mesh of part.group.children) {
        mesh.material.opacity = opacity;
        mesh.material.transparent = !opaque;
        mesh.material.depthWrite = opaque;
        mesh.material.emissive.set(selected === key ? layers[part.layer].color : 0x000000);
        mesh.material.emissiveIntensity = selected === key ? 0.24 : 0;
      }
      const button = buttons.get(key);
      button.disabled = !enabled.has(part.layer);
      button.setAttribute('aria-pressed', String(key === selected));
    }
    const part = parts.get(selected);
    selection.textContent = part ? `已选：${part.label}` : '';
    isolate.disabled = !part;
    isolate.setAttribute('aria-pressed', String(onlySelected));
    isolate.textContent = onlySelected ? '显示其他结构' : '仅看所选';
    flow.refresh();
    render();
  }

  function choose(key) {
    selected = selected === key ? undefined : key;
    if (!selected) onlySelected = false;
    updateMeshes();
  }

  function updateLabels() {
    let index = 0;
    for (const [key, part] of parts) {
      index += 1;
      part.label = hidden ? `结构 ${index}` : part.name;
      buttons.get(key).lastChild.textContent = part.label;
    }
    const missing = !hidden && route.missing.length ? ` 本模型未单独显示：${route.missing.join('、')}。` : '';
    limitation.textContent = hidden ? '' : [route.note, missing].filter(Boolean).join('');
    limitation.hidden = !limitation.textContent;
    updateMeshes();
  }

  function replaceParts(meta, buffer) {
    followFlow = false;
    for (const part of parts.values()) {
      for (const mesh of part.group.children) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    }
    model.clear();
    parts.clear();
    buttons.clear();
    focusBox.makeEmpty();
    inventory.replaceChildren();
    selected = undefined;
    onlySelected = false;
    for (const key of new Set([...route.focus, ...route.context])) {
      const entry = meta.parts[key];
      const color = layers[entry.layer].color;
      const group = new THREE.Group();
      const isFocus = route.focus.includes(key);
      for (const ranges of entry.meshes) {
        const mesh = meshFrom(buffer, ranges, color);
        mesh.userData.partKey = key;
        group.add(mesh);
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'atlas-part';
      const dot = document.createElement('span');
      dot.className = 'atlas-dot';
      dot.style.setProperty('--part-color', `#${color.toString(16).padStart(6, '0')}`);
      button.append(dot, document.createTextNode(entry.name));
      button.addEventListener('click', () => choose(key));
      inventory.append(button);
      buttons.set(key, button);
      parts.set(key, {...entry, focus: isFocus, group});
      model.add(group);
    }
    setFocusBounds();
    for (const [layer, input] of inputs) {
      const available = [...parts.values()].some(part => part.layer === layer);
      input.disabled = !available;
      input.parentElement.hidden = !available;
      if (available) enabled.add(layer);
      input.checked = true;
    }
    toolbar.hidden = false;
    layerControls.hidden = false;
    details.hidden = false;
    updateLabels();
    showView(route.view);
  }

  function setFocusBounds() {
    const allBounds = new THREE.Box3();
    focusBox.makeEmpty();
    for (const part of parts.values()) {
      for (const mesh of part.group.children) {
        const bounds = mesh.geometry.boundingBox;
        allBounds.union(bounds);
        if (part.focus) focusBox.union(bounds);
      }
    }
    if (focusBox.isEmpty()) focusBox.copy(allBounds);
  }

  async function show(region, title, quiz) {
    hidden = quiz;
    const key = regionKeys[region];
    const routeKey = `${key}/${title}`;
    if (currentKey === routeKey && route) {
      flow.setQuiz(quiz);
      updateLabels();
      updateFrustum();
      return;
    }

    const id = ++requestId;
    currentKey = '';
    flow.clear();
    status.hidden = false;
    status.textContent = '正在加载三维模型…';
    model.visible = false;
    toolbar.hidden = true;
    layerControls.hidden = true;
    details.hidden = true;
    limitation.hidden = true;
    render();
    const relevantFlow = loadFlow(key).catch(error => {
      console.warn(error);
      return null;
    });
    try {
      const [meta, buffer] = await load(key);
      if (id !== requestId) return;
      route = meta.routes.find(item => item.title === title);
      if (!route) throw new Error('The selected route has no 3D model entry.');
      replaceParts(meta, buffer);
      currentKey = routeKey;
      model.visible = true;
      status.hidden = true;
      render();
      const payload = await relevantFlow;
      if (id === requestId) {
        if (payload) flow.use(payload, title, parts, hidden);
        else flow.unavailable('走行演示暂时无法加载。三维模型仍可旋转查看。');
      }
    } catch (error) {
      if (id !== requestId) return;
      currentKey = '';
      status.textContent = '三维模型暂时无法加载。可切回二维图解，或再次打开三维视图重试。';
      console.warn(error);
    }
  }

  panel.querySelectorAll('[data-atlas-view]').forEach(button => {
    button.addEventListener('click', () => showView(button.dataset.atlasView === 'reset' ? route.view : button.dataset.atlasView));
  });
  panel.querySelectorAll('[data-atlas-zoom]').forEach(button => {
    button.addEventListener('click', () => zoomBy(Number(button.dataset.atlasZoom)));
  });
  isolate.addEventListener('click', () => { onlySelected = !onlySelected; updateMeshes(); });
  controls.addEventListener('change', render);
  new ResizeObserver(updateFrustum).observe(viewport);

  canvas.addEventListener('pointerdown', event => {
    pointerDown = event.isPrimary && event.button === 0 ? [event.clientX, event.clientY] : undefined;
  });
  canvas.addEventListener('pointerup', event => {
    if (!pointerDown || !event.isPrimary || !model.visible) return;
    const distance = Math.hypot(event.clientX - pointerDown[0], event.clientY - pointerDown[1]);
    pointerDown = undefined;
    if (distance > 6) return;
    const bounds = canvas.getBoundingClientRect();
    pointer.set((event.clientX - bounds.left) * 2 / bounds.width - 1, 1 - (event.clientY - bounds.top) * 2 / bounds.height);
    raycaster.setFromCamera(pointer, camera);
    const targets = [...parts.values()].filter(part => part.group.visible).flatMap(part => part.group.children);
    const hits = raycaster.intersectObjects(targets, false);
    const match = hits.find(hit => parts.get(hit.object.userData.partKey).focus) ?? hits[0];
    if (match) choose(match.object.userData.partKey);
  });
  canvas.addEventListener('pointercancel', () => { pointerDown = undefined; });
  canvas.addEventListener('keydown', event => {
    if (event.key === '+' || event.key === '=') zoomBy(1.2);
    else if (event.key === '-') zoomBy(0.83);
    else if (event.key === '0') showView(route?.view ?? activeView);
    else return;
    event.preventDefault();
  });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    status.hidden = false;
    status.textContent = '图形连接中断，可以切换到二维图解。';
  });
  canvas.addEventListener('webglcontextrestored', () => { if (route) status.hidden = true; render(); });

  return {show};
}
