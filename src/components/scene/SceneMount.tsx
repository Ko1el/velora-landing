"use client";

import dynamic from "next/dynamic";

// three.js czyta window/document — scena renderuje się tylko w przeglądarce.
const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function SceneMount() {
  return <Scene />;
}
