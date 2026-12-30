import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
// ฉากไฟสตูดิโอสำหรับสะท้อนบนโลหะ
function studio(r) {
  const s = new T.Scene(), g = new T.SphereGeometry(10, 32, 16);
  s.add(new T.Mesh(g, new T.ShaderMaterial({side: T.BackSide, vertexShader: "varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 p;void main(){float h=p.y*.5+.5;vec3 c=mix(vec3(.3,.25,.27),vec3(.85,.8,.82),smoothstep(.1,.95,h));float f=pow(max(p.z,0.),3.);c+=f*(.95+1.5*p.y-1.1*p.x);gl_FragColor=vec4(max(c,vec3(.1)),1.);}"})));
  const pan = (x, y, z, w, h, e, c = 0xffffff) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(c).multiplyScalar(e), side: T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  pan(-4, 5, 5, 4, 3, 7); pan(6, 1.5, 3, 1.2, 6, 6, 0xfff0e4); pan(-6, -1, 2, 1, 6, 4, 0xffdfe8); pan(0, -5, 4, 6, 1, 2.5); pan(1.5, 6, -3, 6, 1.2, 5); pan(3, 3, 7, .7, 3, 6);
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .015).texture; p.dispose(); return t;
}
let R = null;
export async function show(box, urls, {locked = false, calm = false, metal = null, rough = .2, enamel = null, soft = false} = {}) {
  if (!R) {
    const r = new T.WebGLRenderer({antialias: true, alpha: true}); r.setPixelRatio(Math.min(2, devicePixelRatio)); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05;
    const sc = new T.Scene(); sc.environment = studio(r);
    const k = new T.DirectionalLight(0xffffff, 1.6); k.position.set(-2, 3, 4); sc.add(k);
    R = {r, sc, cam: new T.PerspectiveCamera(26, 1, .1, 50), piv: new T.Group(), ld: new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)}; R.cam.position.z = 5.75; sc.add(R.piv);
    const c = r.domElement; let d = null; R.st = {y: 0, x: 0, vy: 0, vx: 0};
    c.addEventListener("pointerdown", e => { d = {x: e.clientX, y: e.clientY, m: 0}; R.drag = true; R.intro = 0; R.st.vy = R.st.vx = 0; c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", e => { if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY; d.m += Math.abs(dx) + Math.abs(dy); R.st.y += dx * .012; R.st.x = Math.max(-1, Math.min(1, R.st.x + dy * .009)); R.st.vy = dx * .7; R.st.vx = 0; R.last = performance.now(); });
    const up = () => { if (!d) return; if (d.m < 6) R.st.vy = 11; else if (performance.now() - R.last > 80) R.st.vy = 0; d = null; R.drag = false; };
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
  }
  const {r, sc, cam, piv, st} = R; stop();
  const tk = R.tk = {}; piv.clear(); box.appendChild(r.domElement);
  const g = {scene: new T.Group()}; for (const p of await Promise.all(urls.map(u => R.ld.loadAsync(u)))) g.scene.add(p.scene);
  if (R.tk !== tk) return;
  g.scene.traverse(o => { if (!o.isMesh) return; const m = o.material;
    if (metal && m.name.startsWith("metal")) { m.color.set(metal); m.roughness = rough; }
    if (enamel && m.name.startsWith("enamel")) m.color.set(enamel);
    m.envMapIntensity = m.metalness > .5 ? 1.25 : .8;
    if (locked) { const mt = m.metalness > .5; m.clearcoat = 0; if (m.map) m.onBeforeCompile = h => { h.fragmentShader = h.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.rgb = vec3(mix(dot(diffuseColor.rgb, vec3(.3,.6,.1)), .55, .35));"); }; m.color.set(mt ? 0xa8989f : m.name.startsWith("pic") ? 0xf3e6ec : m.name.startsWith("plate") ? 0x8d7f86 : 0xd9ccd2); m.roughness = mt ? .42 : .7; m.needsUpdate = true; } });
  piv.add(g.scene);
  const fit = () => { const w = box.clientWidth, h = box.clientHeight; if (w && h) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } };
  fit(); R.ro = new ResizeObserver(fit); R.ro.observe(box);
  const tn = soft ? 2 : 4; Object.assign(st, {y: calm ? -.35 : -.35 - Math.PI * tn, x: .12, vy: 0, vx: 0}); R.intro = calm ? 0 : 1; const y0 = st.y; let t0 = performance.now(), pt = t0;
  const loop = n => {
    if (R.tk !== tk) return; R.raf = requestAnimationFrame(loop);
    const dt = Math.min(.05, (n - pt) / 1000); pt = n;
    if (R.intro) { const k = Math.min(1, (n - t0) / (soft ? 1100 : 1700)); st.y = y0 + Math.PI * tn * (1 - Math.pow(1 - k, 3)); if (k >= 1) { R.intro = 0; st.vy = .5; } }
    else if (!R.drag) { const idle = calm ? 0 : .5; st.y += st.vy * dt; st.vy += (idle - st.vy) * Math.min(1, dt * 1.5); st.x += (.12 - st.x) * Math.min(1, dt * 2.2); }
    piv.rotation.set(st.x, st.y, 0); r.render(sc, cam);
  };
  loop(t0);
}
export function stop() { if (!R) return; R.tk = null; cancelAnimationFrame(R.raf); if (R.ro) R.ro.disconnect(); R.piv.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); R.piv.clear(); }
