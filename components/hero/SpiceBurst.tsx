"use client";

import { useEffect, useRef, type RefObject } from "react";
import { whenIntroOpen } from "@/components/heroMotion";
import { burstOf, heroSegment, smootherstep } from "./timeline";

/** Written by the hero every scroll/pointer update; read by the render loop. */
export type BurstDriver = {
  /** Pinned hero: 0…last spice index. Single-spice hero: 0…1 scroll progress. */
  value: number;
  /** Pointer, -1…1. */
  px: number;
  py: number;
};

type SpiceBurstProps = {
  /** [light, deep] colour per spice, in scene order. */
  palettes: [string, string][];
  driver: RefObject<BurstDriver>;
  /** The (untransformed) box the jar sits in: the cloud centres on it and hides behind it. */
  anchor: RefObject<HTMLElement | null>;
  single?: boolean;
  className?: string;
};

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uBurst;
  uniform float uMix;
  uniform float uIntro;
  uniform float uPixelRatio;
  uniform float uRes;
  uniform float uFocus;
  uniform float uUnit;
  uniform float uSpread;
  uniform float uKind;
  uniform vec3 uA0;
  uniform vec3 uA1;
  uniform vec3 uB0;
  uniform vec3 uB1;
  uniform vec3 uCenter;
  uniform vec4 uJar;
  uniform float uJarAlpha;
  attribute vec3 aBase;   // radius, height, angle around the jar's axis
  attribute vec2 aShape;  // depth squash, depth offset
  attribute vec4 aSeed;
  attribute float aSize;
  attribute float aAlpha;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSoft;
  varying float vRot;
  varying float vSeed;

  void main() {
    float r = aBase.x;
    float y = aBase.y;
    float th = aBase.z;

    // Rest: a slow swirl around the jar, inner powder turning a little faster.
    th += uTime * (0.03 + aSeed.x * 0.045) * (2.6 / (r + 0.8));
    y += sin(uTime * 0.27 + aSeed.y * 6.2832) * 0.08 + sin(uTime * 0.11 + aSeed.z * 6.2832) * 0.06;

    // Entrance: the cloud blooms up and out from the jar's base.
    float intro = clamp((uIntro - aSeed.w * 0.4) / 0.6, 0.0, 1.0);
    intro = 1.0 - pow(1.0 - intro, 3.0);
    r *= mix(0.2, 1.0, intro);
    y = mix(-1.9, y, intro);

    // Transition: a vortex that blows the powder outward and toward the camera.
    // Puffs billow forward past the jar and veil the hand-over between jars.
    bool billow = uKind > 1.5;
    // Differential rotation keeps the spiral arms coherent: a vortex that
    // opens outward and funnels toward the camera, outer powder first.
    float b = uBurst * (0.75 + aSeed.y * 0.5);
    th += b * (2.6 - min(r, 4.0) * 0.3 + aSeed.z * 0.5);
    r *= billow ? 1.0 + b * (0.15 + aSeed.w * 0.6) * uSpread : 1.0 + b * (0.9 + aSeed.w * 0.9) * uSpread;
    vec3 p = vec3(cos(th) * r, y, sin(th) * r * aShape.x + aShape.y);
    p.y += b * (aSeed.x - 0.4) * (billow ? 1.2 : 1.8) + b * 0.5;
    p.z += billow ? uBurst * (2.6 + aSeed.w * 5.5) : b * (0.6 + r * 1.6 + aSeed.w * aSeed.w * 5.0);

    // Seen slightly from above.
    float ct = cos(-0.16);
    float st = sin(-0.16);
    p = vec3(p.x, p.y * ct - p.z * st, p.y * st + p.z * ct);
    float relZ = p.z;
    vec3 world = uCenter + p * uUnit;

    vec4 mv = modelViewMatrix * vec4(world, 1.0);
    float depth = -mv.z;
    gl_Position = projectionMatrix * mv;

    // Depth of field: out-of-focus powder grows soft and faint.
    float coc = clamp(abs(depth - uFocus) * 0.3, 0.0, 5.0);
    float size = aSize * uRes * (uFocus / max(depth, 0.1));
    bool puff = uKind > 1.5;
    if (!puff) size += coc * coc * 1.5 * uRes * (uKind > 0.5 ? 0.4 : 1.0);
    vSoft = clamp(coc / 2.2, 0.0, 1.0);

    float a = aAlpha * intro * (puff ? 1.0 + uBurst * 0.7 : 1.0);
    a *= puff ? 1.0 : 1.0 / (1.0 + coc * coc * 0.3);
    a *= puff ? smoothstep(2.2, 5.5, depth) : smoothstep(0.5, 2.6, depth);
    gl_PointSize = a < 0.002 ? 0.0 : min(size, puff ? 230.0 : 120.0) * uPixelRatio;

    // The jar hides the powder behind it and lets only a veil pass in front.
    vec2 ndc = gl_Position.xy / gl_Position.w;
    vec2 q = smoothstep(uJar.xy, uJar.xy + 0.035, ndc) * (1.0 - smoothstep(uJar.zw - 0.035, uJar.zw, ndc));
    float inside = q.x * q.y * uJarAlpha;
    a *= 1.0 - inside * (relZ < -0.05 ? 1.0 : 0.55);

    // Colour: each speck takes a tone between the spice's light and deep
    // colours, and switches to the next spice while it is scattered.
    float tone = pow(aSeed.y, 1.7) * 0.8;
    vec3 ca = mix(uA0, uA1, tone);
    vec3 cb = mix(uB0, uB1, tone);
    float m = smoothstep(0.26 + aSeed.z * 0.36, 0.38 + aSeed.z * 0.36, uMix);
    vec3 col = mix(ca, cb, m);
    // Key light from above-left of the jar.
    vec2 lp = p.xy - vec2(-0.6, 1.2);
    col *= 0.78 + 0.42 * exp(-dot(lp, lp) * 0.12);
    vColor = col;
    vAlpha = a;
    vRot = aSeed.x * 6.2832 + uTime * (aSeed.z - 0.5) * 0.7 + b * 5.0;
    vSeed = aSeed.w;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uKind;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vSoft;
  varying float vRot;
  varying float vSeed;

  void main() {
    vec2 c = gl_PointCoord * 2.0 - 1.0;
    float d = length(c);
    if (d > 1.0) discard;
    vec3 n = vec3(c.x, -c.y, sqrt(max(0.0, 1.0 - d * d)));
    float diff = clamp(dot(n, normalize(vec3(-0.45, 0.6, 0.66))), 0.0, 1.0);
    if (uKind > 1.5) {
      // A soft, uneven puff of airborne powder: the cloud's volume.
      float n = 0.62 + 0.2 * sin(c.x * 4.1 + vSeed * 23.0) * sin(c.y * 3.7 + vSeed * 11.0)
              + 0.18 * sin((c.x + c.y) * 6.3 + vSeed * 31.0);
      float alpha = pow(1.0 - smoothstep(0.0, 1.0, d), 2.2) * n;
      if (alpha * vAlpha < 0.003) discard;
      gl_FragColor = vec4(vColor * (0.85 + 0.25 * diff), alpha * vAlpha);
    } else if (uKind > 0.5) {
      // A small irregular granule, tumbling, lit from the key light.
      float cs = cos(vRot);
      float sn = sin(vRot);
      vec2 rc = vec2(c.x * cs - c.y * sn, (c.x * sn + c.y * cs) * 1.25);
      float ang = atan(rc.y, rc.x);
      float edge = 0.74 + 0.11 * sin(ang * 3.0 + vSeed * 17.0) + 0.07 * sin(ang * 5.0 + vSeed * 29.0);
      float rd = length(rc);
      float alpha = 1.0 - smoothstep(edge - 0.1 - vSoft * 0.5, edge, rd);
      vec3 col = vColor * (0.42 + 0.78 * diff) + pow(diff, 14.0) * 0.12;
      gl_FragColor = vec4(col, alpha * vAlpha);
    } else {
      // A soft speck of powder with a hint of roundness.
      float alpha = exp(-d * d * mix(4.6, 2.0, vSoft)) * (1.0 - smoothstep(0.75, 1.0, d));
      vec3 col = vColor * (0.74 + 0.4 * diff * (1.0 - vSoft * 0.7));
      gl_FragColor = vec4(col, alpha * vAlpha);
    }
  }
`;

const rgb = (hex: string): [number, number, number] =>
  [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number];
const gauss = () => {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const FOV = 30;
const CAM_Z = 12;

/**
 * The hero's spice cloud: fine powder and a few hundred grains swirling
 * around the jar, blown toward the camera in a vortex between spices.
 * One renderer, DPR ≤ 1.75, paused off screen and in hidden tabs, disposed on
 * unmount. Renders nothing without WebGL or with reduced motion (the
 * photographic scene underneath is complete on its own).
 */
export default function SpiceBurst({ palettes, driver, anchor, single = false, className }: SpiceBurstProps) {
  const host = useRef<HTMLDivElement>(null);
  const paletteRef = useRef(palettes);
  useEffect(() => { paletteRef.current = palettes; }, [palettes]);

  useEffect(() => {
    const element = host.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let disposed = false;
    let cleanup = () => {};
    let visible = true;
    let resume = () => {};
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) resume();
    });
    watcher.observe(element);
    const onVisibility = () => { if (!document.hidden) resume(); };
    document.addEventListener("visibilitychange", onVisibility);

    import("three").then(THREE => {
      if (disposed) return;
      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "high-performance" });
      } catch {
        return; // No WebGL: the photographic scene stands on its own.
      }
      let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.75);
      renderer.setPixelRatio(pixelRatio);
      renderer.setClearColor(0x000000, 0);
      const canvas = renderer.domElement;
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.display = "block";
      element.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
      camera.position.set(0, 0, CAM_Z);
      const halfH = CAM_Z * Math.tan((FOV / 2) * Math.PI / 180);

      const small = element.clientWidth < 768;
      const uniforms = {
        uTime: { value: 0 },
        uBurst: { value: 0 },
        uMix: { value: 0 },
        uIntro: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uRes: { value: 1 },
        uFocus: { value: CAM_Z },
        uUnit: { value: 1 },
        uSpread: { value: 1 },
        uA0: { value: new THREE.Vector3() },
        uA1: { value: new THREE.Vector3() },
        uB0: { value: new THREE.Vector3() },
        uB1: { value: new THREE.Vector3() },
        uCenter: { value: new THREE.Vector3() },
        uJar: { value: new THREE.Vector4(-2, -2, -2, -2) },
        uJarAlpha: { value: 1 },
      };

      // Three layers share one choreography: soft puffs give the cloud its
      // volume, fine powder its texture, and a few hundred grains its weight.
      // At rest the powder lies in slow spiral arms around the jar, with a haze
      // behind it and a low drift along the floor.
      type Kind = 0 | 1 | 2; // dust, grain, puff
      const build = (count: number, kind: Kind) => {
        const base = new Float32Array(count * 3);
        const shape = new Float32Array(count * 2);
        const seed = new Float32Array(count * 4);
        const size = new Float32Array(count);
        const alpha = new Float32Array(count);
        for (let i = 0; i < count; i++) {
          const u = Math.random();
          let r: number, y: number, th: number, squash: number, offset: number;
          if (kind === 2) {
            r = 0.7 + Math.random() * 2.6;
            y = -0.35 + gauss() * 0.95;
            th = Math.random() * Math.PI * 2;
            squash = 0.4;
            offset = -0.4 - Math.random() * 2.2;
          } else if (kind === 1 || u < 0.6) {
            r = 1.4 + Math.abs(gauss()) * 0.7 + Math.random() * 1.1;
            y = (kind === 1 ? -0.95 : -0.6) + gauss() * (kind === 1 ? 0.42 : 0.5);
            th = Math.floor(Math.random() * 3) * 2.094 + gauss() * 0.42 + r * 0.85;
            squash = 0.62;
            offset = 0;
          } else if (u < 0.86) {
            r = 0.4 + Math.random() * 3.6;
            y = 0.15 + gauss() * 1.2;
            th = Math.random() * Math.PI * 2;
            squash = 0.35;
            offset = -1.1 - Math.random() * 2.4;
          } else {
            r = 1.1 + Math.random() * 3.2;
            y = -2.0 + gauss() * 0.14;
            th = Math.random() * Math.PI * 2;
            squash = 0.7;
            offset = 0.15;
          }
          base.set([r, y, th], i * 3);
          shape.set([squash, offset], i * 2);
          seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
          if (kind === 2) {
            size[i] = 90 + Math.random() * 90;
            alpha[i] = 0.04 + Math.random() * 0.045;
          } else if (kind === 1) {
            size[i] = 3.5 + Math.pow(Math.random(), 2) * 5.5;
            alpha[i] = 0.92;
          } else if (u < 0.75) {
            size[i] = 0.9 + Math.random() * 1.6;
            alpha[i] = 0.35 + Math.random() * 0.45;
          } else {
            size[i] = 2.4 + Math.pow(Math.random(), 2) * 3.2;
            alpha[i] = 0.25 + Math.random() * 0.3;
          }
        }
        const geometry = new THREE.BufferGeometry();
        // Positions are computed in the shader; a placeholder keeps three.js happy.
        geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
        geometry.setAttribute("aBase", new THREE.BufferAttribute(base, 3));
        geometry.setAttribute("aShape", new THREE.BufferAttribute(shape, 2));
        geometry.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
        geometry.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
        geometry.setAttribute("aAlpha", new THREE.BufferAttribute(alpha, 1));
        // Every uniform object is shared except uKind, so one update drives all layers.
        const material = new THREE.ShaderMaterial({
          vertexShader: VERTEX,
          fragmentShader: FRAGMENT,
          uniforms: { ...uniforms, uKind: { value: kind } },
          transparent: true,
          depthWrite: false,
          depthTest: false,
        });
        const points = new THREE.Points(geometry, material);
        points.frustumCulled = false;
        points.renderOrder = kind === 2 ? 0 : kind === 0 ? 1 : 2;
        return { geometry, material, points };
      };
      const layers = [
        build(small ? 50 : 110, 2),
        build(small ? 3400 : 8000, 0),
        build(small ? 120 : 260, 1),
      ];
      layers.forEach(layer => scene.add(layer.points));

      let width = 1, height = 1;
      const measure = () => {
        width = Math.max(1, element.clientWidth);
        height = Math.max(1, element.clientHeight);
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        uniforms.uRes.value = Math.min(1.15, height / 900);
        // Portrait screens: a tighter vortex, so the burst stays in frame.
        uniforms.uSpread.value = Math.max(0.4, Math.min(1, camera.aspect / 1.4));
        const box = anchor.current?.getBoundingClientRect();
        const own = element.getBoundingClientRect();
        if (box && box.width) {
          const l = box.left - own.left + box.width * 0.1;
          const r = box.right - own.left - box.width * 0.1;
          const t = box.top - own.top + box.height * 0.03;
          const b = box.bottom - own.top - box.height * 0.02;
          uniforms.uJar.value.set((l / width) * 2 - 1, 1 - (b / height) * 2, (r / width) * 2 - 1, 1 - (t / height) * 2);
          const cx = ((box.left + box.width / 2 - own.left) / width) * 2 - 1;
          const cy = 1 - ((box.top + box.height / 2 - own.top) / height) * 2;
          uniforms.uCenter.value.set(cx * halfH * camera.aspect, cy * halfH, 0);
          // Size the cloud to the jar: 4.3 world units is a full-height desktop jar.
          uniforms.uUnit.value = ((box.height / height) * 2 * halfH) / 4.3;
        }
      };
      measure();
      const resizer = new ResizeObserver(measure);
      resizer.observe(element);
      if (anchor.current) resizer.observe(anchor.current);

      const setColours = (target: { value: InstanceType<typeof THREE.Vector3> }, hex: string) => target.value.set(...rgb(hex));
      let introStart = -1;
      whenIntroOpen().then(() => { introStart = performance.now(); });
      // Never leave the cloud unborn if the intro signal is missed.
      const introFallback = window.setTimeout(() => { if (introStart < 0) introStart = performance.now(); }, 12000);

      // Adaptive quality: soft powder hides a lower resolution well, so on a
      // GPU that cannot hold ~50fps the canvas steps down its pixel ratio, then
      // thins the puffs, before the page would ever feel heavy.
      let sampleStart = 0, samples = 0, level = 0;
      const adapt = (now: number) => {
        if (!samples) sampleStart = now;
        if (++samples < 50) return;
        const average = (now - sampleStart) / (samples - 1);
        samples = 0;
        if (average < 20 || level >= 3) return;
        level++;
        if (level === 3) { layers[0].points.visible = false; return; }
        pixelRatio = Math.max(0.75, pixelRatio * (level === 1 ? 0.7 : 0.75));
        renderer.setPixelRatio(pixelRatio);
        uniforms.uPixelRatio.value = pixelRatio;
        measure();
      };

      const clock0 = performance.now();
      let camX = 0, camY = 0, frame = 0, last = 0;
      const render = () => {
        frame = 0;
        if (!visible || document.hidden) return;
        const now = performance.now();
        uniforms.uTime.value = (now - clock0) / 1000;
        uniforms.uIntro.value = introStart < 0 ? 0 : Math.min(1, (now - introStart) / 3400);
        const pal = paletteRef.current;
        const { value, px, py } = driver.current;
        let burst: number;
        if (single || pal.length < 2) {
          // One spice: the powder lifts toward the camera as the hero scrolls away.
          burst = 0.75 * smootherstep((value - 0.08) / 0.8);
          setColours(uniforms.uA0, pal[0][0]); setColours(uniforms.uA1, pal[0][1]);
          setColours(uniforms.uB0, pal[0][0]); setColours(uniforms.uB1, pal[0][1]);
          uniforms.uMix.value = 0;
        } else {
          const seg = heroSegment(value, pal.length - 1);
          burst = burstOf(seg.t);
          setColours(uniforms.uA0, pal[seg.from][0]); setColours(uniforms.uA1, pal[seg.from][1]);
          setColours(uniforms.uB0, pal[seg.to][0]); setColours(uniforms.uB1, pal[seg.to][1]);
          uniforms.uMix.value = seg.t;
        }
        uniforms.uBurst.value = burst;
        uniforms.uJarAlpha.value = 1 - Math.min(1, burst * 1.6);

        // Camera: a few degrees of pointer parallax, and a slow dolly in
        // through the cloud (with a whisper of roll) while it bursts.
        camX += (px * 0.55 - camX) * 0.05;
        camY += (-py * 0.35 - camY) * 0.05;
        const c = uniforms.uCenter.value;
        camera.position.set(camX + c.x * burst * 0.35, camY + c.y * burst * 0.35, CAM_Z - burst * 3.4);
        camera.lookAt(c.x * 0.12, c.y * 0.12, 0);
        camera.rotateZ(burst * 0.045);
        uniforms.uFocus.value = camera.position.z - c.z;
        renderer.render(scene, camera);
        // Only judge continuous frames (not the first after a pause).
        if (now - last < 100) adapt(now); else samples = 0;
        last = now;
        frame = requestAnimationFrame(render);
      };
      resume = () => { if (!frame && !disposed) frame = requestAnimationFrame(render); };
      resume();
      element.dataset.ready = "";

      cleanup = () => {
        cancelAnimationFrame(frame);
        window.clearTimeout(introFallback);
        resizer.disconnect();
        layers.forEach(layer => { layer.geometry.dispose(); layer.material.dispose(); });
        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
        delete element.dataset.ready;
      };
    }).catch(() => { /* three.js failed to load: the static scene is complete. */ });

    return () => {
      disposed = true;
      watcher.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      cleanup();
    };
  }, [driver, anchor, single]);

  return <div ref={host} className={className} aria-hidden="true" />;
}
