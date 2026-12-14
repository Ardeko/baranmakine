"use client";

import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import * as THREE from "three";

/**
 * Altın şarnel — gerçek zamanlı WebGL sahnesi.
 * Yassı bir altın şerit, çelik malafa üzerine helis biçiminde sarılmıştır (şarnel sarma makinesinin işi).
 * Kaydırma ilerledikçe: sarım kameraya döner (bilezik görünümü), malafa geri çekilir → içi boş form.
 */

const P = {
  radius: 1,
  width: 0.36,
  thickness: 0.05,
  pitch: 0.44,
  turns: 5.82, // kuyruk aşağı-öne doğru çıksın diye kesirli
  tail: 5.6,
  segPerTurn: 156,
  edgeSeg: 7,
};

function buildStripGeometry() {
  const { radius: R, width: W, thickness: T, pitch: PITCH, turns: N, tail: L, segPerTurn, edgeSeg } = P;
  const r = T / 2;
  const a = W / 2 - r;

  // Yuvarlatılmış kenarlı (stadyum) şerit kesiti
  const prof: { x: number; y: number; nx: number; ny: number }[] = [];
  for (let k = 0; k <= edgeSeg; k++) {
    const f = -Math.PI / 2 + (k / edgeSeg) * Math.PI;
    prof.push({ x: a + r * Math.cos(f), y: r * Math.sin(f), nx: Math.cos(f), ny: Math.sin(f) });
  }
  for (let k = 0; k <= edgeSeg; k++) {
    const f = Math.PI / 2 + (k / edgeSeg) * Math.PI;
    prof.push({ x: -a + r * Math.cos(f), y: r * Math.sin(f), nx: Math.cos(f), ny: Math.sin(f) });
  }
  const pc = prof.length;

  type Frame = { c: THREE.Vector3; t: THREE.Vector3; n: THREE.Vector3; b: THREE.Vector3 };
  const frames: Frame[] = [];
  const total = Math.PI * 2 * N;
  const coilSamples = Math.ceil(N * segPerTurn);
  const yOff = (-N * PITCH) / 2;
  for (let i = 0; i <= coilSamples; i++) {
    const th = (i / coilSamples) * total;
    const c = new THREE.Vector3(R * Math.cos(th), yOff + (PITCH * th) / (2 * Math.PI), R * Math.sin(th));
    const n = new THREE.Vector3(Math.cos(th), 0, Math.sin(th));
    const t = new THREE.Vector3(-R * Math.sin(th), PITCH / (2 * Math.PI), R * Math.cos(th)).normalize();
    const b = new THREE.Vector3().crossVectors(t, n).normalize();
    frames.push({ c, t, n, b });
  }
  // Kuyruk: son teğet boyunca açılan düz şerit
  const last = frames[frames.length - 1];
  const tailSamples = 192;
  for (let j = 1; j <= tailSamples; j++) {
    const s = (j / tailSamples) * L;
    frames.push({ c: last.c.clone().addScaledVector(last.t, s), t: last.t, n: last.n, b: last.b });
  }

  const segs = frames.length;
  const capVerts = (pc + 1) * 2;
  const pos = new Float32Array((segs * pc + capVerts) * 3);
  const nor = new Float32Array((segs * pc + capVerts) * 3);
  const uv = new Float32Array((segs * pc + capVerts) * 2);
  const idx: number[] = [];

  let v = 0;
  for (let i = 0; i < segs; i++) {
    const f = frames[i];
    for (let k = 0; k < pc; k++) {
      const p = prof[k];
      pos[v * 3] = f.c.x + f.b.x * p.x + f.n.x * p.y;
      pos[v * 3 + 1] = f.c.y + f.b.y * p.x + f.n.y * p.y;
      pos[v * 3 + 2] = f.c.z + f.b.z * p.x + f.n.z * p.y;
      uv[v * 2] = i / segPerTurn;
      uv[v * 2 + 1] = p.x / W + .5;
      nor[v * 3] = f.b.x * p.nx + f.n.x * p.ny;
      nor[v * 3 + 1] = f.b.y * p.nx + f.n.y * p.ny;
      nor[v * 3 + 2] = f.b.z * p.nx + f.n.z * p.ny;
      v++;
    }
  }
  for (let i = 0; i < segs - 1; i++) {
    for (let k = 0; k < pc; k++) {
      const k2 = (k + 1) % pc;
      const A = i * pc + k;
      const B = (i + 1) * pc + k;
      const C = (i + 1) * pc + k2;
      const D = i * pc + k2;
      idx.push(A, B, D, B, C, D);
    }
  }
  // Uç kapakları
  const cap = (f: Frame, sign: number) => {
    const center = v;
    pos[v * 3] = f.c.x;
    pos[v * 3 + 1] = f.c.y;
    pos[v * 3 + 2] = f.c.z;
    nor[v * 3] = f.t.x * sign;
    nor[v * 3 + 1] = f.t.y * sign;
    nor[v * 3 + 2] = f.t.z * sign;
    v++;
    const start = v;
    for (let k = 0; k < pc; k++) {
      const p = prof[k];
      pos[v * 3] = f.c.x + f.b.x * p.x + f.n.x * p.y;
      pos[v * 3 + 1] = f.c.y + f.b.y * p.x + f.n.y * p.y;
      pos[v * 3 + 2] = f.c.z + f.b.z * p.x + f.n.z * p.y;
      nor[v * 3] = f.t.x * sign;
      nor[v * 3 + 1] = f.t.y * sign;
      nor[v * 3 + 2] = f.t.z * sign;
      v++;
    }
    for (let k = 0; k < pc; k++) {
      const a1 = start + k;
      const a2 = start + ((k + 1) % pc);
      if (sign > 0) idx.push(center, a1, a2);
      else idx.push(center, a2, a1);
    }
  };
  cap(frames[0], -1);
  cap(frames[segs - 1], 1);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(idx);
  // Sarım boyunca görünür üçgen aralığı. Şerit malafaya teğet kalır.
  g.userData.coilSamples = coilSamples;
  g.userData.tailSamples = tailSamples;
  g.userData.indicesPerSample = pc * 6;
  g.computeBoundingSphere();
  return g;
}

function buildMandrelGeometry() {
  const R0 = P.radius - P.thickness / 2 - 0.006;
  const h = (P.turns * P.pitch) / 2 + 0.8;
  const c = 0.05;
  const pts = [
    new THREE.Vector2(0.0001, -h),
    new THREE.Vector2(R0 - c, -h),
    new THREE.Vector2(R0, -h + c),
    new THREE.Vector2(R0, h - c),
    new THREE.Vector2(R0 - c, h),
    new THREE.Vector2(0.0001, h),
  ];
  const g = new THREE.LatheGeometry(pts, 160);
  const uv = g.getAttribute("uv");
  // Merkezden dışa uzanan yüzeylerde de tornanın dairesel izleri okunur.
  const bands = [0, .21, .22, .78, .79, 1];
  for (let i = 0; i < uv.count; i++) uv.setY(i, bands[i % bands.length]);
  return g;
}

/** Yumuşak kutu ışıklı stüdyo — yalnızca yansıma ortamı için */
function buildStudio() {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(40, 40, 40), new THREE.MeshBasicMaterial({ color: 0x13151a, side: THREE.BackSide })));
  const box = (w: number, h: number, x: number, y: number, z: number, intensity: number, color = 0xffffff) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  box(12, 5, -7, 8, 7, 3.4); // ana ışık: sol üst ön
  box(3, 14, 10, 0.5, 3, 2.2); // sağ şerit ışık
  box(16, 2.2, 0, -9, 5, 0.7); // zemin sekmesi
  box(8, 8, 2, 7, -10, 1.6, 0xffe1b5); // sıcak arka ışık
  box(2, 10, -11, -1, -2, 1.1); // sol kenar ışığı
  box(26, 26, 0, 14, 0, 0.22); // geniş tavan dolgusu — saf siyah yansımaları yumuşatır
  box(22, 10, 0, 0, 14, 0.16, 0xfff1dc); // kamera arkası yumuşak dolgu
  return s;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

/** U boyunca uzanan ince fırça izleri. Mip seviyeleri uzakta titreşimi önler. */
function brushedMap() {
  const w = 64, h = 1024;
  const bytes = new Uint8Array(w * h * 4);
  let seed = 984;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let y = 0; y < h; y++) {
    const line = 154 + random() * 76;
    for (let x = 0; x < w; x++) {
      const i = (w * y + x) * 4;
      bytes[i] = bytes[i+1] = bytes[i+2] = line + random() * 24;
      bytes[i+3] = 255;
    }
  }
  const map = new THREE.DataTexture(bytes, w, h);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.magFilter = THREE.LinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

export default function CoilCanvas({
  progress,
  className,
  onReady,
  hero = false,
  onUnavailable,
  reduced = false,
  playing,
}: {
  progress?: MotionValue<number>;
  className?: string;
  onReady?: () => void;
  hero?: boolean;
  onUnavailable?: () => void;
  reduced?: boolean;
  playing: boolean;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const playingRef = useRef(playing);
  playingRef.current = playing;
  const readyRef = useRef(onReady);
  readyRef.current = onReady;
  const unavailable = useRef(onUnavailable);
  unavailable.current = onUnavailable;
  const wake = useRef<() => void>(() => {});
  useEffect(() => { wake.current(); }, [playing]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const mobile = window.matchMedia("(max-width: 767px)").matches;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: mobile ? "low-power" : "default" });
    } catch {
      unavailable.current?.();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const studio = buildStudio();
    const envRT = pmrem.fromScene(studio, 0.035);
    scene.environment = envRT.texture;

    const brush = brushedMap();
    const gold = new THREE.MeshStandardMaterial({
      roughnessMap: brush,
      color: new THREE.Color("#f6bb54"),
      metalness: 1,
      roughness: 0.26,
      envMapIntensity: 1.35,
    });
    const steel = new THREE.MeshStandardMaterial({
      roughnessMap: brush,
      color: new THREE.Color("#c9ced4"),
      metalness: 1,
      roughness: 0.34,
      envMapIntensity: 1.1,
    });

    const root = new THREE.Group();
    root.rotation.order = "ZXY";
    const assembly = new THREE.Group();
    assembly.rotation.z = -Math.PI / 2; // helis ekseni yatay
    root.add(assembly);
    scene.add(root);

    const coilGeo = buildStripGeometry();
    const coil = new THREE.Mesh(coilGeo, gold);
    assembly.add(coil);
    const mandrelGeo = buildMandrelGeometry();
    const mandrel = new THREE.Mesh(mandrelGeo, steel);
    assembly.add(mandrel);

    // Yatay ve dikey ekranlarda model aynı merkezde kalır.
    let baseZ = 10, endZ = 8;
    const resize = () => {
      const w = host.clientWidth || 1;
      const h = host.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      baseZ = Math.max(2.32, 2.68 / camera.aspect) / tan;
      endZ = 1.5 + Math.max(1.43, 1.42 / camera.aspect) / tan;
      wake.current();
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // İşaretçi eğimi
    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      wake.current();
    };
    if (!reduced) window.addEventListener("pointermove", onPointer, { passive: true });

    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(host);

    let readySent = false;
    let smoothP = progress?.get() ?? 0;
    const start = performance.now();

    const tick = () => {
      raf = 0;
      if (!visible || document.hidden) return;
      const t = (performance.now() - start) / 1000;
      const target = progress?.get() ?? 0;
      smoothP += (target - smoothP) * (reduced ? 1 : 0.15);
      const p = clamp01(smoothP);
      const e = ease(smooth(0.28, 1, p));

      pointer.sx += (pointer.x - pointer.sx) * 0.05;
      pointer.sy += (pointer.y - pointer.sy) * 0.05;
      const idle = reduced || !playingRef.current ? 0 : 1;

      root.rotation.y = lerp(-0.46, -Math.PI / 2 + 0.06, e) + pointer.sx * 0.14 * (1 - e * 0.6) + Math.sin(t * 0.35) * 0.05 * idle * (1 - e);
      root.rotation.x = lerp(0.2, 0.04, e) + pointer.sy * 0.08 * (1 - e * 0.6);
      root.rotation.z = Math.sin(t * 0.42) * 0.02 * idle;
      root.position.x = 0;
      root.position.y = lerp(0.12, 0.08, e) + Math.sin(t * 0.6) * 0.035 * idle;
      root.scale.setScalar(lerp(1, 1.12, e));
      // Sarılan kısım uzarken besleme noktası mil boyunca ilerler.
      const { coilSamples, tailSamples, indicesPerSample } = coilGeo.userData;
      const unwound = Math.round(coilSamples * 0.91 * (1 - smooth(0, 0.31, p)));
      const tail = Math.round(tailSamples * (1 - smooth(0.26, 0.34, p)));
      coilGeo.setDrawRange(unwound * indicesPerSample, (coilSamples - unwound + tail) * indicesPerSample);
      coil.position.y = -P.pitch * P.turns * unwound / coilSamples;
      // Malafa: eksen boyunca geri çekilir, ardından gizlenir
      const m = smooth(0.34, 0.82, p);
      mandrel.position.y = lerp(0, -9, m);
      mandrel.visible = m < 0.999;

      camera.position.set(0, lerp(0.35, 0, e), lerp(baseZ, baseZ * 0.88, e));
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      if (!readySent) {
        readySent = true;
        readyRef.current?.();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onVis = () => {
      if (!document.hidden && !raf) raf = requestAnimationFrame(tick);
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointer);
      io.disconnect();
      ro.disconnect();
      coilGeo.dispose();
      mandrelGeo.dispose();
      brush.dispose();
      gold.dispose();
      steel.dispose();
      envRT.dispose();
      pmrem.dispose();
      studio.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [progress, reduced, hero]);

  return <div ref={hostRef} className={className} aria-hidden />;
}
