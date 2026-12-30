import gsap from 'gsap';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { clone as cloneModel } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// Asli textured models: public/models/. hospital.glb aap khud rakh sakte hain
const FREE = ['building', 'stall', 'ai', 'robot', 'camera', 'car'];
// har model ka apna size, taake card mein theek baithe
const SIZE = { camera: 0.88, car: 1.22, stall: 1.02, robot: 1.08, ai: 0.86, building: 1.04 };
const byCategory = (category = '') => {
  if (/health|med|hosp/i.test(category)) return 'building';
  if (/robot|industr/i.test(category)) return 'robot';
  if (/\bai\b|tech|cloud|software/i.test(category)) return 'ai';
  if (/mobil|auto|aero|transport/i.test(category)) return 'car';
  if (/media|film|photo/i.test(category)) return 'camera';
  return 'building';
};
const cache = {};
const file = (name) => new GLTFLoader().loadAsync(`/models/${name}.glb`);
const load = (name) => {
  cache[name] ||= name === 'stall' ? buildStall() : file(name);
  return cache[name];
};

// exhibition stall: deewar, board, counter, lights + asli chair aur plant models
async function buildStall() {
  const [chair, plant] = await Promise.all([file('chair'), file('plant')]);
  const stall = new THREE.Group();
  const mat = (color, roughness = 0.6, metalness = 0.1) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const block = (w, h, d, material, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    stall.add(mesh);
  };
  const navy = mat('#14213d');
  const gold = mat('#d4af37', 0.3, 0.9);
  const wood = mat('#6b3f22', 0.45);
  block(3.6, 0.08, 2.4, mat('#7d1f2b', 0.95), 0, 0, 0); // carpet
  block(3.6, 2.2, 0.08, navy, 0, 1.14, -1.16);
  [-1.76, 1.76].forEach((x) => {
    block(0.08, 2.2, 0.9, navy, x, 1.14, -0.75);
    block(0.07, 2.3, 0.07, gold, x, 1.19, 1.12);
  });
  block(3.6, 0.42, 0.1, navy, 0, 2.45, 1.12);
  block(3.6, 0.05, 0.14, gold, 0, 2.22, 1.12);
  block(1.05, 0.72, 0.45, wood, -0.95, 0.4, 0.65); // counter
  block(1.15, 0.06, 0.52, gold, -0.95, 0.79, 0.65);
  [-1.1, 0, 1.1].forEach((x) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 12), new THREE.MeshBasicMaterial({ color: '#fff1c2' }));
    bulb.position.set(x, 2.15, 1.12);
    stall.add(bulb);
  });

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f5d78a';
  ctx.font = 'bold 88px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('EXHIBITION', 512, 68);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
  [[2.45, 1.18, 2.8], [1.65, -1.11, 2.8]].forEach(([y, z, w]) => {
    const board = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 8), sign);
    board.position.set(0, y, z);
    stall.add(board);
  });

  // furniture ko ek tay unchai par farsh par rakho
  const place = (gltf, height, x, z, turn) => {
    const item = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(item);
    item.scale.multiplyScalar(height / (box.max.y - box.min.y));
    item.rotation.y = turn;
    const fitted = new THREE.Box3().setFromObject(item);
    const center = fitted.getCenter(new THREE.Vector3());
    item.position.set(x - center.x, 0.04 - fitted.min.y, z - center.z);
    stall.add(item);
  };
  place(chair, 1.05, 0.55, 0.15, -0.5);
  place(plant, 1.15, 1.35, -0.55, 0);
  return { scene: stall, animations: [] };
}

// category wala model; wo pehle lag chuka ho to koi aur
export function modelsFor(events) {
  const used = new Set();
  return events.map((event, i) => {
    let kind = byCategory(event.category);
    if (used.has(kind)) kind = FREE.find((k) => !used.has(k)) || FREE[i % FREE.length];
    used.add(kind);
    return kind;
  });
}

export default function Model3D({ kind, turns }) {
  const host = useRef(null);
  const target = useRef(0);
  target.current = turns * Math.PI * 2;
  const [near, setNear] = useState(false);

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '100px' });
    watch.observe(host.current);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return undefined;
    const el = host.current;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined;
    }
    let alive = true;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    // studio jaisi roshni aur reflections
    const room = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = room.texture;
    const sun = new THREE.DirectionalLight('#ffffff', 1.5);
    sun.position.set(3, 4, 5);
    scene.add(sun);
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.z = 8;
    const model = new THREE.Group();
    scene.add(model);

    let mixer = null;
    load(kind)
      .catch(() => load('building')) // file na ho (jaise hospital.glb) to building
      .then((gltf) => {
        if (!alive) return;
        const object = cloneModel(gltf.scene);
        if (gltf.animations.length) {
          mixer = new THREE.AnimationMixer(object);
          mixer.clipAction(gltf.animations[0]).play();
        }
        // har model ko beech mein aur ek jaise size par lao
        // animated model (robot) ko uski asli pose mein naapo
        mixer?.update(0);
        object.updateMatrixWorld(true);
        const bounds = new THREE.Box3().setFromObject(object, true);
        const sphere = bounds.getBoundingSphere(new THREE.Sphere());
        const fit = (2 / sphere.radius) * (SIZE[kind] || 1);
        object.scale.multiplyScalar(fit);
        object.position.sub(sphere.center.multiplyScalar(fit));
        model.add(object);
      })
      .catch((error) => console.warn('3D model load nahi hua:', kind, error.message));

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const sizeWatch = new ResizeObserver(resize);
    sizeWatch.observe(el);
    let visible = false;
    const viewWatch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    viewWatch.observe(el);

    let spin = target.current;
    let pop = 0; // 0 = background ke andar, 1 = bahar
    let speed = 0;
    const tick = (time) => {
      if (!visible) { pop = 0; speed = 0; return; }
      const box = el.getBoundingClientRect();
      const goal = box.top < window.innerHeight * 0.65 ? 1 : 0;
      speed = (speed + (goal - pop) * 0.09) * 0.8;
      pop += speed;
      const travel = (window.innerHeight / 2 - (box.top + box.height / 2)) / window.innerHeight;
      spin += (target.current - spin) * 0.07;
      model.scale.setScalar(Math.max(pop, 0.001));
      model.position.set(0, (1 - pop) * -1.5 + Math.sin(time * 1.5) * 0.1, (pop - 1) * 4 + 0.3);
      model.rotation.set(0.28 + travel * 0.5, spin + travel * 2 + Math.sin(time * 0.6) * 0.5 - 0.3, -0.1);
      mixer?.update(gsap.ticker.deltaRatio() / 60);
      renderer.render(scene, camera);
    };
    gsap.ticker.add(tick);

    return () => {
      alive = false;
      gsap.ticker.remove(tick);
      sizeWatch.disconnect();
      viewWatch.disconnect();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [kind, near]);

  return <div ref={host} className="h-full w-full" />;
}