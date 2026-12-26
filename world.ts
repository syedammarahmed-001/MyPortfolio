// The 3D production line behind the opening of the site. Plain three.js, no models to download.
// set(p) places the camera: chapter number + progress through it. solve[i] runs 0 (problem) to 1 (solved).
import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const GAP = 16;
const HOT = new T.Color(1, 0.17, 0.045), COOL = new T.Color(0.2, 0.42, 1), VIOLET = new T.Color(0.56, 0.45, 1);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const M = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), W = new T.Vector3(), S = new T.Vector3(), E = new T.Euler(), C = new T.Color(), UP = new T.Vector3(0, 1, 0);

type Part = { group: T.Group; update: (t: number, s: number) => void };
type Shot = { pos: [number, number, number]; look: [number, number, number] };

// Camera positions. x is measured from the station.
const SHOTS: Shot[] = [
  { pos: [-4.9, 2.2, 5.0], look: [1.6, 1.75, -1.0] },
  { pos: [2.3, 2.5, 6.0], look: [0.35, 1.85, -0.2] },
  { pos: [-3.4, 3.1, 7.6], look: [0.2, 1.7, 0] },
  { pos: [-3.4, 3.5, 10.4], look: [0.3, 2.2, 0] },
  { pos: [-6.2, 3.7, 10.6], look: [-1.1, 1.5, 0] },
  { pos: [1.8, 2.7, 8.8], look: [0, 2.6, 0] },
  { pos: [-1.4, 2.9, 9.2], look: [0.75, 2.3, 0] },
];
const FINAL = { pos: new T.Vector3(-13, 10.5, 15.5), look: new T.Vector3(17, 0, -2.5) };

export class World {
  renderer: T.WebGLRenderer; scene = new T.Scene(); camera = new T.PerspectiveCamera(38, 1, 0.1, 160);
  solve = [0, 0, 0, 0, 0, 0, 0];
  private composer: EffectComposer; private bloom: UnrealBloomPass; private parts: Part[] = []; private sun!: T.DirectionalLight;
  private cable!: T.ShaderMaterial; private look = new T.Vector3(); private roof = new T.Group(); private dpr = 1; private w = 1; private h = 1;
  private mx = 0; private my = 0; private slow = 0; private count = 0; private last = 0; pointer = { x: 0, y: 0 };

  constructor(canvas: HTMLCanvasElement) {
    const r = (this.renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" }));
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
    const pm = new T.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    this.scene.environmentIntensity = 0.42;
    this.scene.background = new T.Color(0x07080c); this.scene.fog = new T.Fog(0x07080c, 13, 52);
    this.hall();
    const at = (i: number, p: Part) => { p.group.position.x += i * GAP; this.scene.add(p.group); this.parts[i] = p; };
    at(0, weld()); at(1, floor()); at(2, data()); at(3, approvals()); at(4, ai()); at(5, sign());
    this.scene.traverse((o) => { const m = o as T.Mesh; if (m.isMesh && !(m.material as T.Material).transparent && !(m.material as T.MeshBasicMaterial).isMeshBasicMaterial) { m.castShadow = !m.userData.flat; m.receiveShadow = true; } });
    const target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(r, target);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass((this.bloom = new UnrealBloomPass(new T.Vector2(4, 4), 0.42, 0.65, 1)));
    this.composer.addPass(new OutputPass());
  }

  private hall() {
    const s = this.scene;
    s.add(new T.HemisphereLight(0x8fa6d8, 0x0b0c10, 0.5));
    const sun = (this.sun = new T.DirectionalLight(0xdfe8ff, 2.3)); sun.castShadow = true;
    sun.shadow.mapSize.set(1536, 1536); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 });
    s.add(sun, sun.target);
    // floor: polished concrete with joints
    const cv = canvas2d(512, 512, (c) => {
      c.fillStyle = "#6a6a6a"; c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? 255 : 0},${rnd(i) > 0.5 ? 255 : 0},${rnd(i) > 0.5 ? 255 : 0},.035)`; const z = 6 + rnd(i + 0.3) * 60; c.beginPath(); c.arc(rnd(i + 0.1) * 512, rnd(i + 0.2) * 512, z / 2, 0, 7); c.fill(); }
      c.strokeStyle = "#e8e8e8"; c.lineWidth = 3; c.strokeRect(0, 0, 512, 512);
    });
    cv.wrapS = cv.wrapT = T.RepeatWrapping; cv.repeat.set(44, 14);
    const fl = new T.Mesh(new T.PlaneGeometry(176, 56), new T.MeshStandardMaterial({ color: 0x23262e, roughness: 0.78, metalness: 0.25, roughnessMap: cv }));
    fl.rotation.x = -Math.PI / 2; fl.position.set(40, 0, 0); fl.userData.flat = true; s.add(fl);
    const wall = new T.Mesh(new T.PlaneGeometry(176, 16), std(0x14171e, 0.8, 0.3)); wall.position.set(40, 6, -10); wall.userData.flat = true; s.add(wall);
    // structure
    const col: T.BufferGeometry[] = [], roof: T.BufferGeometry[] = [], lamp: T.BufferGeometry[] = [], paint: T.BufferGeometry[] = [];
    for (let x = -16; x <= 112; x += 8) {
      col.push(box(0.36, 9, 0.5, x, 4.5, -9), box(0.7, 0.3, 0.9, x, 0.15, -9));
      roof.push(box(0.24, 0.5, 22, x, 8.6, 1));
      lamp.push(box(0.12, 0.06, 7, x + 4, 7.7, -2.5));
    }
    for (const z of [-6, 0]) roof.push(box(130, 0.22, 0.18, 48, 8.25, z));
    for (const [y, z] of [[6.4, -8.6], [6.0, -8.6]]) { const p = new T.CylinderGeometry(0.13, 0.13, 130, 10); p.rotateZ(Math.PI / 2); p.translate(48, y, z); col.push(p); }
    for (const z of [3.5, -3.9]) paint.push(box(130, 0.006, 0.08, 48, 0.006, z));
    s.add(new T.Mesh(mergeGeometries(col.map(plain)), std(0x343a47, 0.5, 0.7)));
    this.roof.add(new T.Mesh(mergeGeometries(roof.map(plain)), std(0x343a47, 0.5, 0.7)), new T.Mesh(mergeGeometries(lamp.map(plain)), glow(0xdbe6ff, 2.4))); s.add(this.roof);
    s.add(new T.Mesh(mergeGeometries(paint.map(plain)), new T.MeshBasicMaterial({ color: 0x3a4152 })));
    // one cable links every station and lights up as problems are solved
    this.cable = new T.ShaderMaterial({
      uniforms: { t: { value: 0 }, head: { value: 0 } }, transparent: true, depthWrite: false,
      vertexShader: "varying vec3 p;varying float v;void main(){v=uv.y;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",
      fragmentShader: "uniform float t,head;varying vec3 p;varying float v;void main(){float on=smoothstep(head+.6,head-.6,p.x);float e=smoothstep(.5,.05,abs(v-.5));float q=pow(fract(p.x*.16-t*.45),9.);vec3 c=mix(vec3(.05,.06,.09),mix(vec3(.12,.24,.62),vec3(1.5,2.1,3.6),q),on);gl_FragColor=vec4(c,e*.95);}",
    });
    const cable = new T.Mesh(new T.PlaneGeometry(108, 0.16), this.cable); cable.rotation.x = -Math.PI / 2; cable.position.set(46, 0.02, 2.6); s.add(cable);
  }

  resize(w: number, h: number) {
    this.w = w; this.h = h;
    this.dpr = Math.min(devicePixelRatio || 1, [w < 700 ? 1.6 : 1.75, 1.1, 0.85][this.slow]);
    this.renderer.setPixelRatio(this.dpr); this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.dpr); this.composer.setSize(w, h);
  }

  private shot(i: number, u: number, pos: T.Vector3, look: T.Vector3) {
    if (i >= SHOTS.length) { pos.copy(FINAL.pos); look.copy(FINAL.look); pos.x += u * 5; if (this.w < this.h) { pos.set(-19 + u * 5, 15, 12); look.set(14, 0, -1); }; return; }
    const k = SHOTS[i], x = i === 0 ? 0 : (i - 1) * GAP;
    look.set(...k.look); pos.set(...k.pos).sub(look);
    const far = this.w / this.h; pos.multiplyScalar(far < 0.8 ? 1.82 : far < 1.35 ? 1.25 : 1);
    pos.applyAxisAngle(UP, (u - 0.3) * (i % 2 ? -0.34 : 0.34));
    look.x += x; pos.add(look);
  }

  render(p: number, t: number, still = false) {
    const last = SHOTS.length, i = clamp(Math.floor(p), 0, last), u = clamp(p - i);
    const a = V.clone(), al = W.clone();
    this.shot(i, u, a, al);
    if (i < last) {
      const f = still ? (u > 0.75 ? 1 : 0) : ease(0.56, 1, u);
      if (f > 0) {
        const b = new T.Vector3(), bl = new T.Vector3(); this.shot(i + 1, 0, b, bl);
        a.lerp(b, f); al.lerp(bl, f); a.z += Math.sin(f * Math.PI) * (i > 0 ? 2.6 : 0); a.y += Math.sin(f * Math.PI) * 0.5;
      }
    }
    for (let k = 1; k < last; k++) this.solve[k] = still ? (p >= k - 0.3 ? 1 : 0) : ease(0.1, 0.5, p - k);
    this.solve[0] = 1;
    this.mx += (this.pointer.x - this.mx) * 0.05; this.my += (this.pointer.y - this.my) * 0.05;
    const c = this.camera; c.position.copy(a); c.position.x += this.mx * 0.35; c.position.y -= this.my * 0.2;
    this.look.copy(al); c.lookAt(al); c.aspect = this.w / this.h; c.fov = 38;
    // leave room for the words: subject to the right on wide screens, above on tall ones
    const wide = this.w / this.h > 1.05;
    c.setViewOffset(this.w, this.h, wide ? -this.w * (p > last - 0.3 ? 0.1 : 0.2) : 0, wide ? 0 : this.h * 0.2, this.w, this.h);
    c.updateProjectionMatrix();
    this.sun.target.position.set(al.x, 0, 0); this.sun.position.set(al.x - 5, 13, 9);
    (this.scene.fog as T.Fog).far = p > last - 0.5 ? mix(52, 120, ease(last - 0.5, last, p)) : 52;
    (this.scene.fog as T.Fog).near = p > last - 0.5 ? mix(13, 32, ease(last - 0.5, last, p)) : 13;
    const seen = al.x, end = p > last - 0.6; this.roof.visible = p < last - 0.3;
    this.parts.forEach((q, k) => { const near = end || Math.abs(q.group.position.x - seen) < 40; q.group.visible = near; if (near) q.update(t, k === 0 && p < 1 ? 0.9 : this.solve[k + 1]); });
    this.cable.uniforms.t.value = t; this.cable.uniforms.head.value = -8 + this.solve.slice(1).reduce((x, v) => x + v, 0) * GAP + (this.solve[1] > 0 ? 4 : 0);
    if (this.slow < 2) this.composer.render(); else this.renderer.render(this.scene, c);
  }

  // Lower the cost if the device cannot keep up
  pace(now: number) {
    const d = now - this.last; this.last = now;
    if (d > 200 || d <= 0 || this.slow > 1) return;
    this.count = this.count * 0.96 + d * 0.04;
    if (this.count > 30 && now > 4000) { this.slow++; this.count = 0; if (this.slow > 1) { this.renderer.shadowMap.enabled = false; this.scene.traverse((o) => { const m = (o as T.Mesh).material as T.Material; if (m) m.needsUpdate = true; }); } this.resize(this.w, this.h); }
  }

  dispose() {
    this.scene.traverse((o) => { const m = o as T.Mesh; m.geometry?.dispose(); const x = m.material as T.MeshStandardMaterial; if (x) { x.map?.dispose(); x.dispose?.(); } });
    this.bloom.dispose(); this.composer.dispose(); this.renderer.dispose();
  }
}

// ---------- small building kit ----------
const std = (color: number, roughness = 0.45, metalness = 0.6, extra: T.MeshStandardMaterialParameters = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...extra });
const glow = (color: T.ColorRepresentation, k = 2, extra: T.MeshBasicMaterialParameters = {}) => { const m = new T.MeshBasicMaterial({ color, ...extra }); m.color.multiplyScalar(k); return m; };
const holo = (extra: T.MeshBasicMaterialParameters = {}) => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, ...extra });
const plain = (g: T.BufferGeometry) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!["position", "normal", "uv"].includes(k)) n.deleteAttribute(k); return n; };
const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0) => new T.BoxGeometry(w, h, d).translate(x, y, z);
const rbox = (w: number, h: number, d: number, r = 0.05, x = 0, y = 0, z = 0) => new RoundedBoxGeometry(w, h, d, 3, r).translate(x, y, z);
const cyl = (r1: number, r2: number, h: number, axis: "x" | "y" | "z" = "y", n = 36) => { const g = new T.CylinderGeometry(r1, r2, h, n); if (axis === "x") g.rotateZ(-Math.PI / 2); if (axis === "z") g.rotateX(Math.PI / 2); return g; };
const add = (to: T.Object3D, g: T.BufferGeometry, m: T.Material, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; };
const merged = (to: T.Object3D, gs: T.BufferGeometry[], m: T.Material) => add(to, mergeGeometries(gs.map(plain)), m);
const inst = (to: T.Object3D, g: T.BufferGeometry, m: T.Material, n: number) => { const o = new T.InstancedMesh(g, m, n); o.frustumCulled = false; o.instanceMatrix.setUsage(T.DynamicDrawUsage); to.add(o); return o; };
const put = (o: T.InstancedMesh, i: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => o.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)));
const FONT = '"Geist Variable", system-ui, sans-serif';
function canvas2d(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d")!);
  const x = new T.CanvasTexture(cv); x.anisotropy = 8; return x;
}
function label(text: string, height = 0.32, color = "#eaf0ff") {
  let w = 0; const fs = 64;
  const tex = canvas2d(8, 8, (c) => { c.font = `500 ${fs}px ${FONT}`; w = Math.ceil(c.measureText(text).width) + 24; });
  const cv = tex.image as HTMLCanvasElement; cv.width = w; cv.height = 90;
  const c = cv.getContext("2d")!; c.font = `500 ${fs}px ${FONT}`; c.fillStyle = color; c.textBaseline = "middle"; c.fillText(text, 12, 47);
  tex.colorSpace = T.SRGBColorSpace; tex.needsUpdate = true;
  return new T.Mesh(new T.PlaneGeometry(height * w / 90, height), holo({ map: tex }));
}
// A flat strip that follows a moving set of points
class Ribbon {
  mesh: T.Mesh; private p: Float32Array;
  constructor(private n: number, private wd: number, mat: T.Material) {
    const g = new T.BufferGeometry(); this.p = new Float32Array(n * 6);
    g.setAttribute("position", new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage));
    const ix: number[] = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(ix); this.mesh = new T.Mesh(g, mat); this.mesh.frustumCulled = false;
  }
  set(f: (i: number) => [number, number]) {
    let [ax, ay] = f(0);
    for (let i = 0; i < this.n; i++) {
      const [x, y] = f(i), [bx, by] = f(Math.min(this.n - 1, i + 1)), l = Math.hypot(bx - ax, by - ay) || 1;
      const nx = -(by - ay) / l * this.wd / 2, ny = (bx - ax) / l * this.wd / 2, k = i * 6;
      this.p[k] = x + nx; this.p[k + 1] = y + ny; this.p[k + 3] = x - nx; this.p[k + 4] = y - ny; ax = x; ay = y;
    }
    this.mesh.geometry.attributes.position.needsUpdate = true;
  }
}

// ---------- six-axis robot with real inverse kinematics ----------
function robot(paint: number, tool: "torch" | "grip") {
  const root = new T.Group(), yaw = new T.Group(), a = new T.Group(), b = new T.Group(), c = new T.Group();
  const P = std(paint, 0.32, 0.12), D = std(0x1b1e25, 0.42, 0.7), ST = std(0xaab2c2, 0.25, 1), L = glow(COOL, 2.6);
  const L1 = 1.75, L2 = 1.65, TL = 0.62;
  merged(root, [cyl(0.72, 0.78, 0.16).translate(0, 0.08, 0), rbox(1.5, 0.08, 1.5, 0.02, 0, 0.04, 0)], D);
  add(root, cyl(0.5, 0.6, 0.42), P, 0, 0.36); add(root, cyl(0.505, 0.505, 0.035), L, 0, 0.59);
  root.add(yaw); yaw.position.y = 0.6;
  merged(yaw, [cyl(0.5, 0.5, 0.24).translate(0, 0.12, 0), rbox(0.72, 0.72, 0.2, 0.08, 0.08, 0.5, 0.36), rbox(0.72, 0.72, 0.2, 0.08, 0.08, 0.5, -0.36)], P);
  add(yaw, cyl(0.3, 0.3, 1.0, "z"), D, 0.14, 0.62);
  yaw.add(a); a.position.set(0.14, 0.62, 0);
  merged(a, [cyl(0.36, 0.36, 0.46, "z"), rbox(L1 - 0.1, 0.4, 0.34, 0.12, L1 / 2, 0, 0), cyl(0.28, 0.28, 0.44, "z").translate(L1, 0, 0)], P);
  merged(a, [rbox(L1 * 0.62, 0.2, 0.37, 0.05, L1 / 2, 0, 0), cyl(0.19, 0.19, 0.56, "z").translate(L1, 0, 0), cyl(0.22, 0.22, 0.5, "z")], D);
  a.add(b); b.position.x = L1;
  merged(b, [rbox(0.62, 0.46, 0.42, 0.11, -0.02, 0.12, 0), cyl(0.125, 0.19, L2 - 0.42, "x").translate(0.24 + (L2 - 0.42) / 2, 0.02, 0)], P);
  merged(b, [cyl(0.15, 0.15, 0.3, "z").translate(L2, 0, 0), cyl(0.2, 0.2, 0.1, "x").translate(0.34, 0.02, 0), rbox(0.26, 0.3, 0.44, 0.04, -0.3, 0.12, 0)], D);
  add(b, cyl(0.152, 0.152, 0.03, "x"), L, L2 - 0.26, 0.01);
  const hose = new T.CatmullRomCurve3([new T.Vector3(-0.2, 0.36, 0.1), new T.Vector3(0.4, 0.55, 0.12), new T.Vector3(1.1, 0.34, 0.1), new T.Vector3(L2 + 0.06, 0.16, 0.06)]);
  add(b, new T.TubeGeometry(hose, 30, 0.035, 8), std(0x0d0e12, 0.6, 0.1));
  b.add(c); c.position.x = L2;
  if (tool === "torch") {
    merged(c, [cyl(0.1, 0.12, 0.2, "x").translate(0.12, 0, 0)], D); add(c, cyl(0.045, 0.065, 0.3, "x"), ST, 0.34);
    add(c, cyl(0.03, 0.055, 0.13, "x"), std(0xc77b46, 0.25, 1), 0.54);
  } else merged(c, [cyl(0.09, 0.11, 0.2, "x").translate(0.12, 0, 0), rbox(0.08, 0.1, 0.44, 0.02, 0.26, 0, 0), box(0.3, 0.06, 0.04, 0.42, 0, 0.19), box(0.3, 0.06, 0.04, 0.42, 0, -0.19)], ST);
  const aim = (x: number, y: number, z: number, lean = 0) => {
    const ya = Math.atan2(-z, x), ang = -Math.PI / 2 + lean;
    const r = Math.hypot(x, z) - 0.14 - Math.cos(ang) * TL, h = y - 1.22 - Math.sin(ang) * TL;
    const d = clamp(Math.hypot(r, h), 0.4, L1 + L2 - 0.01);
    const q = Math.atan2(h, r) + Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const e = -(Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)));
    yaw.rotation.y = ya; a.rotation.z = q; b.rotation.z = e; c.rotation.z = ang - q - e;
  };
  return { root, aim };
}

// ---------- 1. welding: an unstable arc becomes an even seam ----------
function weld(): Part {
  const g = new T.Group(), R = robot(0xe9762b, "torch"); R.root.position.set(-0.3, 0, -1.9); R.root.rotation.y = -0.05; g.add(R.root);
  const D = std(0x20242d, 0.45, 0.75), ST = std(0x8d96a8, 0.3, 1);
  merged(g, [rbox(3.7, 0.14, 1.5, 0.03, 0, 0.93, 0.15), box(0.16, 0.9, 0.16, -1.6, 0.45, 0.7), box(0.16, 0.9, 0.16, 1.6, 0.45, 0.7), box(0.16, 0.9, 0.16, -1.6, 0.45, -0.4), box(0.16, 0.9, 0.16, 1.6, 0.45, -0.4), box(3.1, 0.1, 0.1, 0, 0.3, 0.7)], D);
  merged(g, [box(3.1, 0.07, 1.0, 0, 1.035, 0.15), box(3.1, 0.55, 0.06, 0, 1.33, 0)], ST);
  merged(g, [-1.35, 1.35].flatMap((x) => [rbox(0.2, 0.26, 0.24, 0.03, x, 1.17, 0.5), box(0.1, 0.07, 0.4, x, 1.24, 0.3)]), std(0xc9a227, 0.4, 0.5));
  const N = 58, seam = inst(g, new T.SphereGeometry(0.055, 14, 10), std(0xffffff, 0.35, 0.8), N);
  const K = 130, sp = new Float32Array(K * 6), sg = new T.BufferGeometry(); sg.setAttribute("position", new T.BufferAttribute(sp, 3));
  const sparks = new T.LineSegments(sg, glow(0xffa04d, 4, { transparent: true, blending: T.AdditiveBlending, depthWrite: false })); sparks.frustumCulled = false; g.add(sparks);
  const arc = new T.PointLight(0x9fc4ff, 10, 9, 1.8); g.add(arc);
  const spot = add(g, new T.SphereGeometry(0.034, 12, 12), glow(0xdceaff, 3.2));
  // current trace above the seam
  const board = new T.Group(); board.position.set(1.45, 2.75, -0.6); g.add(board);
  const pane = add(board, rboxPlane(2.7, 1.15), holo({ color: 0x10182c, opacity: 0.72 })); pane.renderOrder = 1;
  const tm = glow(HOT, 2, { side: T.DoubleSide }), trace = new Ribbon(110, 0.026, tm); trace.mesh.position.z = 0.02; trace.mesh.renderOrder = 3; board.add(trace.mesh);
  for (const y of [-0.17, 0.17]) { const l = add(board, new T.PlaneGeometry(2.45, 0.008), holo({ color: 0x8fb0ff, opacity: 0.75 }), 0, y - 0.1, 0.01); l.renderOrder = 2; }
  const l1 = label("Weld current", 0.19, "#c4cee6"); l1.position.set(-0.72, 0.42, 0.02); l1.renderOrder = 3; board.add(l1);
  return { group: g, update(t, s) {
    const cyc = (t * 0.17) % 1, x = mix(-1.28, 1.28, cyc), wob = (1 - s) * 0.05;
    const tx = x + Math.sin(t * 23) * wob, ty = 1.11 + Math.abs(Math.sin(t * 17)) * wob;
    R.aim(tx + 0.3 , ty, 0.1 + 1.9, 0.34 - 0.0);
    for (let i = 0; i < N; i++) {
      const bx = mix(-1.28, 1.28, i / (N - 1)), j = 1 - s, done = bx < x;
      const k = done ? 1 + (rnd(i) - 0.45) * 1.5 * j : 0.0001, age = clamp((x - bx) / 0.75);
      put(seam, i, bx, 1.085 + (rnd(i + 9) - 0.5) * 0.06 * j, 0.065 + (rnd(i + 5) - 0.5) * 0.09 * j, 0, 0, 0, k * 0.72, k * 0.8, k);
      C.setRGB(0.5, 0.56, 0.68); if (rnd(i + 3) < 0.5) C.lerp(HOT, j * 0.9); if (done) { const h = Math.pow(1 - age, 3) * 3.2; C.r += h; C.g += h * 0.33; C.b += h * 0.07; }
      seam.setColorAt(i, C);
    }
    seam.instanceMatrix.needsUpdate = true; seam.instanceColor!.needsUpdate = true;
    const live = Math.round(K * mix(1, 0.62, s));
    for (let i = 0; i < K; i++) {
      const life = 0.38 + rnd(i) * 0.5, n = Math.floor(t / life + rnd(i + 2)), f = (t / life + rnd(i + 2)) % 1, q = i + (n % 97) * 3.7, a = rnd(q) * 6.283, v = (0.6 + rnd(q + 1) * 2.3) * mix(1.3, 0.9, s), up = 1.1 + rnd(q + 4) * 2.6;
      const pt = (e: number, k: number) => { const h = Math.max(0, e) * life; sp[k] = tx + Math.cos(a) * v * h; sp[k + 1] = Math.max(1.075, ty + up * h - 6.4 * h * h); sp[k + 2] = 0.1 + Math.abs(Math.sin(a)) * v * h; };
      if (i < live) { pt(f, i * 6); pt(f - 0.09, i * 6 + 3); } else sp.fill(-99, i * 6, i * 6 + 6);
    }
    sg.attributes.position.needsUpdate = true;
    const fl = 0.75 + 0.25 * Math.sin(t * 61) * Math.sin(t * 37); arc.position.set(tx, ty + 0.18, 0.42); arc.intensity = 2.6 * fl * mix(1.25, 1, s); spot.position.set(tx, ty, 0.1); spot.scale.setScalar(fl * 1.2);
    trace.set((i) => { const e = i / 109, z = e * 22 - t * 3.2; return [mix(-1.22, 1.22, e), -0.1 + Math.sin(z) * mix(0.05, 0.035, s) + (rnd(Math.floor(z * 2.2)) - 0.5) * 0.72 * (1 - s)]; });
    tm.color.copy(HOT).lerp(COOL, s).multiplyScalar(2.6);
  } };
}
function rboxPlane(w: number, h: number, r = 0.09) {
  const s = new T.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new T.ShapeGeometry(s, 8), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h); return g;
}

// ---------- 2. chocolate line: loose paper becomes a tablet record ----------
function floor(): Part {
  const g = new T.Group(), D = std(0x23272f, 0.45, 0.75), ST = std(0xb3bccb, 0.24, 1);
  const LEN = 13; const legs: T.BufferGeometry[] = []; for (let x = -6; x <= 6; x += 2) legs.push(box(0.1, 0.85, 0.1, x, 0.42, 0.5), box(0.1, 0.85, 0.1, x, 0.42, -0.5), box(0.08, 0.08, 1, x, 0.3, 0));
  merged(g, [...legs, box(LEN, 0.1, 0.95, 0, 0.87, 0)], D);
  merged(g, [rbox(LEN, 0.16, 0.06, 0.02, 0, 0.92, 0.54), rbox(LEN, 0.16, 0.06, 0.02, 0, 0.92, -0.54), cyl(0.1, 0.1, 1.05, "z").translate(-LEN / 2, 0.86, 0), cyl(0.1, 0.1, 1.05, "z").translate(LEN / 2, 0.86, 0)], ST);
  // storage tanks behind
  const tk: T.BufferGeometry[] = []; for (const x of [-5.4, -2.7, 3.2, 5.9]) { tk.push(cyl(0.95, 0.95, 2.7).translate(x, 2.25, -5.2), new T.SphereGeometry(0.95, 32, 12, 0, 6.3, 0, 1.571).scale(1, 0.4, 1).translate(x, 3.6, -5.2), cyl(0.95, 0.2, 0.55).translate(x, 0.63, -5.2), cyl(0.07, 0.07, 2.4).translate(x, 5.0, -5.2)); for (const a of [0.6, 2.2, 3.8, 5.4]) tk.push(cyl(0.05, 0.05, 1.1, "y", 8).translate(x + Math.cos(a) * 0.85, 0.5, -5.2 + Math.sin(a) * 0.85)); }
  merged(g, tk, std(0x99a3b5, 0.28, 1));
  // enrobing tunnel
  merged(g, [rbox(2.1, 1.0, 1.5, 0.12, 4.3, 1.62, 0), box(1.9, 0.75, 0.14, 4.3, 0.75, -0.68)], std(0xd4d9e3, 0.35, 0.35)); add(g, rbox(1.4, 0.4, 0.03, 0.05), glow(0xffa860, 1.3), 4.3, 1.7, 0.76);
  const bar = mergeGeometries([0, 1, 2].flatMap((i) => [0, 1].map((k) => plain(rbox(0.17, 0.09, 0.2, 0.028, (i - 1) * 0.18, 0.05, (k - 0.5) * 0.21)))).concat(plain(rbox(0.56, 0.05, 0.44, 0.02, 0, 0.02, 0))));
  const N = 17, bars = inst(g, bar, std(0x4a2415, 0.3, 0.05), N);
  const R = robot(0xe8ebf1, "grip"); R.root.position.set(-1.6, 0, -2.1); g.add(R.root);
  // tablet kiosk
  const kiosk = new T.Group(); kiosk.position.set(0.9, 0, 2.05); kiosk.rotation.y = -0.2; g.add(kiosk);
  merged(kiosk, [cyl(0.42, 0.46, 0.06).translate(0, 0.03, 0), cyl(0.055, 0.055, 1.3).translate(0, 0.65, -0.06)], D);
  const head = new T.Group(); head.position.set(0, 1.78, 0); head.rotation.x = -0.16; kiosk.add(head);
  add(head, rbox(1.72, 1.2, 0.08, 0.07), std(0x0f1116, 0.3, 0.8));
  const scr = canvas2d(1024, 700, () => {}); scr.colorSpace = T.SRGBColorSpace; const sc = (scr.image as HTMLCanvasElement).getContext("2d")!;
  add(head, rboxPlane(1.58, 1.07, 0.04), new T.MeshBasicMaterial({ map: scr, toneMapped: false }), 0, 0, 0.045);
  let drawn = -1;
  const rows = ["Line and shift", "Good units", "Downtime", "Quality check"];
  const paintScreen = (n: number) => {
    sc.fillStyle = "#0d1220"; sc.fillRect(0, 0, 1024, 700); sc.fillStyle = "#18203a"; sc.fillRect(0, 0, 1024, 118);
    sc.font = `600 50px ${FONT}`; sc.fillStyle = "#fff"; sc.fillText("Shift report", 50, 76);
    rows.forEach((r, i) => { const y = 200 + i * 94, on = n >= (i + 1) * 2; sc.font = `500 40px ${FONT}`; sc.fillStyle = on ? "#fff" : "#6f7a98"; sc.fillText(r, 50, y); sc.fillStyle = "#222b48"; sc.fillRect(480, y - 30, 420, 26); sc.fillStyle = "#5b8cff"; sc.fillRect(480, y - 30, on ? [420, 370, 120, 420][i] : 0, 26); if (on) { sc.strokeStyle = "#7fe0b2"; sc.lineWidth = 8; sc.beginPath(); sc.moveTo(932, y - 18); sc.lineTo(948, y - 4); sc.lineTo(976, y - 36); sc.stroke(); } });
    sc.fillStyle = n > 8 ? "#7fe0b2" : "#27304f"; sc.beginPath(); sc.roundRect(50, 572, 924, 88, 14); sc.fill(); sc.fillStyle = n > 8 ? "#07130d" : "#8b96b5"; sc.font = `600 42px ${FONT}`; sc.textAlign = "center"; sc.fillText(n > 8 ? "Report sent" : "Waiting for data", 512, 631); sc.textAlign = "left"; scr.needsUpdate = true;
  };
  const sheet = canvas2d(256, 340, (c) => { c.fillStyle = "#f3efe6"; c.fillRect(0, 0, 256, 340); c.fillStyle = "#3a3f4c"; c.fillRect(22, 24, 120, 14); c.strokeStyle = "#8d8f96"; for (let i = 0; i < 9; i++) c.strokeRect(22, 58 + i * 28, 212, 28); c.beginPath(); c.moveTo(110, 58); c.lineTo(110, 310); c.stroke(); c.strokeStyle = "#3c5bb0"; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); for (let k = 0; k < 9; k++) c.lineTo(122 + k * 11, 74 + i * 28 + (rnd(i * 9 + k) - 0.5) * 14); c.stroke(); } });
  sheet.colorSpace = T.SRGBColorSpace;
  const P = 64, paper = inst(g, new T.PlaneGeometry(0.46, 0.61, 1, 1), new T.MeshStandardMaterial({ map: sheet, color: 0xb4b4b4, roughness: 0.9, side: T.DoubleSide }), P);
  return { group: g, update(t, s) {
    const j = 1 - s;
    for (let i = 0; i < N; i++) { const sp = LEN / N, x = ((i * sp + t * 0.55) % LEN) - LEN / 2; put(bars, i, x + (rnd(i) - 0.5) * 0.8 * j, 0.93, (rnd(i + 4) - 0.5) * 0.4 * j, 0, (rnd(i + 7) - 0.5) * 2 * j, 0, 1); }
    bars.instanceMatrix.needsUpdate = true;
    const q = (t * 0.32) % 1, sw = ease(0.1, 0.45, q) - ease(0.6, 0.95, q), dip = Math.max(0, 1 - Math.abs(q - 0.05) * 12) + Math.max(0, 1 - Math.abs(q - 0.52) * 12);
    R.aim(mix(-0.5, 1.7, sw), 1.95 - dip * 0.62, 2.05);
    for (let i = 0; i < P; i++) {
      const f = ease(rnd(i) * 0.55, rnd(i) * 0.55 + 0.42, s), a = rnd(i + 1) * 6.28 + t * (0.12 + rnd(i + 2) * 0.16), r = 1.0 + rnd(i + 3) * 2.7;
      const x = 0.6 + Math.cos(a) * r, y = 1.5 + rnd(i + 5) * 2.7 + Math.sin(t * 0.8 + i) * 0.12, z = 0.6 + Math.sin(a) * r * 0.62;
      const k = Math.sin(f * Math.PI) * 0.8;
      put(paper, i, mix(x, 0.9, f), mix(y, 1.8, f) + k, mix(z, 2.12, f) + k * 0.4, mix(t * 0.5 + i, 0, f), mix(t * 0.35 + i * 2, -0.2, f), mix(Math.sin(t + i) * 0.7, 0, f), Math.max(0.0001, 1 - ease(0.72, 1, f)));
    }
    paper.instanceMatrix.needsUpdate = true;
    const n = Math.round(s * 9); if (n !== drawn) { drawn = n; paintScreen(n); }
  } };
}

// ---------- 3. a cloud of raw records sorts itself into a chart ----------
function data(): Part {
  const g = new T.Group(); const H = [5, 7, 6, 9, 8, 11, 7, 12, 10, 14, 12, 16], n = H.reduce((a, b) => a + b, 0);
  merged(g, [rbox(7.6, 0.22, 2.6, 0.08, 0, 0.11, 0), rbox(6.9, 0.12, 2.0, 0.05, 0, 0.28, 0)], std(0x1a1e28, 0.3, 0.8));
  add(g, new T.PlaneGeometry(6.9, 0.03), glow(COOL, 2.2), 0, 0.12, 1.302);
  const cubes = inst(g, rbox(0.4, 0.21, 0.4, 0.035), std(0xffffff, 0.4, 0.15), n);
  const back = new T.Group(); back.position.set(0, 2.5, -1.05); g.add(back);
  const pane = add(back, rboxPlane(7.2, 4.1), holo({ color: 0x101a33, opacity: 0.6 }));
  const lines = [0, 1, 2, 3].map((i) => add(back, new T.PlaneGeometry(6.6, 0.01), holo({ color: 0x9ab4ff, opacity: 0.35 }), 0, -1.5 + i * 0.95, 0.01));
  const lb = label("Output by shift", 0.27); lb.position.set(-2.38, 1.7, 0.02); back.add(lb);
  const tm = glow(VIOLET, 2.6, { side: T.DoubleSide, transparent: true }), trend = new Ribbon(90, 0.055, tm); trend.mesh.position.set(0, 0, 0.55); g.add(trend.mesh);
  const top = (x: number) => { const c = clamp((x + 2.86) / 0.52, 0, 11), i = Math.floor(c), f = c - i; const e = f * f * (3 - 2 * f); return mix(H[i], H[Math.min(11, i + 1)], e) * 0.225 + 0.62; };
  return { group: g, update(t, s) {
    let k = 0;
    H.forEach((h, c) => { for (let r = 0; r < h; r++, k++) {
      const d = rnd(k + 2) * 0.35 + r * 0.012, f = ease(d, d + 0.5, s), a = rnd(k) * 6.28 + t * 0.1, q = 1.1 + rnd(k + 1) * 2.9;
      const x = Math.cos(a) * q, y = 2.6 + (rnd(k + 4) - 0.5) * 3.6 + Math.sin(t * 0.7 + k) * 0.12, z = Math.sin(a) * q * 0.6 + 0.4;
      put(cubes, k, mix(x, -2.86 + c * 0.52, f), mix(y, 0.45 + r * 0.225, f), mix(z, 0, f), (1 - f) * (k + t * 0.6), (1 - f) * (k * 2 + t * 0.4), 0, mix(0.55 + rnd(k + 6) * 0.6, 1, f));
      const bad = rnd(k + 8); C.setRGB(0.24, 0.27, 0.36); if (bad < 0.4) C.copy(HOT).multiplyScalar(0.95);
      W.set(0.045, 0.14, 0.72); const top2 = r === h - 1 ? 2.4 : 0.55 + r * 0.05; C.lerp(new T.Color(W.x * top2, W.y * top2, W.z * top2), f); cubes.setColorAt(k, C);
    } });
    cubes.instanceMatrix.needsUpdate = true; cubes.instanceColor!.needsUpdate = true;
    const o = ease(0.6, 0.9, s); (pane.material as T.MeshBasicMaterial).opacity = 0.6 * o; lines.forEach((l) => ((l.material as T.MeshBasicMaterial).opacity = 0.35 * o)); (lb.material as T.MeshBasicMaterial).opacity = o; tm.opacity = o;
    const e = ease(0.7, 1, s); trend.set((i) => { const x = -2.86 + i / 89 * 5.72 * Math.max(0.01, e); return [x, top(x) + 0.12]; });
  } };
}

// ---------- 4. requests stuck at the first gate start to flow ----------
function approvals(): Part {
  const g = new T.Group(), names = ["Request", "Manager", "Department", "Approved"], xs = [-3.6, -1.2, 1.2, 3.6];
  merged(g, [rbox(12, 0.14, 1.7, 0.05, 0, 0.55, 0), ...[-5, -2.5, 0, 2.5, 5].map((x) => box(0.3, 0.5, 1.1, x, 0.25, 0))], std(0x1d212b, 0.35, 0.8));
  add(g, new T.PlaneGeometry(12, 0.03), glow(COOL, 1.8), 0, 0.55, 0.852);
  const mats = xs.map((x, i) => {
    const s = new T.Shape(); s.absarc(0, 0, 1.12, -0.62, Math.PI + 0.62, false); const inner = new T.Path(); void inner;
    const arc = (r: number, w: number, d: number) => { const q = new T.Shape(); q.absarc(0, 0, r + w, -0.62, Math.PI + 0.62, false); q.absarc(0, 0, r, Math.PI + 0.62, -0.62, true); return new T.ExtrudeGeometry(q, { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 48 }).translate(0, 0, -d / 2).rotateY(Math.PI / 2); };
    add(g, arc(1.0, 0.2, 0.36), std(0xc6cedc, 0.25, 0.9), x, 1.3, 0);
    const m = glow(HOT, 2.4); add(g, arc(0.955, 0.03, 0.2), m, x, 1.3, 0);
    const l = label(names[i], 0.27); l.position.set(x, 2.86, 0.1); l.rotation.y = -0.6; g.add(l); return m;
  });
  const N = 16, env = inst(g, mergeGeometries([plain(rbox(0.09, 0.44, 0.64, 0.03)), plain(box(0.012, 0.03, 0.4, -0.052, 0.09, 0)), plain(box(0.012, 0.03, 0.5, -0.052, 0, 0)), plain(box(0.012, 0.03, 0.3, -0.052, -0.09, 0))]), std(0xffffff, 0.4, 0.05), N);
  return { group: g, update(t, s) {
    mats.forEach((m, i) => { const f = ease(0.08 + i * 0.2, 0.24 + i * 0.2, s); m.color.copy(HOT).lerp(i === 3 ? new T.Color(0.2, 0.95, 0.55) : COOL, f).multiplyScalar(f > 0.5 ? 2.2 : 1.5); });
    for (let i = 0; i < N; i++) {
      const f = ease(rnd(i) * 0.5, rnd(i) * 0.5 + 0.45, s), px = -4.5 - rnd(i + 1) * 1.2, py = 0.86 + (i % 5) * 0.27, pz = (rnd(i + 2) - 0.5) * 1.1;
      const fx = ((i / N * 12 + t * 0.9) % 12) - 6, edge = clamp((6 - Math.abs(fx)) * 2);
      const shake = (1 - s) * Math.sin(t * 9 + i * 2) * 0.012;
      put(env, i, mix(px, fx, f) + shake, mix(py, 1.3 + Math.sin(t * 2 + i) * 0.05, f), mix(pz, 0, f), mix((rnd(i + 5) - 0.5) * 1.6, 0, f), mix((rnd(i + 4) - 0.5) * 2, 0, f), mix((rnd(i + 6) - 0.5) * 0.9, 0, f), mix(1, Math.max(0.001, edge), f));
      C.setRGB(0.95, 0.72, 0.62).lerp(new T.Color(0.7, 0.8, 1), f); if (fx > 3.7) C.lerp(new T.Color(0.45, 1, 0.7), f); env.setColorAt(i, C);
    }
    env.instanceMatrix.needsUpdate = true; env.instanceColor!.needsUpdate = true;
  } };
}

// ---------- 5. scattered documents fall into orbit around a local model ----------
function ai(): Part {
  const g = new T.Group(), cy = 2.7;
  const D = std(0x14171e, 0.35, 0.8), racks: T.BufferGeometry[] = [], leds = inst(g, new T.PlaneGeometry(0.05, 0.022), new T.MeshBasicMaterial({ color: 0xffffff }), 4 * 54);
  const rx = [-5.2, -3.9, 3.9, 5.2]; rx.forEach((x) => { racks.push(rbox(1.16, 3.7, 1.1, 0.04, x, 1.87, -3)); for (let k = 0; k < 9; k++) racks.push(box(1.0, 0.32, 0.04, x, 0.36 + k * 0.38, -2.44)); }); merged(g, racks, D);
  merged(g, [cyl(1.5, 1.7, 0.2).translate(0, 0.1, 0), cyl(1.0, 1.25, 0.16).translate(0, 0.28, 0)], std(0x1e222d, 0.3, 0.85)); add(g, new T.TorusGeometry(1.12, 0.022, 8, 72).rotateX(Math.PI / 2), glow(VIOLET, 2.8), 0, 0.38);
  const P = 3400, pos = new Float32Array(P * 3); for (let i = 0; i < P; i++) { const y = 1 - 2 * (i + 0.5) / P, r = Math.sqrt(1 - y * y), a = i * 2.399963; pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); }
  const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pos, 3));
  const pm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, s: { value: 0 }, px: { value: 1 } },
    vertexShader: "uniform float t,s,px;varying float k;float n(vec3 p){return sin(p.x*3.1+t)*sin(p.y*2.7-t*.8)*sin(p.z*3.3+t*.6);}void main(){vec3 p=position;float a=n(p*1.3)+.5*n(p*2.9);float r=1.18+a*mix(.62,.2,s);k=a;vec4 m=modelViewMatrix*vec4(p*r,1.);gl_Position=projectionMatrix*m;gl_PointSize=px*(9.+a*9.)/-m.z*1.5;}",
    fragmentShader: "uniform float s;varying float k;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;vec3 c=mix(vec3(.9,.3,.16),mix(vec3(.25,.4,1.),vec3(.75,.6,1.),k*.7+.5),s);gl_FragColor=vec4(c*mix(.55,1.5,s),(.5-d)*2.);}" });
  const core = new T.Points(pg, pm); core.position.y = cy; g.add(core);
  const heart = add(g, new T.IcosahedronGeometry(0.5, 1), new T.MeshStandardMaterial({ color: 0x2a2f55, roughness: 0.12, metalness: 0.9, flatShading: true, emissive: 0x4a3cc4, emissiveIntensity: 0.6 }), 0, cy);
  const paper = canvas2d(256, 340, (c) => { c.fillStyle = "#e9edf8"; c.fillRect(0, 0, 256, 340); c.fillStyle = "#4a5fae"; c.fillRect(26, 30, 110, 18); c.fillStyle = "#97a1bd"; for (let i = 0; i < 10; i++) c.fillRect(26, 78 + i * 23, 110 + rnd(i) * 94, 8); }); paper.colorSpace = T.SRGBColorSpace;
  const N = 39, docs = inst(g, new T.PlaneGeometry(0.44, 0.58), new T.MeshStandardMaterial({ map: paper, color: 0xb4b4b4, side: T.DoubleSide, roughness: 0.7 }), N);
  const lp = new Float32Array(N * 6), lg = new T.BufferGeometry(); lg.setAttribute("position", new T.BufferAttribute(lp, 3));
  const lm = glow(VIOLET, 1.5, { transparent: true, blending: T.AdditiveBlending, depthWrite: false }); const links = new T.LineSegments(lg, lm); links.frustumCulled = false; g.add(links);
  const pulse = inst(g, new T.SphereGeometry(0.032, 8, 8), glow(0xdfe6ff, 5), N);
  return { group: g, update(t, s) {
    pm.uniforms.t.value = t * 0.9; pm.uniforms.s.value = s; pm.uniforms.px.value = innerHeight / 340 * Math.min(1.6, devicePixelRatio); core.rotation.y = t * 0.12; heart.rotation.set(t * 0.3, t * 0.42, 0);
    for (let i = 0; i < 4 * 54; i++) { const r = Math.floor(i / 54), k = i % 54, on = rnd(i + Math.floor(t * (2 + rnd(i) * 5))) < mix(0.18, 0.75, s); put(leds, i, rx[r] - 0.4 + (k % 6) * 0.1, 0.36 + Math.floor(k / 6) * 0.38, -2.41, 0, 0, 0, 1); C.setRGB(...((on ? (k % 6 === 5 ? [0.3, 2.4, 1.2] : [0.5, 0.9, 3]) : [0.05, 0.06, 0.1]) as [number, number, number])); leds.setColorAt(i, C); }
    leds.instanceMatrix.needsUpdate = true; leds.instanceColor!.needsUpdate = true;
    for (let i = 0; i < N; i++) {
      const ring = i % 3, f = ease(rnd(i) * 0.45, rnd(i) * 0.45 + 0.5, s), a = i / N * 6.283 * 3.03 + t * [0.16, -0.12, 0.1][ring], R = 2.15 + ring * 0.42;
      const ox = Math.cos(a) * R, oy = cy + [-0.95, 0.05, 1.0][ring] + Math.sin(a) * 0.14, oz = Math.sin(a) * R * 0.95;
      const x = mix((rnd(i + 1) - 0.5) * 9, ox, f), y = mix(0.12 + rnd(i + 2) * 0.35, oy, f) + Math.sin(f * Math.PI) * 0.7, z = mix(-1.6 + rnd(i + 3) * 4.6, oz, f);
      put(docs, i, x, y, z, mix(-1.45, 0, f), mix(rnd(i + 5) * 6, Math.PI / 2 - a, f), 0, 1);
      lp.set([x, y, z, 0, cy, 0], i * 6); const q = (t * 0.5 + rnd(i + 7)) % 1; put(pulse, i, mix(x, 0, q), mix(y, cy, q), mix(z, 0, q), 0, 0, 0, f > 0.95 ? 1 : 0.0001);
    }
    docs.instanceMatrix.needsUpdate = pulse.instanceMatrix.needsUpdate = true; lg.attributes.position.needsUpdate = true; lm.opacity = 0.3 * ease(0.6, 1, s);
  } };
}

// ---------- 6. SignSpeak: 21 hand landmarks become speech ----------
function sign(): Part {
  const g = new T.Group(); const J = [[0, 0], [-.36, .24], [-.66, .54], [-.86, .84], [-1.02, 1.1], [-.34, 1.04], [-.42, 1.5], [-.46, 1.8], [-.49, 2.06], [-.05, 1.12], [-.06, 1.65], [-.06, 2], [-.06, 2.28], [.21, 1.05], [.27, 1.53], [.3, 1.83], [.32, 2.08], [.45, .9], [.58, 1.25], [.65, 1.48], [.7, 1.7]];
  const B: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [9, 10], [10, 11], [11, 12], [13, 14], [14, 15], [15, 16], [0, 17], [17, 18], [18, 19], [19, 20], [5, 9], [9, 13], [13, 17]];
  const G = [[0, 0, 0, 0, 0], [0, 0, 1, 1, 0], [1, 0, 0, 1, 1]], WORD = ["Hello", "I love you", "Two"];
  merged(g, [cyl(1.35, 1.5, 0.18).translate(0, 0.09, 0), cyl(0.85, 1.1, 0.14).translate(0, 0.25, 0)], std(0x1e222d, 0.3, 0.85)); add(g, new T.TorusGeometry(0.97, 0.02, 8, 64).rotateX(Math.PI / 2), glow(COOL, 2.6), 0, 0.33);
  const hand = new T.Group(); hand.position.set(-0.9, 0.85, 0); hand.scale.setScalar(1.35); g.add(hand);
  const jm = glow(0xffffff, 1), bm = glow(COOL, 1.6), joints = inst(hand, new T.SphereGeometry(0.052, 16, 12), jm, 21), bones = inst(hand, new T.CylinderGeometry(0.016, 0.016, 1, 8), bm, 21);
  const sm = new T.MeshPhysicalMaterial({ color: 0x5f7fd6, roughness: 0.25, metalness: 0, transparent: true, opacity: 0.2, depthWrite: false, clearcoat: 1 });
  const skin = inst(hand, new T.CapsuleGeometry(0.135, 1, 6, 16), sm, 21);
  const frame = new T.Group(); hand.add(frame); const fm = glow(COOL, 2); for (const [x, y] of [[-1.3, -.2], [1.0, -.2], [-1.3, 2.55], [1.0, 2.55]]) { add(frame, box(0.28, 0.02, 0.02, x < 0 ? x + 0.14 : x - 0.14, y, 0.1), fm); add(frame, box(0.02, 0.28, 0.02, x, y > 0 ? y - 0.14 : y + 0.14, 0.1), fm); }
  const out = new T.Group(); out.position.set(1.95, 2.5, 0); g.add(out);
  add(out, rboxPlane(2.7, 1.75), holo({ color: 0x101a33, opacity: 0.75 })); const words = WORD.map((w) => { const l = label(w, 0.5, "#ffffff"); l.position.set(0, 0.38, 0.03); out.add(l); return l; });
  const wm = glow(VIOLET, 2.4, { side: T.DoubleSide }), wave = new Ribbon(100, 0.03, wm); wave.mesh.position.set(0, -0.38, 0.03); out.add(wave.mesh);
  const cur = J.map(() => new T.Vector3()), d = new T.Vector3(), mid = new T.Vector3();
  return { group: g, update(t, s) {
    const k = Math.floor(t / 2.8) % 3, u = (t / 2.8) % 1, from = G[(k + 2) % 3], to = G[k], e = ease(0, 0.22, u);
    J.forEach(([x, y], i) => {
      const v = cur[i].set(x, y, 0), f = i === 0 ? -1 : Math.floor((i - 1) / 4), j = (i - 1) % 4;
      if (f >= 0 && j > 0) { const c = mix(from[f], to[f], e), base = J[f * 4 + 1]; if (f === 0) v.set(mix(x, base[0] + j * 0.2, c), mix(y, base[1] + 0.3 + j * 0.06, c), c * 0.22 * j); else { const cu = [[0, 0], [0.24, 0.3], [0.02, 0.42], [-0.16, 0.24]][j]; v.set(mix(x, base[0], c), mix(y, base[1] + cu[0], c), c * cu[1]); } }
      const n = (1 - s) * 0.16; v.x += Math.sin(t * 11 + i * 3) * n * rnd(i); v.y += Math.sin(t * 13 + i * 5) * n * rnd(i + 1); v.z += Math.sin(t * 9 + i * 7) * n;
      put(joints, i, v.x, v.y, v.z);
    });
    B.forEach(([a, b], i) => { d.subVectors(cur[b], cur[a]); const l = d.length() || 0.01; mid.addVectors(cur[a], cur[b]).multiplyScalar(0.5); Q.setFromUnitVectors(UP, d.divideScalar(l)); bones.setMatrixAt(i, M.compose(mid, Q, S.set(1, l, 1))); const pal = i === 4 || i === 14 || i > 17 || i === 0; skin.setMatrixAt(i, M.compose(mid, Q, S.set(pal ? 1.5 : 1, l / 1.12, pal ? 1.2 : 1))); });
    joints.instanceMatrix.needsUpdate = bones.instanceMatrix.needsUpdate = skin.instanceMatrix.needsUpdate = true;
    bm.color.copy(HOT).lerp(COOL, s).multiplyScalar(1.9); fm.color.copy(bm.color); jm.color.setRGB(2.2, 2.3, 2.8); hand.rotation.y = Math.sin(t * 0.5) * 0.22; frame.rotation.y = -hand.rotation.y;
    const talk = ease(0.7, 1, s) * ease(0.12, 0.3, u) * (1 - ease(0.86, 1, u)); words.forEach((w, i) => ((w.material as T.MeshBasicMaterial).opacity = i === k ? ease(0.7, 1, s) * ease(0.15, 0.28, u) : 0)); out.visible = s > 0.05; out.scale.setScalar(ease(0.2, 0.6, s) || 0.001);
    wave.set((i) => { const x = i / 99; return [mix(-1.1, 1.1, x), Math.sin(x * Math.PI) * (Math.sin(x * 41 + t * 9) * 0.16 + Math.sin(x * 23 - t * 13) * 0.14) * talk]; });
  } };
}
