import {
  ACESFilmicToneMapping, BoxGeometry, CanvasTexture, Color, DirectionalLight, Euler, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial,
  PMREMGenerator, PerspectiveCamera, PointLight, Quaternion, Scene, Sprite, SpriteMaterial, Vector3, WebGLRenderer, type MeshStandardMaterialParameters,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const GLOW = '#ff3b63', RUBY = '#d81e4a', FLOOR = '#1a1920', GATE = '#4a4757', TOP = '#ffd3db';
const CUBES = ['#d9d4de', '#5a566a', '#d81e4a', '#f5f3f5'];
const GATES = [8.4, 4.2, 0, -4.2, -8.4];
const N = 64, KEPT = 32, SIZE = 0.37, FOV = 24;

type P3 = [number, number, number];

/** Draws the line in `el` and returns a function that frees everything. `stage` is read every frame. */
export function mountStage(el: HTMLElement, stage: () => number, calm: boolean) {
  const r = new WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  r.toneMapping = ACESFilmicToneMapping;
  r.shadowMap.enabled = true;
  el.append(r.domElement);

  const scene = new Scene();
  const cam = new PerspectiveCamera(FOV, 1, 0.1, 120);
  const pmrem = new PMREMGenerator(r), room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.5;
  room.dispose();
  pmrem.dispose();

  const sun = new DirectionalLight(0xffe2c4, 2.4);
  sun.position.set(5, 11, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 9, bottom: -9 });
  const spot = new PointLight(GLOW, 22, 9);
  scene.add(sun, spot);

  const box = new BoxGeometry(1, 1, 1);
  const mat = (color: string, o: MeshStandardMaterialParameters = {}) => new MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.55, ...o });
  const add = (m: MeshStandardMaterial, at: P3, size: P3) => {
    const o = new Mesh(box, m);
    o.position.set(...at);
    o.scale.set(...size);
    o.castShadow = o.receiveShadow = true;
    scene.add(o);
    return o;
  };

  add(mat(FLOOR, { roughness: 0.8, metalness: 0.1 }), [0, -0.35, 0], [26, 0.5, 3.4]);
  const rail = mat(RUBY, { emissive: RUBY, emissiveIntensity: 0.75 });
  add(rail, [0, 0, 1.75], [26, 0.09, 0.09]);
  add(rail, [0, 0, -1.75], [26, 0.09, 0.09]);
  const rib = mat(GATE, { roughness: 0.7, metalness: 0.1 });
  const ribs = Array.from({ length: 32 }, (_, i) => add(rib, [i * 0.8 - 12.8, -0.08, 0], [0.12, 0.06, 3.3]));
  const post = mat(GATE);
  const tops = GATES.map((x) => {
    add(post, [x, 1.9, -1.75], [0.15, 3.9, 0.15]);
    add(post, [x, 1.9, 1.75], [0.15, 3.9, 0.15]);
    const m = mat(TOP, { emissive: TOP, emissiveIntensity: 0.05 });
    add(m, [x, 3.9, 0], [0.24, 0.2, 3.75]);
    return m;
  });

  const dot = document.createElement('canvas');
  dot.width = dot.height = 128;
  const g = dot.getContext('2d')!, ramp = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  ramp.addColorStop(0, 'rgba(255,255,255,.42)');
  ramp.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = ramp;
  g.fillRect(0, 0, 128, 128);
  const haloMap = new CanvasTexture(dot);
  const halo = new Sprite(new SpriteMaterial({ map: haloMap, color: GLOW, toneMapped: false, depthWrite: false }));
  halo.scale.set(7, 7, 1);
  scene.add(halo);

  const rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.12);
  const cubes = new InstancedMesh(rounded, mat('#ffffff', { roughness: 0.22, metalness: 0.35 }), N);
  cubes.castShadow = true;
  cubes.frustumCulled = false;
  scene.add(cubes);

  // Each cube has a target per stage: cloud, sorted, product, product, bar chart.
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const bars: P3[] = [];
  [3, 4, 6, 8, 11].forEach((h, c) => { for (let y = 0; y < h; y++) bars.push([(2 - c) * 0.62, y * 0.33 + 0.2, 0]); });
  const screen = [0, 0, 0, 0, 1, 1, 1, 0, 2, 2, 2, 2, 2, 2, 2, 2, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 2, 1, 1, 2];
  const C = CUBES.map((c) => new Color(c));
  const parts = Array.from({ length: N }, (_, i) => {
    const kept = i < KEPT, a = rnd() * 6.28, d = 0.5 + rnd() * 1.2, col = i % 4, row = i >> 2;
    const cloud: P3 = [Math.cos(a) * d, 0.5 + rnd() * 2.6, Math.sin(a) * d * 0.8];
    const slab: P3 = [(col - 1.5) * SIZE, row * SIZE + 0.25, 0];
    const sorted: P3 = kept ? [(col - 1.5) * 0.5, 0.25 + (row >> 2) * 0.5, ((row % 4) - 1.5) * 0.5] : [Math.cos(a) * 2.4, -4, 2.8 + rnd()];
    const spin = rnd() * 3;
    return { kept, to: [cloud, sorted, slab, slab, bars[i] ?? slab], spin, x: GATES[0], p: [...cloud] as P3, s: 0.3, ry: spin, color: C[1].clone() };
  });

  const M = new Matrix4(), Q = new Quaternion(), E = new Euler(), V = new Vector3(), S = new Vector3(), look = new Vector3();
  let narrow = false, dist = 20, seen = true, camX = 0, turn = 0, last = 0, mx = 0, my = 0, tx = 0, ty = 0;

  const move = (e: PointerEvent) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; };
  if (!calm && matchMedia('(hover: hover)').matches) addEventListener('pointermove', move, { passive: true });
  const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; });
  io.observe(el);
  const ro = new ResizeObserver(() => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    r.setSize(w, h, false);
    cam.aspect = w / h;
    narrow = w < 700;
    dist = narrow ? 19 : Math.max(20, 21.5 / 2 / Math.tan((FOV / 2) * (Math.PI / 180)) / cam.aspect);
    cam.updateProjectionMatrix();
  });
  ro.observe(el);

  r.setAnimationLoop((time) => {
    if (!seen) return;
    const dt = Math.min(0.05, (time - last) / 1000 || 0.016), st = stage(), e = calm ? 1 : 1 - Math.exp(-dt * 4.2);
    last = time;
    mx += (tx - mx) * 0.04;
    my += (ty - my) * 0.04;
    turn += ((st > 1 ? 0.4 : 0) - turn) * e;
    const cs = Math.cos(turn), sn = Math.sin(turn);

    parts.forEach((o, i) => {
      const to = o.to[st], k = calm ? 1 : e * (0.5 + (i % 8) / 9);
      o.x += (GATES[st] - o.x) * k;
      for (let j = 0; j < 3; j++) o.p[j] += (to[j] - o.p[j]) * k;
      o.s += ((!o.kept && st ? 0 : st ? 0.34 : 0.28) - o.s) * k;
      o.ry += ((st ? turn : o.spin) - o.ry) * k;
      V.set(o.x + o.p[0] * cs + o.p[2] * sn, o.p[1] + (st || calm ? 0 : Math.sin(time / 900 + i) * 0.09), -o.p[0] * sn + o.p[2] * cs);
      cubes.setMatrixAt(i, M.compose(V, Q.setFromEuler(E.set(st ? 0 : o.spin, o.ry, 0)), S.setScalar(Math.max(o.s, 0.001))));
      const goal = st === 0 ? C[i % 5 ? 1 : 2] : st === 3 ? C[[3, 0, 2][screen[i] ?? 0]] : st === 4 ? C[i > 20 ? 2 : 0] : C[0];
      cubes.setColorAt(i, o.color.lerp(goal, k));
    });
    cubes.instanceMatrix.needsUpdate = true;
    if (cubes.instanceColor) cubes.instanceColor.needsUpdate = true;

    tops.forEach((m, i) => { m.emissiveIntensity += ((i === st ? 1.1 : 0.05) - m.emissiveIntensity) * e; });
    spot.position.set(parts[0].x, 2.4, 2.6);
    halo.position.set(parts[0].x, 1.6, -1.2);
    if (!calm) ribs.forEach((b) => { b.position.x -= dt * 0.4; if (b.position.x < -12.8) b.position.x += 25.6; });
    camX += ((narrow ? GATES[st] : 0) - camX) * e;
    const a = 0.3 + mx * 0.18;
    cam.position.set(camX + Math.sin(a) * dist, dist * (0.3 - my * 0.06), Math.cos(a) * dist);
    cam.lookAt(look.set(camX, 1.65, 0));
    r.render(scene, cam);
  });

  return () => {
    r.setAnimationLoop(null);
    io.disconnect();
    ro.disconnect();
    removeEventListener('pointermove', move);
    const mats = new Set<MeshStandardMaterial>();
    scene.traverse((o) => { if (o instanceof Mesh) mats.add(o.material as MeshStandardMaterial); });
    mats.forEach((m) => m.dispose());
    halo.material.dispose();
    haloMap.dispose();
    box.dispose();
    rounded.dispose();
    cubes.dispose();
    env.dispose();
    r.dispose();
    r.domElement.remove();
  };
}
