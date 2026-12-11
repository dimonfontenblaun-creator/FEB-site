import * as THREE from './vendor/three.module.min.js';

export function buildDepartmentModel(kind) {
  const model = new THREE.Group();
  const ivory = new THREE.MeshStandardMaterial({ color: 0xe6dcc7, roughness: .72 });
  const paper = new THREE.MeshStandardMaterial({ color: 0xf6efde, roughness: .92 });
  const red = new THREE.MeshStandardMaterial({ color: 0x5b1e2d, roughness: .44 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xb69a5e, metalness: .66, roughness: .3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x766345, roughness: .75 });
  function mesh(geometry, material, x = 0, y = 0, z = 0) {
    const object = new THREE.Mesh(geometry, material);
    object.position.set(x, y, z);object.castShadow = object.receiveShadow = true;
    model.add(object);return object;
  }
  function block(w, h, d, x, y, z, material = ivory, bevel = .035) {
    const b = Math.min(bevel, w / 4, h / 4, d / 4);
    const shape = new THREE.Shape();
    shape.moveTo(-w / 2 + b, -h / 2 + b);shape.lineTo(w / 2 - b, -h / 2 + b);
    shape.lineTo(w / 2 - b, h / 2 - b);shape.lineTo(-w / 2 + b, h / 2 - b);shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, steps: 1 });
    geometry.translate(0, 0, -d / 2 + b);
    return mesh(geometry, material, x, y, z);
  }
  function cylinder(r, h, x, y, z, material = gold) {
    return mesh(new THREE.CylinderGeometry(r, r, h, 64), material, x, y, z);
  }
  function ring(radius, tube, x, y, z, material = gold, horizontal = true) {
    const object = mesh(new THREE.TorusGeometry(radius, tube, 8, 64), material, x, y, z);
    if (horizontal) object.rotation.x = Math.PI / 2;return object;
  }
  function beam(from, to, radius = .025, material = gold) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const object = mesh(new THREE.CylinderGeometry(radius, radius, a.distanceTo(b), 12), material);
    object.position.copy(a).add(b).multiplyScalar(.5);
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize());return object;
  }
  function curve(points, radius = .035, material = gold) {
    return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), 48, radius, 10, false), material);
  }
  if (kind === 'finance') {
    block(5.1, .14, 3.35, 0, .13, 0, red);
    block(4.86, .48, 3.12, .035, .44, 0, paper);
    block(5.1, .14, 3.35, 0, .75, 0, red);
    block(.16, .6, 3.35, -2.46, .44, 0, red);
    for (let i = 0; i < 13; i++) {
      block(4.8, .009, .012, .04, .23 + i * .034, 1.565, ivory, .001);
      block(.012, .009, 3.05, 2.469, .23 + i * .034, 0, ivory, .001);
    }
    for (const z of [-1.46, 1.46]) block(4.63, .009, .018, 0, .828, z, gold, .002);
    for (const x of [-2.31, 2.31]) block(.018, .009, 2.92, x, .828, 0, gold, .002);
    for (const z of [-1.05, -.5, .5, 1.05]) block(.022, .56, .055, -2.55, .44, z, gold, .004);
    block(.22, .025, 1.12, .3, .837, 1.22, gold, .004);
    [-1.45, 0, 1.45].forEach((x, index) => {
      const count = 5 + index * 5;
      const profile = [[0, -.065], [.47, -.065], [.51, -.045], [.51, .045], [.47, .065], [0, .065]];
      const geometry = new THREE.LatheGeometry(profile.map(p => new THREE.Vector2(...p)), 64);
      for (let i = 0; i < count; i++) {
        const y = .91 + i * .145;
        mesh(geometry, gold, x + Math.sin(i * 2) * .022, y, -.12);
        ring(.485, .008, x, y + .048, -.12, dark);
      }
      const top = .977 + (count - 1) * .145;
      ring(.38, .008, x, top, -.12);ring(.32, .006, x, top + .002, -.12);
      block(.16, .012, .3, x, top + .004, -.12, gold, .003);
      for (const z of [-.3, .06]) block(.3, .013, .04, x, top + .004, z, gold, .004);
      for (let j = 0; j < 5; j++) block(.017, .015, .24, x - .064 + j * .032, top + .006, -.12, dark, .002);
    });
    cylinder(.52, .13, 1.48, .91, 1.02);ring(.38, .009, 1.48, .978, 1.02);
  } else if (kind === 'economics') {
    cylinder(1.13, .16, 0, .1, 0, ivory);cylinder(.98, .13, 0, .245, 0, paper);
    cylinder(.79, .13, 0, .375, 0, red);ring(.76, .025, 0, .444, 0);
    cylinder(.37, .16, 0, .5, 0, gold);cylinder(.27, 3.48, 0, 2.3, 0, ivory);
    for (let i = 0; i < 16; i++) {
      const a = i * Math.PI / 8;
      beam([Math.cos(a) * .263, .65, Math.sin(a) * .263], [Math.cos(a) * .263, 3.94, Math.sin(a) * .263], .021, paper);
    }
    for (const y of [.65, 3.97, 4.12]) cylinder(y === 4.12 ? .4 : .33, .09, 0, y, 0);
    curve([[-2.15, 4.4, 0], [-1.25, 4.55, 0], [0, 4.34, 0], [1.25, 4.55, 0], [2.15, 4.4, 0]], .07);
    curve([[-2.15, 4.4, 0], [-1.15, 4.26, 0], [0, 4.34, 0], [1.15, 4.26, 0], [2.15, 4.4, 0]], .022);
    ring(.23, .035, 0, 4.34, .03, gold, false);
    mesh(new THREE.SphereGeometry(.115, 32, 24), red, 0, 4.34, .11);
    const cables = [];
    for (const x of [-2.15, 2.15]) {
      cylinder(.95, .08, x, 1.65, 0);ring(.92, .04, x, 1.69, 0);
      cylinder(.82, .012, x, 1.696, 0, ivory);
      ring(.07, .018, x, 4.33, 0, gold, false);
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 12 + i * Math.PI * 2 / 3;
        const from = [x, 4.28, 0], to = [x + Math.cos(a) * .9, 1.73, Math.sin(a) * .9];
        beam(from, to, .016);cables.push({ from, to, radius: .016 });
        mesh(new THREE.SphereGeometry(.035, 12, 8), gold, ...to);
      }
    }
    mesh(new THREE.SphereGeometry(.46, 64, 40), red, -2.15, 2.164, 0);
    block(.7, .7, .7, 2.15, 2.054, 0, ivory, .03);
    block(.46, .46, .46, 2.15, 2.638, 0, red, .025);
    model.userData.clearance = { cables, sphere: { center: [-2.15, 2.164, 0], radius: .46 }, boxes: [{ center: [2.15, 2.054, 0], half: .35 }, { center: [2.15, 2.638, 0], half: .23 }] };
  } else {
    block(6.1, .2, 3.25, 0, .14, 0, ivory);
    block(5.82, .065, 2.97, 0, .273, 0, paper);
    for (let i = -5; i <= 5; i++) block(.009, .008, 2.7, i * .5, .311, 0, ivory, .001);
    for (let i = -2; i <= 2; i++) block(5.5, .008, .009, 0, .311, i * .5, ivory, .001);
    [-1.9, 0, 1.9].forEach((x, index) => {
      const levels = index + 1;
      for (let level = 0; level <= levels; level++) {
        const y = .39 + level * 1.04;
        block(1.65, .12, 1.9, x, y, 0, paper);
        block(1.48, .035, 1.73, x, y + .08, 0, index === 1 ? red : ivory);
        if (level < levels) {
          for (const dx of [-.66, .66]) for (const z of [-.77, .77]) block(.105, .93, .105, x + dx, y + .53, z, ivory, .012);
          block(.59, .93, .13, x - .3, y + .53, -.71, red);
          beam([x + .05, y + .09, -.75], [x + .64, y + .96, -.75], .018);
          for (let j = 0; j < 5; j++) block(.015, .78, .025, x - .52 + j * .09, y + .53, -.63, gold, .003);
        }
      }
      if (index < 2) {
        const y = .39 + levels * 1.04;
        block(.47, .08, .68, x + .95, y, 0, gold, .014);
        for (const z of [-.31, .31]) {
          beam([x + .72, y + .35, z], [x + 1.18, y + .35, z], .016);
          for (const dx of [.76, 1.14]) beam([x + dx, y, z], [x + dx, y + .35, z], .012);
        }
      }
    });
    block(.65, .65, .65, 1.9, 3.94, 0, red, .055);
    for (let i = 0; i < 4; i++) block(.68, .07, .14, -1.9, .34 + i * .08, 1.37 - i * .14, ivory, .01);
  }
  return model;
}

export function createDepartmentScene(host) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const scene = new THREE.Scene(), model = buildDepartmentModel(host.dataset.departmentScene);scene.add(model);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.65));renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;renderer.shadowMap.type = THREE.PCFSoftShadowMap;host.append(renderer.domElement);
  const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, .1, 50);
  const focus = host.dataset.departmentScene === 'finance' ? 1.3 : 2;
  camera.position.set(6, focus + 3.5, 10);camera.lookAt(0, focus, 0);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .1 }));
  shadow.rotation.x = -Math.PI / 2;shadow.receiveShadow = true;scene.add(shadow);
  scene.add(new THREE.HemisphereLight(0xfffaf0, 0xb5a58b, 2.5));
  const sun = new THREE.DirectionalLight(0xfff5df, 3.3);sun.position.set(-3, 14, 3);sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, near: .5, far: 30 });
  sun.shadow.normalBias = .02;sun.shadow.bias = -.0001;scene.add(sun);
  const fill = new THREE.DirectionalLight(0xf6f5ff, 1.5);fill.position.set(5, 4, -4);scene.add(fill);
  let visible = true, alive = true, frame = 0, current = -.22, target = -.22, last = 0;
  function render(time) {
    frame = 0;if (!alive || !visible || document.hidden) return;
    const elapsed = Math.min(50, last ? time - last : 16);last = time;
    current += (target - current) * (1 - Math.exp(-elapsed / 140));model.rotation.y = reduced.matches ? -.22 : current;
    renderer.render(scene, camera);host.classList.add('department-scene-ready');
    if (Math.abs(target - current) > .001 && !reduced.matches) frame = requestAnimationFrame(render);
  }
  function schedule() { if (!frame && alive && visible) frame = requestAnimationFrame(render); }
  function resize() {
    const width = host.clientWidth, height = host.clientHeight;if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.left = -4;camera.right = 4;camera.top = 4 * height / width;camera.bottom = -camera.top;
    camera.updateProjectionMatrix();schedule();
  }
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting;last = 0;schedule(); }).observe(host);
  host.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const rect = host.getBoundingClientRect();target = -.22 + ((event.clientX - rect.left) / rect.width - .5) * .34;schedule();
  });
  host.addEventListener('pointerleave', () => { target = -.22;schedule(); });
  window.addEventListener('scroll', () => { if (!reduced.matches && visible) { target = -.22 + Math.min(.25, scrollY / 2200);schedule(); } }, { passive: true });
  document.addEventListener('visibilitychange', () => { last = 0;schedule(); });reduced.addEventListener('change', schedule);
  renderer.domElement.addEventListener('webglcontextlost', event => {
    event.preventDefault();alive = false;cancelAnimationFrame(frame);renderer.domElement.style.display = 'none';host.classList.remove('department-scene-ready');
  });
  resize();
}
