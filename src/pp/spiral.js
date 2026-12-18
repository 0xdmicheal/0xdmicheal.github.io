// Spiral of project cards (three.js).
// The layout numbers below are the reference site's own (pacomepertant.com): card size, radius,
// angle and height per card, camera, the sideways bow and the scroll feel. The code is ours.
// Scroll or drag turns it, and it keeps drifting slowly the way it was last pushed.
import * as THREE from "three";

const CARD_W = 1.7;
const CARD_H = 1.0;
const RADIUS = 2; // distance of each card from the axis
const STEP_ANGLE = 0.85; // radians between two cards
const STEP_RISE = 0.5; // height between two cards
const DROP = 0.8; // the whole column sits this much below the middle
const BULGE = 0.2; // each card swells outwards in its middle
const BOW = 0.1; // sideways shift on screen = height² × BOW (the bent-tube shape)
const WHEEL = 0.00015; // wheel delta → turning speed
const MAX_SPEED = 2;
const IDLE_SPEED = 0.002; // cards per frame it keeps turning when left alone
const EASE = 0.1;
const CAMERA_Z = 8;

const VERT = /* glsl */ `
  uniform float uSpeed;
  varying vec2 vUv;
  const float PI = 3.14159265359;
  void main() {
    vUv = uv;
    float height = (modelMatrix * vec4(position, 1.0)).y;
    vec3 p = position;
    p.z = sin(uv.x * PI) * ${BULGE.toFixed(3)};
    vec4 view = viewMatrix * modelMatrix * vec4(p, 1.0);
    // Shifted on screen, not in the scene: this is what bends the column like a bow.
    view.x += height * height * ${BOW.toFixed(3)};
    // While it turns fast, the cards belly out sideways.
    view.x += sin(uv.y * PI) * uSpeed * 2.0;
    gl_Position = projectionMatrix * view;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform sampler2D map;
  uniform vec2 uCard;
  uniform vec2 uImage;
  uniform float uDim;     // hover: sinks towards black
  uniform float uZoom;
  uniform float uReveal;  // 0 hidden .. 1 fully shown
  varying vec2 vUv;

  float roundedBox(vec2 uv, vec2 size, float radius) {
    vec2 d = abs(uv - 0.5) - size * 0.5 + radius;
    return length(max(d, 0.0)) - radius;
  }

  void main() {
    // Fill the card with the picture, cropping the longer side.
    float card = uCard.x / uCard.y;
    float image = uImage.x / uImage.y;
    vec2 fit = vec2(min(card / image, 1.0), min(image / card, 1.0));
    vec2 uv = (vUv - 0.5) * fit + 0.5;

    vec3 color;
    if (gl_FrontFacing) {
      color = texture2D(map, (uv - 0.5) / uZoom + 0.5).rgb;
      color = mix(color, vec3(0.0), uDim);
    } else {
      // Seen from behind (the far side of the turn): out of focus.
      float o = 40.0 / 1024.0;
      color = texture2D(map, uv).rgb * 4.0;
      color += (texture2D(map, uv + vec2(o, 0.0)).rgb + texture2D(map, uv - vec2(o, 0.0)).rgb
        + texture2D(map, uv + vec2(0.0, o)).rgb + texture2D(map, uv - vec2(0.0, o)).rgb) * 2.0;
      color += texture2D(map, uv + vec2(o, o)).rgb + texture2D(map, uv - vec2(o, o)).rgb
        + texture2D(map, uv + vec2(o, -o)).rgb + texture2D(map, uv - vec2(o, -o)).rgb;
      color /= 16.0;
    }

    float reveal = clamp(uReveal, 0.0, 1.0);
    float sdf = roundedBox(vUv, vec2(reveal), 0.05 * reveal);
    float alpha = (1.0 - smoothstep(0.0, 0.002, sdf)) * smoothstep(0.1, 1.0, uReveal);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

export function createSpiral(canvas, projects, { onHover, onOpen }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA_Z);

  const geometry = new THREE.PlaneGeometry(1, 1, 8, 8);
  const loader = new THREE.TextureLoader();
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = projects.map((p) => {
    const t = loader.load(p.image, (tex) => {
      tex.userData.size.set(tex.image.width, tex.image.height);
    });
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = maxAniso;
    t.userData.size = new THREE.Vector2(CARD_W, CARD_H);
    return t;
  });

  // The list runs twice round, so the column is full above and below.
  const total = projects.length * 2;
  const centre = Math.floor(total / 2);
  const cards = [];
  for (let i = 0; i < total; i++) {
    const texture = textures[i % projects.length];
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      side: THREE.DoubleSide,
      uniforms: {
        map: { value: texture },
        uCard: { value: new THREE.Vector2(CARD_W, CARD_H) },
        uImage: { value: texture.userData.size },
        uDim: { value: 0 },
        uZoom: { value: 1 },
        uReveal: { value: 0 },
        uSpeed: { value: 0 },
      },
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(CARD_W, CARD_H, 1);
    mesh.userData = { index: i, project: projects[i % projects.length], hover: 0, hidden: 1, shown: false };
    scene.add(mesh);
    cards.push(mesh);
    // Cards arrive a few at a time.
    setTimeout(() => {
      mesh.userData.shown = true;
    }, (i % 4) * 50);
  }

  const state = {
    scroll: 0,
    speed: 0,
    targetSpeed: 0,
    dir: 1,
    pointer: new THREE.Vector2(0, 0),
    inside: false,
    hovered: null,
    dragging: false,
    dragMoved: 0,
    lastX: 0,
    lastY: 0,
    running: true,
  };

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < 900 ? 45 : 35;
    camera.updateProjectionMatrix();
  }

  const raycaster = new THREE.Raycaster();
  const normal = new THREE.Vector3();
  function pick() {
    if (!state.inside) return null;
    raycaster.setFromCamera(state.pointer, camera);
    const hit = raycaster.intersectObjects(cards, false)[0];
    if (!hit || hit.object.userData.hidden > 0.01) return null;
    // Only a card showing its front counts.
    normal.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
    return normal.dot(raycaster.ray.direction) < 0 ? hit.object : null;
  }

  function layout(ms) {
    for (const mesh of cards) {
      const d = mesh.userData;
      const hoverRate = 1 - Math.pow(1 - (mesh === state.hovered ? 0.09 : 0.07), ms * 0.2);
      d.hover += ((mesh === state.hovered ? 1 : 0) - d.hover) * hoverRate;
      d.hidden += ((d.shown ? 0 : 1) - d.hidden) * (1 - Math.pow(0.95, ms * 0.15));

      let k = d.index - state.scroll;
      k = ((k % total) + total) % total;
      k -= centre;
      // Entering cards come down from above and move out from the axis.
      const y = k * STEP_RISE - DROP + d.hidden * 1.5;
      const r = RADIUS * (1 - d.hidden / 2);
      const angle = k * STEP_ANGLE;
      mesh.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      mesh.rotation.y = -angle + Math.PI / 2;

      const u = mesh.material.uniforms;
      u.uDim.value = 0.55 * d.hover;
      u.uZoom.value = 1 + 0.05 * d.hover;
      u.uReveal.value = (1 - d.hover * 0.05) * (1 - d.hidden);
      u.uSpeed.value = state.speed;
    }
  }

  let last = performance.now();
  let raf = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!state.running) return;
    const ms = Math.min(50, now - last);
    last = now;
    const f = ms / (1000 / 60); // the feel was tuned per frame at 60 fps

    state.speed += (state.targetSpeed - state.speed) * (1 - Math.pow(1 - EASE, f));
    state.scroll += state.speed * f;
    // Left alone, it keeps turning slowly the way it was last pushed.
    if (Math.abs(state.targetSpeed) < IDLE_SPEED) state.targetSpeed = state.dir * IDLE_SPEED;
    state.targetSpeed *= Math.pow(0.9, f);

    layout(ms);

    const hit = state.dragging ? null : pick();
    if (hit !== state.hovered) {
      state.hovered = hit;
      canvas.style.cursor = hit ? "pointer" : "default";
      onHover?.(hit ? hit.userData.project : null);
    }
    renderer.render(scene, camera);
  }

  function push(amount) {
    if (!amount) return;
    state.targetSpeed = THREE.MathUtils.clamp(state.targetSpeed + amount, -MAX_SPEED, MAX_SPEED);
    state.dir = amount > 0 ? 1 : -1;
  }
  function setPointer(e) {
    const r = canvas.getBoundingClientRect();
    state.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    state.inside = true;
  }
  function onWheel(e) {
    push(e.deltaY * WHEEL);
  }
  function onDown(e) {
    state.dragging = true;
    state.dragMoved = 0;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    setPointer(e);
    canvas.setPointerCapture?.(e.pointerId);
  }
  function onMove(e) {
    setPointer(e);
    if (!state.dragging) return;
    const dx = e.clientX - state.lastX;
    const dy = e.clientY - state.lastY;
    state.lastX = e.clientX;
    state.lastY = e.clientY;
    state.dragMoved += Math.abs(dx) + Math.abs(dy);
    if (state.dragMoved > 8) push((dx + dy) * 0.0015);
  }
  function onUp(e) {
    if (!state.dragging) return;
    state.dragging = false;
    canvas.releasePointerCapture?.(e.pointerId);
    if (state.dragMoved <= 8) {
      setPointer(e);
      const hit = pick();
      if (hit) onOpen?.(hit.userData.project);
    }
    if (e.pointerType !== "mouse") state.inside = false;
  }
  function onLeave() {
    state.inside = false;
  }
  function onKey(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") push(0.03);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") push(-0.03);
  }
  // If the browser ever drops the context, hide the canvas until it comes back.
  function onLost(e) {
    e.preventDefault();
    canvas.style.visibility = "hidden";
  }
  function onRestored() {
    canvas.style.visibility = "";
  }

  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  canvas.addEventListener("wheel", onWheel, { passive: true });
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  window.addEventListener("keydown", onKey);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  raf = requestAnimationFrame(frame);

  return {
    setRunning(v) {
      state.running = v;
      last = performance.now();
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("keydown", onKey);
      geometry.dispose();
      cards.forEach((m) => m.material.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
    },
  };
}
