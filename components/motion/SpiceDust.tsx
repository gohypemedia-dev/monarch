"use client";

import { useEffect, useRef, type HTMLAttributes } from "react";
import { whenIntroOpen } from "@/components/heroMotion";

const VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    // Drift slowly upward and sway, wrapping around the visible box.
    p.y = mod(p.y + uTime * (0.18 + aSeed * 0.35) + 9.0, 18.0) - 9.0;
    p.x += sin(uTime * 0.4 + aSeed * 6.2831) * 0.45;
    p.z += cos(uTime * 0.3 + aSeed * 12.0) * 0.3;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (9.0 / -mv.z);
    vColor = aColor;
    // Twinkle, and fade near the top and bottom edges.
    vAlpha = (0.55 + 0.45 * sin(uTime * 1.3 + aSeed * 40.0)) * smoothstep(9.0, 5.0, abs(p.y));
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uStrength;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float glow = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, glow * glow * vAlpha * uStrength);
  }
`;

type Tone = "dark" | "light";
const TONES: Record<Tone, { palette: string[]; strength: number; additive: boolean }> = {
  // On burgundy: glowing gold, saffron and cream specks (the intro's dust).
  dark: { palette: ["#e3bd78", "#f0a43a", "#f6e7cf", "#d99a3d", "#e3bd78"], strength: 0.85, additive: true },
  // On cream: light can't glow on a pale page, so soft deep-gold glints instead.
  light: { palette: ["#c9a050", "#b8863c", "#e3bd78", "#9c6d26"], strength: 0.55, additive: false },
};

type SpiceDustProps = HTMLAttributes<HTMLDivElement> & {
  /** "dark" for burgundy surfaces (glowing), "light" for cream ones. */
  tone?: Tone;
  /** Share of the full sparkle count (1 = the intro's density). */
  density?: number;
  /** Wait for the first-load intro to open before starting (default true):
      sparkles behind the intro would only compete with it for the first frames. */
  waitForIntro?: boolean;
  /** Extra milliseconds to wait before creating the WebGL scene. */
  startDelay?: number;
};

/**
 * Floating gold spice sparkles rendered with three.js: the intro's dust, also
 * used as an ambient layer in sections. Purely decorative: it starts only
 * when its section nears the screen, pauses while off screen, skips reduced
 * motion and browsers without WebGL, and frees its GPU resources on unmount.
 * Place it inside a positioned parent; it fills it and ignores the pointer.
 */
export default function SpiceDust({ tone = "dark", density = 1, waitForIntro = true, startDelay = 0, ...props }: SpiceDustProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = host.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let disposed = false;
    let cleanup = () => {};
    let visible = false;
    let resume = () => {};

    // Start when the section is near the screen; pause while it is away.
    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) { start(); resume(); }
    }, { rootMargin: "200px 0px" });
    watcher.observe(element);

    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      const gate = waitForIntro ? whenIntroOpen() : Promise.resolve();
      gate
        .then(() => new Promise(resolve => window.setTimeout(resolve, startDelay)))
        .then(() => import("three"))
        .then(THREE => {
        if (disposed) return;
        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: "low-power" });
        } catch {
          return; // No WebGL: everything works without the sparkles.
        }
        const settings = TONES[tone];
        const pixelRatio = Math.min(window.devicePixelRatio, 1.75);
        renderer.setPixelRatio(pixelRatio);
        renderer.setSize(element.clientWidth, element.clientHeight);
        element.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(55, element.clientWidth / element.clientHeight, 0.1, 100);
        camera.position.z = 10;

        const count = Math.max(40, Math.round((element.clientWidth < 768 ? 280 : 650) * density));
        // Spread the dust across the whole visible width, so wide, short
        // strips (like the navigation bar) are evenly filled, not just the middle.
        const visibleWidth = 2 * Math.tan((55 / 2) * (Math.PI / 180)) * 10 * camera.aspect;
        const spreadX = Math.max(26, visibleWidth * 1.15);
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const sizes = new Float32Array(count);
        const seeds = new Float32Array(count);
        const colour = new THREE.Color();
        for (let i = 0; i < count; i++) {
          positions.set([(Math.random() - 0.5) * spreadX, (Math.random() - 0.5) * 18, (Math.random() - 0.5) * 10 - 1], i * 3);
          colour.set(settings.palette[i % settings.palette.length]);
          colors.set([colour.r, colour.g, colour.b], i * 3);
          sizes[i] = Math.random() < 0.08 ? 14 + Math.random() * 10 : 3 + Math.random() * 6;
          seeds[i] = Math.random();
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
        geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
        const material = new THREE.ShaderMaterial({
          vertexShader: VERTEX,
          fragmentShader: FRAGMENT,
          uniforms: { uTime: { value: 0 }, uPixelRatio: { value: pixelRatio }, uStrength: { value: settings.strength } },
          transparent: true,
          depthWrite: false,
          blending: settings.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
        });
        const points = new THREE.Points(geometry, material);
        scene.add(points);

        // Gentle parallax toward the pointer.
        const target = { x: 0, y: 0 };
        const pointer = (event: PointerEvent) => {
          target.x = (event.clientX / window.innerWidth - 0.5) * 1.2;
          target.y = (event.clientY / window.innerHeight - 0.5) * -0.8;
        };
        const resize = () => {
          renderer.setSize(element.clientWidth, element.clientHeight);
          camera.aspect = element.clientWidth / Math.max(1, element.clientHeight);
          camera.updateProjectionMatrix();
        };
        window.addEventListener("pointermove", pointer);
        window.addEventListener("resize", resize);

        const timer = new THREE.Timer();
        let frame = 0;
        const render = (time?: number) => {
          frame = 0;
          if (!visible) return; // paused off screen; resume() restarts it
          timer.update(time);
          material.uniforms.uTime.value = timer.getElapsed();
          camera.position.x += (target.x - camera.position.x) * 0.04;
          camera.position.y += (target.y - camera.position.y) * 0.04;
          camera.lookAt(0, 0, 0);
          points.rotation.y = Math.sin(material.uniforms.uTime.value * 0.05) * 0.15;
          renderer.render(scene, camera);
          frame = requestAnimationFrame(render);
        };
        resume = () => { if (!frame) frame = requestAnimationFrame(render); };
        resume();
        element.dataset.ready = "";

        cleanup = () => {
          cancelAnimationFrame(frame);
          timer.dispose();
          window.removeEventListener("pointermove", pointer);
          window.removeEventListener("resize", resize);
          geometry.dispose();
          material.dispose();
          renderer.dispose();
          renderer.domElement.remove();
          delete element.dataset.ready;
        };
      });
    };

    return () => {
      disposed = true;
      watcher.disconnect();
      cleanup();
    };
  }, [tone, density, waitForIntro, startDelay]);

  return <div ref={host} {...props} aria-hidden="true" />;
}
