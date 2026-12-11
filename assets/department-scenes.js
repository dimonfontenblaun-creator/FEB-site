import * as THREE from './vendor/three.module.min.js';

export function createDepartmentScene(host) {
  const kind = host.dataset.departmentScene;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new THREE.Scene();
  const model = new THREE.Group();
  scene.add(model);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.append(renderer.domElement);
  const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, .1, 50);
  camera.position.set(7, 6, 9);
  camera.lookAt(0, 1.7, 0);
  const ivory = new THREE.MeshStandardMaterial({ color: 0xe9dfca, roughness: .8 });
  const light = new THREE.MeshStandardMaterial({ color: 0xf3ead9, roughness: .85 });
  const red = new THREE.MeshStandardMaterial({ color: 0x5b1e2d, roughness: .68 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xb7a06c, metalness: .45, roughness: .4 });
  function mesh(geometry, material, x, y, z) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);
    object.castShadow = object.receiveShadow = true;
    model.add(object);
    return object;
  }
  function box(w, h, d, x, y, z, material = ivory) {
    return mesh(new THREE.BoxGeometry(w, h, d), material, x, y, z);
  }
  function cylinder(r, h, x, y, z, material = gold) {
    return mesh(new THREE.CylinderGeometry(r, r, h, 48), material, x, y, z);
  }
  function beam(from, to, radius = .025, material = gold) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const object = mesh(new THREE.CylinderGeometry(radius, radius, a.distanceTo(b), 16), material, 0, 0, 0);
    object.position.copy(a).add(b).multiplyScalar(.5);
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());
    return object;
  }
  if (kind === 'finance') {
    box(4.9, .18, 3.2, 0, .15, 0, red);
    box(4.6, .48, 2.95, .04, .48, 0, light);
    box(4.9, .15, 3.2, 0, .8, 0, red);
    box(.16, .6, 3.2, -2.37, .48, 0, red);
    for (let i = 0; i < 6; i++) box(4.55, .012, .015, .04, .3 + i * .065, 1.482, ivory);
    [-1.4, 0, 1.4].forEach((x, index) => {
      for (let i = 0; i < 4 + index * 4; i++) {
        cylinder(.55, .16, x, .98 + i * .185, -.1, i % 4 === 3 ? red : gold);
      }
      cylinder(.42, .015, x, 1.068 + (3 + index * 4) * .185, -.1, light);
    });
  } else if (kind === 'economics') {
    cylinder(1.45, .2, 0, .12, 0, ivory);
    cylinder(1.2, .15, 0, .3, 0, light);
    cylinder(.24, 3.15, 0, 1.95, 0, ivory);
    cylinder(.4, .13, 0, 3.6, 0, gold);
    beam([-2.2, 3.78, 0], [2.2, 3.78, 0], .07);
    mesh(new THREE.SphereGeometry(.18, 24, 16), red, 0, 3.85, 0);
    for (const x of [-2, 2]) {
      cylinder(.85, .09, x, 1.65, 0, gold);
      for (const z of [-.65, .65]) beam([x, 3.76, 0], [x, 1.72, z], .018);
    }
    mesh(new THREE.SphereGeometry(.52, 48, 24), red, -2, 2.22, 0);
    box(.58, .58, .58, 1.75, 1.99, .1, light);
    box(.58, .58, .58, 2.38, 1.99, .1, ivory);
    box(.58, .58, .58, 2.05, 2.61, .1, red);
  } else {
    box(5.8, .2, 3.2, 0, .12, 0, light);
    [-1.9, 0, 1.9].forEach((x, index) => {
      const height = 1 + index;
      box(1.3, height, 1.6, x, .25 + height / 2, 0, index === 1 ? red : ivory);
      box(1.5, .15, 1.8, x, .36 + height, 0, light);
      for (let j = 0; j < index + 1; j++) box(.76, .07, .04, x, .7 + j * .7, .825, gold);
    });
    beam([-1.9, 1.55, -.5], [0, 2.55, -.5], .07);
    beam([0, 2.55, -.5], [1.9, 3.55, -.5], .07);
    mesh(new THREE.SphereGeometry(.32, 32, 20), red, 1.9, 3.84, 0);
  }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .14 }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.receiveShadow = true;
  scene.add(shadow);
  scene.add(new THREE.AmbientLight(0xfff8ec, 1.4));
  const sun = new THREE.DirectionalLight(0xfff4dc, 3.4);
  sun.position.set(-5, 9, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, near: .5, far: 30 });
  sun.shadow.normalBias = .025;
  sun.shadow.bias = -.0001;
  scene.add(sun);
  let visible = true, alive = true, frame = 0, current = -.22, target = -.22, last = 0;
  function render(time) {
    frame = 0;
    if (!alive || !visible || document.hidden) return;
    const elapsed = Math.min(50, last ? time - last : 16);
    last = time;
    current += (target - current) * (1 - Math.exp(-elapsed / 140));
    model.rotation.y = reduced.matches ? -.22 : current;
    renderer.render(scene, camera);
    host.classList.add('department-scene-ready');
    if (Math.abs(target - current) > .001 && !reduced.matches) frame = requestAnimationFrame(render);
  }
  function schedule() { if (!frame && alive && visible) frame = requestAnimationFrame(render); }
  function resize() {
    const width = host.clientWidth, height = host.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const span = Math.max(6.2, 6.9 * height / width);
    camera.left = -span * width / height / 2;camera.right = -camera.left;
    camera.top = span / 2;camera.bottom = -span / 2;
    camera.updateProjectionMatrix();schedule();
  }
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting;last = 0;schedule(); }).observe(host);
  host.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const rect = host.getBoundingClientRect();
    target = -.22 + ((event.clientX - rect.left) / rect.width - .5) * .34;schedule();
  });
  host.addEventListener('pointerleave', () => { target = -.22;schedule(); });
  window.addEventListener('scroll', () => {
    if (!reduced.matches && visible) { target = -.22 + Math.min(.38, scrollY / 1800);schedule(); }
  }, { passive: true });
  document.addEventListener('visibilitychange', () => { last = 0;schedule(); });
  reduced.addEventListener('change', schedule);
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();alive = false;cancelAnimationFrame(frame);
    renderer.domElement.style.display = 'none';
    host.classList.remove('department-scene-ready');
  });
  resize();
}
