import { Hero } from "@/components/hero/Hero";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Activation } from "@/components/sections/Activation";
import { Analytics } from "@/components/sections/Analytics";
import { Benefits } from "@/components/sections/Benefits";
import { Faq } from "@/components/sections/Faq";
import { Pricing } from "@/components/sections/Pricing";
import { Sectors } from "@/components/sections/Sectors";
import { Tools } from "@/components/sections/Tools";
import { resolveHeroScenes } from "@/lib/media.server";

export default function Home() {
  const scenes = resolveHeroScenes();

  return (
    <>
      <Navbar />
      <main id="contenido">
        <Hero scenes={scenes} />
        <Sectors />
        <Tools />
        <Benefits />
        <Analytics />
        <Pricing />
        <Activation />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
