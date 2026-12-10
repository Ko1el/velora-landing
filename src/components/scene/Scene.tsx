"use client";
/* eslint-disable react-hooks/immutability, react-hooks/purity -- obiekty three.js są imperatywne i mutowane w useFrame (wzorzec R3F) */

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Card from "./Card";
import Debris from "./Debris";
import { live, POSES } from "./live";

gsap.registerPlugin(ScrollTrigger);

function Dust() {
  const ref = useRef<THREE.Points>(null!);
  const geometry = useMemo(() => {
    const n = 520;
    const arr = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 10;
      arr[i * 3 + 2] = -6 + Math.random() * 8;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame((_, dt) => {
    if (live.reduced || !ref.current) return;
    ref.current.rotation.y += dt * 0.01;
    ref.current.position.y = ((ref.current.position.y + dt * 0.04 + 1) % 2) - 1;
  });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        size={0.022}
        color="#8f94ff"
        transparent
        opacity={0.55}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Choreografia przewijania: oś czasu GSAP przesuwa pozę karty między sekcjami [data-pose]. */
function useScrollChoreography() {
  useEffect(() => {
    live.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const onMove = (e: PointerEvent) => {
      if (live.reduced) return;
      live.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      live.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const ctx = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>("[data-pose]");
      Object.assign(live.pose, POSES[sections[0]?.dataset.pose ?? "hero"]);
      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: "#content",
          start: "top top",
          end: "bottom bottom",
          scrub: live.reduced ? true : 1.2,
          invalidateOnRefresh: true,
        },
      });
      for (let i = 1; i < sections.length; i++) {
        const pose = POSES[sections[i].dataset.pose ?? ""];
        if (pose) tl.to(live.pose, { ...pose, duration: sections[i - 1].offsetHeight || 1 });
      }
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      window.removeEventListener("pointermove", onMove);
      ctx.revert();
    };
  }, []);
}

export default function Scene() {
  useScrollChoreography();
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      <Canvas
        camera={{ position: [0, 0, 7], fov: 35 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.12} />
        <directionalLight position={[4, 5, 3]} intensity={1.8} color="#ffe6c4" />
        <pointLight position={[-4, -2, -2]} intensity={40} color="#5b5fff" />
        <pointLight position={[3, 3, -4]} intensity={30} color="#7a7eff" />

        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3} color="#ffffff" position={[0, 5, 2]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={2} color="#e9e9ff" position={[-6, 1, 0]} rotation-y={Math.PI / 2} scale={[20, 1.5, 1]} />
          <Lightformer form="rect" intensity={5} color="#5b5fff" position={[6, -1, 0]} rotation-y={-Math.PI / 2} scale={[20, 2, 1]} />
          <Lightformer form="ring" intensity={2.5} color="#f0c47a" position={[3, 2, 5]} scale={2.5} target={[0, 0, 0]} />
          <Lightformer form="rect" intensity={1.2} color="#3d41b8" position={[0, -4, -4]} scale={[14, 6, 1]} target={[0, 0, 0]} />
        </Environment>

        <Debris />
        <Card />
        <Dust />
      </Canvas>
    </div>
  );
}
