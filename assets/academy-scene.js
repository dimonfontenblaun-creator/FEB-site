import * as THREE from './vendor/three.module.min.js';

export function createAcademy(host) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const smallScreen = matchMedia('(max-width: 700px)');
  const button = document.querySelector('.motion-control');
  const chapters = [...document.querySelectorAll('[data-scene]')];
  const motto = document.querySelector('.scene-motto');
  const mottos = { finance: 'Think like an investor.', economics: 'Understand like an economist.', business: 'Build like an entrepreneur.' };
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-6, 6, 5, -5, .1, 80);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement);
  host.closest('.academy').classList.add('has-scene');

  const architecture = new THREE.Group();
  scene.add(architecture);
  const textureCanvas = document.createElement('canvas');
  textureCanvas.width = textureCanvas.height = 256;
  const context = textureCanvas.getContext('2d');
  const pixels = context.createImageData(256, 256);
  let seed = 126;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const shade = 231 + (seed % 24);
    pixels.data[i] = shade;
    pixels.data[i + 1] = shade;
    pixels.data[i + 2] = shade;
    pixels.data[i + 3] = 255;
  }
  context.putImageData(pixels, 0, 0);
  const grain = new THREE.CanvasTexture(textureCanvas);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  grain.repeat.set(3, 5);
  grain.colorSpace = THREE.SRGBColorSpace;
  const stone = new THREE.MeshStandardMaterial({ color: 0xe9dfca, roughness: .88, map: grain, bumpMap: grain, bumpScale: .018 });
  const paleStone = new THREE.MeshStandardMaterial({ color: 0xf3ead9, roughness: .9, map: grain });
  const lowerStone = new THREE.MeshStandardMaterial({ color: 0xcbbfa7, roughness: .9, map: grain });
  const burgundy = new THREE.MeshStandardMaterial({ color: 0x5b1e2d, roughness: .75 });

  function mesh(geometry, material, x, y, z, parent = architecture) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  function box(width, height, depth, x, y, z, material = stone, parent = architecture) {
    return mesh(new THREE.BoxGeometry(width, height, depth), material, x, y, z, parent);
  }
  function ring(radius, height, y, x, z, material = paleStone, parent = architecture) {
    return mesh(new THREE.CylinderGeometry(radius, radius, height, 64), material, x, y, z, parent);
  }
  function profile(points, x, y, z, parent) {
    return mesh(new THREE.LatheGeometry(points.map(([r, h]) => new THREE.Vector2(r, h)), 64), paleStone, x, y, z, parent);
  }
  function flutedColumn(height) {
    const segments = 144;
    const levels = 18;
    const positions = [];
    const uvs = [];
    const indices = [];
    for (let row = 0; row <= levels; row++) {
      const ratio = row / levels;
      const radius = .33 - .045 * ratio + Math.sin(ratio * Math.PI) * .014;
      for (let col = 0; col <= segments; col++) {
        const angle = col / segments * Math.PI * 2;
        const flute = .014 * Math.cos(angle * 20);
        positions.push(Math.cos(angle) * (radius + flute), ratio * height, Math.sin(angle) * (radius + flute));
        uvs.push(col / segments, ratio);
        if (row < levels && col < segments) {
          const a = row * (segments + 1) + col;
          const b = a + segments + 1;
          indices.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  }
  const shaftGeometry = flutedColumn(3.55);
  function column(x, z) {
    const group = new THREE.Group();
    architecture.add(group);
    box(.94, .16, .94, x, .66, z, paleStone, group);
    box(.83, .1, .83, x, .79, z, stone, group);
    profile([[.39, 0], [.43, .035], [.45, .08], [.43, .13], [.36, .18], [.35, .23]], x, .84, z, group);
    ring(.345, .07, 1.08, x, z, paleStone, group);
    mesh(shaftGeometry, stone, x, 1.115, z, group);
    ring(.32, .07, 4.69, x, z, paleStone, group);
    profile([[.32, 0], [.34, .06], [.38, .11], [.46, .2], [.47, .24]], x, 4.725, z, group);
    box(1.02, .13, 1.02, x, 5.025, z, paleStone, group);
    return group;
  }
  box(6.7, .2, 4.4, 0, .1, 0, lowerStone);
  box(6.36, .18, 4.06, 0, .29, 0, stone);
  box(6.02, .2, 3.72, 0, .48, 0, paleStone);
  for (const z of [-1.12, 1.12]) {
    for (const x of [-2.05, 0, 2.05]) column(x, z);
    box(5.5, .25, 1.04, 0, 5.22, z, stone);
    box(5.64, .1, 1.16, 0, 5.395, z, paleStone);
    box(5.47, .34, 1.03, 0, 5.615, z, stone);
    for (let x = -2.35; x <= 2.35; x += .3) box(.12, .14, .12, x, 5.875, z + .55, paleStone);
    box(5.82, .13, 1.28, 0, 5.99, z, paleStone);
    box(5.96, .07, 1.4, 0, 6.09, z, stone);
  }
  for (const x of [-2.05, 2.05]) {
    box(.94, .25, 2.2, x, 5.22, 0, stone);
    box(1.06, .1, 2.2, x, 5.395, 0, paleStone);
    box(.94, .34, 2.2, x, 5.615, 0, stone);
    box(1.23, .13, 2.2, x, 5.99, 0, paleStone);
  }

  // Open-bottom arches belong to the outline, not holes touching its edge.
  const wall = new THREE.Shape();
  wall.moveTo(-2.66, .59);
  for (const x of [-1.03, 1.03]) {
    wall.lineTo(x - .66, .59);
    wall.lineTo(x - .66, 3.5);
    wall.absarc(x, 3.5, .66, Math.PI, 0, true);
    wall.lineTo(x + .66, .59);
  }
  wall.lineTo(2.66, .59);
  wall.lineTo(2.66, 5.1);
  wall.lineTo(-2.66, 5.1);
  wall.closePath();
  // Leave clearance behind the column bases/capitals and above the platform.
  const backdrop = mesh(new THREE.ExtrudeGeometry(wall, { depth: .16, bevelEnabled: false, curveSegments: 32 }), burgundy, 0, 0, -1.85);
  backdrop.name = 'academy-backdrop';

  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: .13 }));
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -.012;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);
  const contactCanvas = document.createElement('canvas');
  contactCanvas.width = contactCanvas.height = 128;
  const contactContext = contactCanvas.getContext('2d');
  const gradient = contactContext.createRadialGradient(64, 64, 5, 64, 64, 62);
  gradient.addColorStop(0, 'rgba(77,59,32,.24)');gradient.addColorStop(.5, 'rgba(77,59,32,.12)');gradient.addColorStop(1, 'rgba(77,59,32,0)');
  contactContext.fillStyle = gradient;contactContext.fillRect(0, 0, 128, 128);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(10.3, 7.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(contactCanvas), transparent: true, depthWrite: false }));
  contact.rotation.x = -Math.PI / 2;contact.position.y = -.008;scene.add(contact);
  scene.add(new THREE.AmbientLight(0xfff8ec, .85));
  scene.add(new THREE.HemisphereLight(0xfff9e9, 0xb9a894, 1.2));
  const sun = new THREE.DirectionalLight(0xfff4dc, 3.8);
  sun.position.set(-5, 10, 7);sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -8;sun.shadow.camera.right = 8;sun.shadow.camera.top = 10;sun.shadow.camera.bottom = -8;
  sun.shadow.camera.near = .5;sun.shadow.camera.far = 35;sun.shadow.normalBias = .025;sun.shadow.bias = -.0001;sun.shadow.radius = 3;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xffffff, .55);fill.position.set(6, 3, -5);scene.add(fill);

  let paused = reducedMotion.matches;
  let viewportWidth = 0;
  let viewportHeight = 0;
  let frame = 0;
  let tick = 0;
  let pointerX = 0;
  let pointerY = 0;
  let current = { left: 35, rotation: -.2, cameraX: 9, cameraY: 7.2, zoom: 1, targetY: 2.6, opacity: 1 };
  let target = { ...current };
  let alive = true;
  const poses = {
    hero: { left: 35, rotation: -.2, cameraX: 9, cameraY: 7.2, zoom: .9, targetY: 2.45 },
    finance: { left: -20, rotation: .34, cameraX: 8, cameraY: 5.5, zoom: 1.08, targetY: 2.8 },
    economics: { left: 39, rotation: -.6, cameraX: 7.5, cameraY: 8.5, zoom: 1.02, targetY: 2.8 },
    business: { left: -20, rotation: .7, cameraX: 8.5, cameraY: 6.5, zoom: 1.02, targetY: 2.8 }
  };
  function updateButton() {
    if (!button) return;
    button.hidden = smallScreen.matches;
    button.setAttribute('aria-pressed', String(paused));
    button.querySelector('.motion-label').textContent = paused ? 'Включить движение' : 'Остановить движение';
    button.querySelector('.motion-icon').textContent = paused ? '▷' : 'Ⅱ';
  }
  function resize() {
    viewportWidth = host.clientWidth;
    viewportHeight = host.clientHeight;
    if (!viewportWidth || !viewportHeight) return;
    renderer.setSize(viewportWidth, viewportHeight, false);
    const span = smallScreen.matches ? 8.8 : 9.1;
    const aspect = viewportWidth / viewportHeight;
    camera.left = -span * aspect / 2;camera.right = span * aspect / 2;
    camera.top = span / 2;camera.bottom = -span / 2;
    camera.updateProjectionMatrix();
    updateButton();update();
  }
  function update() {
    if (!alive) return;
    if (smallScreen.matches) {
      target = { ...poses.hero, left: 0, opacity: 1, zoom: .95 };
    } else {
      const center = innerHeight * .5;
      let nearest = chapters[0];
      let distance = Infinity;
      for (const chapter of chapters) {
        const rect = chapter.getBoundingClientRect();
        const nextDistance = Math.abs(rect.top + rect.height / 2 - center);
        if (nextDistance < distance) { distance = nextDistance;nearest = chapter; }
      }
      const rect = nearest.getBoundingClientRect();
      const progress = Math.max(-1, Math.min(1, (center - rect.top - rect.height / 2) / innerHeight));
      const visibility = Math.max(0, Math.min(1, (innerHeight - rect.top) / (innerHeight * .35), rect.bottom / (innerHeight * .35)));
      target = { ...poses[nearest.dataset.scene], opacity: visibility };
      if (motto) {
        motto.querySelector('span').textContent = mottos[nearest.dataset.scene] || '';
        motto.hidden = !mottos[nearest.dataset.scene];
      }
      if (!paused) target.rotation += progress * .12;
    }
    if (paused || smallScreen.matches) current = { ...target };
    tick = 0;
    if (!frame) frame = requestAnimationFrame(render);
  }
  function render() {
    frame = 0;
    if (!alive || document.hidden) return;
    let delta = 0;
    for (const key of Object.keys(current)) {
      delta += Math.abs(current[key] - target[key]);
      current[key] += (target[key] - current[key]) * .09;
    }
    host.style.left = `${current.left}%`;
    host.style.opacity = String(current.opacity);
    if (motto) {
      motto.style.left = `${current.left}%`;
      motto.style.opacity = String(current.opacity);
    }
    architecture.rotation.y = current.rotation + (!paused && !smallScreen.matches ? pointerX * .025 : 0);
    camera.position.set(current.cameraX, current.cameraY + (!paused ? pointerY * .12 : 0), 11);
    camera.lookAt(0, current.targetY, 0);
    camera.zoom = current.zoom;camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    host.classList.add('scene-ready');
    host.dataset.renderMode = 'webgl';
    if (delta > .002 && tick++ < 100) frame = requestAnimationFrame(render);
  }
  button?.addEventListener('click', () => { paused = !paused;updateButton();update(); });
  reducedMotion.addEventListener('change', () => { paused = reducedMotion.matches;updateButton();update(); });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', (event) => {
    if (paused || smallScreen.matches || event.pointerType !== 'mouse') return;
    pointerX = event.clientX / innerWidth - .5;pointerY = event.clientY / innerHeight - .5;
    if (!frame) frame = requestAnimationFrame(render);
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
  renderer.domElement.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();alive = false;cancelAnimationFrame(frame);
    host.classList.remove('scene-ready');host.closest('.academy').classList.remove('has-scene');host.dataset.renderMode = 'illustration';
    host.style.opacity = '1';if (button) button.hidden = true;
    if (motto) motto.hidden = true;
  });
  resize();
}
