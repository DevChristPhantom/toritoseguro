// Torito 3D de diseño propio, modelado en Blender (../modelo/torito.py -> torito.glb).
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const escena = document.getElementById("escena");
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

renderer.toneMapping = THREE.ACESFilmicToneMapping;
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const sol = new THREE.DirectionalLight(0xffffff, 1.4);
sol.position.set(4, 7, 6);
sol.castShadow = true;
sol.shadow.mapSize.set(1024, 1024);
Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
sol.shadow.radius = 6;
scene.add(sol);

const torito = new THREE.Group();
const ruedas = [];
const gltf = await new GLTFLoader().loadAsync(new URL("./torito.glb", import.meta.url).href);
gltf.scene.scale.setScalar(1.75);
gltf.scene.traverse(o => {
  if (o.isMesh) o.castShadow = o.receiveShadow = true;
  if (o.name.startsWith("rueda_") && !o.parent.name.startsWith("rueda_")) ruedas.push(o);
});
torito.add(gltf.scene);

const giro = new THREE.Group();
const rebote = new THREE.Group();
torito.position.set(0, 0, 0);
rebote.add(torito); giro.add(rebote); scene.add(giro);

const suelo = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.22 }));
suelo.rotation.x = -Math.PI / 2;
suelo.receiveShadow = true;
scene.add(suelo);

const BASE = -0.82;
let girado = BASE, destino = BASE, arrastrando = false, xPrevio = 0, recorrido = 0, bocina = -9, visible = true, inicio = 0;

function medir() {
  const w = escena.clientWidth, h = escena.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // aleja la cámara hasta que el torito quepa a lo ancho y a lo alto
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const d = Math.max(2.55 / (t * camera.aspect), 2.35 / t);
  camera.position.set(0, 1.75 + d * 0.2, d);
  camera.lookAt(0, 1.65, 0);
  camera.updateProjectionMatrix();
}

escena.appendChild(renderer.domElement);
escena.classList.add("lista");
new ResizeObserver(medir).observe(escena);
new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(escena);

escena.addEventListener("pointerdown", e => { arrastrando = true; xPrevio = e.clientX; recorrido = 0; escena.setPointerCapture(e.pointerId); });
escena.addEventListener("pointermove", e => {
  if (!arrastrando) return;
  destino += (e.clientX - xPrevio) * 0.012;
  recorrido += Math.abs(e.clientX - xPrevio);
  xPrevio = e.clientX;
});
escena.addEventListener("pointerup", () => { arrastrando = false; if (recorrido < 6) tocar(); });
escena.addEventListener("pointercancel", () => (arrastrando = false));

const reloj = new THREE.Clock();
reloj.start();
inicio = reloj.getElapsedTime();
function tocar() {
  bocina = reloj.getElapsedTime();
  const aviso = document.getElementById("pip");
  aviso.classList.remove("suena"); void aviso.offsetWidth; aviso.classList.add("suena");
}
// la encuesta avisa cada avance con este evento
addEventListener("torito:salto", () => (bocina = reloj.getElapsedTime()));

renderer.setAnimationLoop(() => {
  if (!visible || document.hidden) return;
  const t = reloj.getElapsedTime();
  girado += (destino - girado) * 0.12;
  if (quieto) {
    giro.rotation.y = girado;
  } else {
    // entrada: llega rodando y frena
    const k = 1 - Math.pow(1 - Math.min((t - inicio) / 1.6, 1), 4);
    giro.position.x = (1 - k) * -9;
    giro.rotation.y = girado + (1 - k) * 0.82;
    const s = t - bocina;
    rebote.position.y = s < 0.6 ? Math.abs(Math.sin(s * 10)) * 0.22 * (1 - s / 0.6) : Math.sin(t * 13) * 0.008;
    ruedas.forEach(r => (r.rotation.z = -(giro.position.x / 0.45) - (k < 1 ? 0 : t * 5)));
  }
  renderer.render(scene, camera);
});
