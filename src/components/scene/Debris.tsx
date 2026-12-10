"use client";
/* eslint-disable react-hooks/immutability, react-hooks/purity -- obiekty three.js są imperatywne i mutowane w useFrame (wzorzec R3F) */

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { live } from "./live";
import { store } from "@/lib/store";

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Odłamek skały: zniekształcony ikosaedr, płaskie cieniowanie. */
function rockGeometry(seed: number) {
  const r = rng(seed);
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 1);
  g.deleteAttribute("normal");
  g.deleteAttribute("uv");
  g = mergeVertices(g);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i).multiplyScalar(0.68 + r() * 0.6);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.scale(1, 0.5 + r() * 0.4, 0.75 + r() * 0.3);
  const flat = g.toNonIndexed();
  g.dispose();
  flat.computeVertexNormals();
  return flat;
}

type Rock = { base: THREE.Vector3; scale: number; rot: THREE.Euler; spin: THREE.Vector3; phase: number };

function makeRocks(count: number, seed: number): Rock[] {
  const r = rng(seed);
  return Array.from({ length: count }, () => {
    const a = r() * Math.PI * 2;
    const rad = 2.5 + r() * 4.4;
    const z = -6.5 + r() * 8.6;
    let scale = 0.04 + Math.pow(r(), 2.2) * 0.42;
    if (z > 0.8) scale *= 0.65;
    return {
      base: new THREE.Vector3(Math.cos(a) * rad * 1.35, Math.sin(a) * rad * 0.78, z),
      scale,
      rot: new THREE.Euler(r() * 6, r() * 6, r() * 6),
      spin: new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(0.7),
      phase: r() * Math.PI * 2,
    };
  });
}

const dummy = new THREE.Object3D();

function RockSet({ seed, count, material, clock }: { seed: number; count: number; material: THREE.Material; clock: { t: number } }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const geometry = useMemo(() => rockGeometry(seed), [seed]);
  const rocks = useMemo(() => makeRocks(count, seed * 31), [count, seed]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const ip = live.intro.p;
    const t = clock.t;
    const expand = (0.06 + 0.94 * ip) * (1 + live.pose.spread * 0.45);
    for (let i = 0; i < rocks.length; i++) {
      const rk = rocks[i];
      dummy.position.set(
        rk.base.x * expand,
        rk.base.y * expand + Math.sin(t * 0.4 + rk.phase) * 0.14,
        rk.base.z + (1 - ip) * 2.5,
      );
      dummy.rotation.set(rk.rot.x + t * rk.spin.x, rk.rot.y + t * rk.spin.y, rk.rot.z + t * rk.spin.z);
      dummy.scale.setScalar(rk.scale * (0.25 + 0.75 * ip));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geometry, material, count]} frustumCulled={false} />;
}

export default function Debris() {
  const group = useRef<THREE.Group>(null!);
  const clock = useMemo(() => ({ t: 0, speed: 1 }), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#4a4452", roughness: 0.86, metalness: 0.18, flatShading: true }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, dt) => {
    const target = live.reduced ? 0.08 : store.get().frozen ? 0.12 : 1;
    clock.speed += (target - clock.speed) * (1 - Math.exp(-dt * 3));
    clock.t += dt * clock.speed;
    const g = group.current;
    if (!g) return;
    const k = 1 - Math.exp(-dt * 2.5);
    g.position.x += (live.pointer.x * 0.45 - g.position.x) * k;
    g.position.y += (live.pointer.y * 0.3 - g.position.y) * k;
    g.rotation.z = Math.sin(clock.t * 0.05) * 0.08;
  });

  return (
    <group ref={group}>
      <RockSet seed={3} count={26} material={material} clock={clock} />
      <RockSet seed={11} count={22} material={material} clock={clock} />
      <RockSet seed={29} count={18} material={material} clock={clock} />
    </group>
  );
}
