import {
  AmbientLight, CanvasTexture, CylinderGeometry, DirectionalLight, Group, MathUtils, Mesh,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, WebGLRenderer,
} from "three";
import { STLLoader } from "three/addons/loaders/STLLoader.js";

export type Viewer = {
  scroll: (progress: number, interactive: boolean, reduced: boolean) => void;
  explode: (open: boolean) => void;
  turn: (direction: number) => void;
  reset: () => void;
  dispose: () => void;
};

export async function createViewer(host: HTMLDivElement, onContextLost: () => void): Promise<Viewer> {
  const loader = new STLLoader();
  const [base, lid] = await Promise.all([
    loader.loadAsync("/models/base.stl"),
    loader.loadAsync("/models/lid.stl"),
  ]);

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true });
  } catch (error) {
    base.dispose();
    lid.dispose();
    throw error;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.append(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 1, 1200);
  const model = new Group();
  const cover = new Group();
  scene.add(model);
  model.add(cover);

  // The maker's lid STL is flipped for printing. Undo the export transform before centering.
  lid.rotateX(Math.PI);
  lid.translate(0, 65, 32);
  for (const geometry of [base, lid]) geometry.translate(-53, -32.5, -16);

  const graphite = new MeshStandardMaterial({ color: "#333432", roughness: 0.72 });
  const yellow = new MeshStandardMaterial({ color: "#f4c42e", roughness: 0.56, metalness: 0.08 });
  const lensRing = new MeshStandardMaterial({ color: "#242725", roughness: 0.34 });
  const optic = new MeshStandardMaterial({ color: "#26383f", roughness: 0.16, metalness: 0.25 });
  const led = new MeshStandardMaterial({ color: "#b6b9ac", roughness: 0.52 });
  model.add(new Mesh(base, graphite));
  cover.add(new Mesh(lid, yellow));

  function addFrontDisc(x: number, y: number, z: number, radius: number, height: number, material: MeshStandardMaterial) {
    const geometry = new CylinderGeometry(radius, radius, height, 36);
    geometry.rotateX(Math.PI / 2);
    const disc = new Mesh(geometry, material);
    disc.position.set(x - 53, y - 32.5, z - 16);
    cover.add(disc);
  }

  // Visible optics follow the placement and dimensions in the supplied CAD build macro.
  addFrontDisc(40, 52.8, 27.225, 3.475, 8.65, lensRing);
  addFrontDisc(40, 52.8, 31.61, 2.63, 0.12, optic);
  for (const x of [19, 61]) addFrontDisc(x, 52, 30.6, 2.44, 1, led);

  const wordmark = document.createElement("canvas");
  wordmark.width = 512;
  wordmark.height = 128;
  const ink = wordmark.getContext("2d");
  if (ink) {
    ink.fillStyle = "#252319";
    ink.font = "600 90px system-ui";
    ink.textBaseline = "middle";
    ink.fillText("Preserva", 5, 64);
    const texture = new CanvasTexture(wordmark);
    const print = new Mesh(
      new PlaneGeometry(29, 7.25),
      new MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.95, depthWrite: false }),
    );
    print.position.set(-22, -16, 16.04);
    cover.add(print);
  }

  scene.add(new AmbientLight(0xf4f3ee, 1.5));
  function light(color: number, intensity: number, x: number, y: number, z: number) {
    const source = new DirectionalLight(color, intensity);
    source.position.set(x, y, z);
    scene.add(source);
  }
  light(0xfff4db, 2.0, -90, 110, 110);
  light(0xdde8ff, 1.45, 80, 16, -75);
  light(0xffffff, 0.5, 30, -65, 45);

  let frame = 0;
  let rotateX = 0;
  let rotateY = 0;
  let separation = 0;
  let cameraDistance = 176;
  let progress = 0;
  let enabled = false;
  let reduced = false;
  let open = false;
  let lost = false;
  let drag: { id: number; x: number; y: number } | null = null;

  function draw() {
    frame = 0;
    if (lost) return;
    const spin = progress <= 0.9 ? MathUtils.smoothstep(progress, 0, 0.9) : 1;
    const x = reduced ? 0.27 : 0.36 - Math.sin(spin * Math.PI) * 0.48 - spin * 0.09;
    const y = reduced ? -0.48 : -0.36 + spin * (2 * Math.PI - 0.12);
    const roll = reduced ? -0.09 : -0.19 + spin * 0.1;
    model.rotation.set(x + (enabled ? rotateX : 0), y + (enabled ? rotateY : 0), roll);
    const target = open && enabled ? 1 : 0;
    separation = reduced ? target : MathUtils.lerp(separation, target, 0.19);
    if (Math.abs(separation - target) < 0.002) separation = target;
    cover.position.set(-12 * separation, 19 * separation, 28 * separation);
    model.position.set(6 * separation, -8 * separation, 0);
    camera.position.z = cameraDistance + 31 * separation;
    renderer.render(scene, camera);
    if (separation !== target) schedule();
  }

  function schedule() {
    if (!frame && !lost) frame = requestAnimationFrame(draw);
  }

  function size() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    camera.aspect = width / height;
    cameraDistance = 176 * Math.max(1, 1.4 / camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    schedule();
  }

  function down(event: PointerEvent) {
    if (!enabled || (event.pointerType === "mouse" && event.button !== 0)) return;
    host.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function move(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId || !enabled) return;
    rotateY += (event.clientX - drag.x) * 0.012;
    rotateX = MathUtils.clamp(rotateX + (event.clientY - drag.y) * 0.012, -1.35, 1.35);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    schedule();
  }

  function stop(event: PointerEvent) {
    if (drag?.id === event.pointerId) drag = null;
  }

  function contextLost() {
    lost = true;
    onContextLost();
  }

  const resize = new ResizeObserver(size);
  resize.observe(host);
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerup", stop);
  host.addEventListener("lostpointercapture", stop);
  renderer.domElement.addEventListener("webglcontextlost", contextLost);
  size();
  draw();

  return {
    scroll(next, interactive, reduceMotion) {
      progress = next;
      enabled = interactive;
      reduced = reduceMotion;
      schedule();
    },
    explode(value) {
      open = value;
      schedule();
    },
    turn(direction) {
      rotateY += direction * Math.PI / 6;
      schedule();
    },
    reset() {
      rotateX = 0;
      rotateY = 0;
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", stop);
      host.removeEventListener("lostpointercapture", stop);
      renderer.domElement.removeEventListener("webglcontextlost", contextLost);
      const materials = new Set<MeshStandardMaterial>();
      scene.traverse((item) => {
        if (item instanceof Mesh) {
          item.geometry.dispose();
          materials.add(item.material);
        }
      });
      for (const material of materials) {
        material.map?.dispose();
        material.dispose();
      }
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
