"use client";
/* eslint-disable react-hooks/immutability, react-hooks/purity -- obiekty three.js są imperatywne i mutowane w useFrame (wzorzec R3F) */

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { live } from "./live";
import { FINISHES, store } from "@/lib/store";
import { buildCardTextures, roundedRectShape, shapePlane, type CardTextures } from "./textures";

// Proporcje karty płatniczej (85,6 × 54 mm)
const W = 3.2;
const H = 2.02;
const D = 0.028;
const B = 0.006;
const FACE_Z = D / 2 + B + 0.0005;
const FROST = new THREE.Color("#c9d3f5");

export default function Card() {
  const group = useRef<THREE.Group>(null!);
  const [tex, setTex] = useState<CardTextures | null>(null);

  useEffect(() => {
    let alive = true;
    let built: CardTextures | null = null;
    const font =
      getComputedStyle(document.documentElement).getPropertyValue("--font-geist").trim() || "sans-serif";
    Promise.all([document.fonts.load(`500 200px ${font}`), document.fonts.load(`400 40px ${font}`)])
      .catch(() => undefined)
      .then(() => {
        if (!alive) return;
        built = buildCardTextures(font);
        setTex(built);
      });
    return () => {
      alive = false;
      built?.dispose();
    };
  }, []);

  // Intro: karta wlatuje od dołu z obrotem, gruz eksploduje na zewnątrz
  useEffect(() => {
    if (!tex) return;
    if (live.reduced) {
      live.intro.p = 1;
      return;
    }
    const tw = gsap.to(live.intro, { p: 1, duration: 2.8, ease: "expo.out", delay: 0.1 });
    return () => {
      tw.kill();
    };
  }, [tex]);

  const geo = useMemo(() => {
    const shape = roundedRectShape(W, H, 0.14);
    const body = new THREE.ExtrudeGeometry(shape, {
      depth: D,
      bevelEnabled: true,
      bevelThickness: B,
      bevelSize: B,
      bevelSegments: 3,
      curveSegments: 16,
    });
    body.translate(0, 0, -D / 2);
    return {
      body,
      face: shapePlane(shape, W, H),
      chip: shapePlane(roundedRectShape(0.46, 0.36, 0.06), 0.46, 0.36),
    };
  }, []);

  const mats = useMemo(
    () => ({
      body: new THREE.MeshPhysicalMaterial({ color: "#2a2f80", metalness: 0.95, roughness: 0.28 }),
      front: new THREE.MeshPhysicalMaterial({
        color: FINISHES.indigo.tint,
        metalness: 0.88,
        roughness: 0.36,
        anisotropy: 0.8,
        clearcoat: 0.35,
        clearcoatRoughness: 0.3,
      }),
      back: new THREE.MeshPhysicalMaterial({
        color: FINISHES.indigo.tint,
        metalness: 0.75,
        roughness: 0.4,
        anisotropy: 0.6,
      }),
      logo: new THREE.MeshPhysicalMaterial({
        color: "#eceef8",
        metalness: 1,
        roughness: 0.14,
        transparent: true,
        depthWrite: false,
      }),
      chip: new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.3 }),
    }),
    [],
  );

  useEffect(() => {
    if (!tex) return;
    mats.front.map = tex.brushed;
    mats.back.map = tex.back;
    mats.logo.alphaMap = tex.logo;
    mats.chip.map = tex.chip;
    Object.values(mats).forEach((m) => (m.needsUpdate = true));
  }, [tex, mats]);

  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose());
      Object.values(mats).forEach((m) => m.dispose());
    },
    [geo, mats],
  );

  const tint = useMemo(() => new THREE.Color(), []);
  const edge = useMemo(() => new THREE.Color(), []);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    const { finish, frozen } = store.get();
    const kc = 1 - Math.exp(-dt * 4);
    tint.set(FINISHES[finish].tint);
    if (frozen) tint.lerp(FROST, 0.75);
    edge.copy(tint).multiplyScalar(0.55);
    mats.front.color.lerp(tint, kc);
    mats.back.color.lerp(tint, kc);
    mats.body.color.lerp(edge, kc);
    mats.front.roughness += ((frozen ? 0.72 : 0.36) - mats.front.roughness) * kc;
    mats.front.clearcoat += ((frozen ? 1 : 0.35) - mats.front.clearcoat) * kc;

    const { width: vw, height: vh } = state.viewport;
    const mobile = vw < vh * 0.95;
    const p = live.pose;
    const ip = live.intro.p;
    const ptr = live.pointer;
    const t = state.clock.elapsedTime;
    const still = live.reduced;
    const base = mobile ? Math.min(vw * 0.27, 0.75) : Math.min(vw * 0.16, 1.3);

    const tx = (mobile ? 0 : p.x) * (vw / 2) + ptr.x * 0.12;
    const ty =
      (mobile ? p.my : p.y) * (vh / 2) +
      (1 - ip) * -vh * 1.1 +
      (still ? 0 : Math.sin(t * 0.9) * 0.05) +
      ptr.y * 0.07;

    const k = 1 - Math.exp(-dt * 5);
    g.position.x += (tx - g.position.x) * k;
    g.position.y += (ty - g.position.y) * k;
    g.rotation.x += (p.rx - ptr.y * 0.14 + (still ? 0 : Math.sin(t * 0.6) * 0.03) - g.rotation.x) * k;
    g.rotation.y += (p.ry + ptr.x * 0.2 - (1 - ip) * Math.PI * 2 - g.rotation.y) * k;
    g.rotation.z += (p.rz + (1 - ip) * 0.6 - g.rotation.z) * k;
    const sc = base * p.s * (0.6 + 0.4 * ip);
    g.scale.setScalar(g.scale.x + (sc - g.scale.x) * k);
  });

  return (
    <group ref={group} scale={0.001}>
      <mesh geometry={geo.body} material={mats.body} />
      <mesh geometry={geo.face} material={mats.front} position-z={FACE_Z} />
      <mesh geometry={geo.face} material={mats.back} position-z={-FACE_Z} rotation-y={Math.PI} />
      {tex && (
        <>
          <mesh geometry={geo.face} material={mats.logo} position-z={FACE_Z + 0.0006} renderOrder={2} />
          <mesh geometry={geo.chip} material={mats.chip} position={[-W / 2 + 0.6, 0.3, FACE_Z + 0.001]} />
        </>
      )}
    </group>
  );
}
