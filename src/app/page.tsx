import SceneMount from "@/components/scene/SceneMount";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Control from "@/components/Control";
import Numbers from "@/components/Numbers";
import Finishes from "@/components/Finishes";
import Closing from "@/components/Closing";
import { Providers } from "@/components/Reveal";

export default function Home() {
  return (
    <>
      <div className="bg-layer" aria-hidden />
      <SceneMount />
      <div aria-hidden className="pointer-events-none fixed inset-y-0 left-8 z-[5] hidden w-px bg-line md:block" />
      <div aria-hidden className="pointer-events-none fixed inset-y-0 right-8 z-[5] hidden w-px bg-line md:block" />
      <Nav />
      <Providers>
        <main id="content" className="relative z-10">
          <Hero />
          <Control />
          <Numbers />
          <Finishes />
          <Closing />
        </main>
      </Providers>
    </>
  );
}
