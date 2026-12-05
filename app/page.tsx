import { Suspense } from "react";
import { StructuredData } from "@/components/StructuredData";
import { Motion } from "@/components/Motion";
import { Nav } from "@/components/Nav";
import { Dashboard } from "@/components/sections/Dashboard";
import { Demo } from "@/components/sections/Demo";
import { EarlyAccess } from "@/components/sections/EarlyAccess";
import { Faq } from "@/components/sections/Faq";
import { Features } from "@/components/sections/Features";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { How } from "@/components/sections/How";
import { Distance, Quote } from "@/components/sections/Story";
import { Trust } from "@/components/sections/Trust";
import { FamilyArt } from "@/components/ui/FamilyArt";

/* Each interactive section sits in its own Suspense boundary, so React can
   hydrate them one at a time and yield to the browser in between.
   FamilyArt line drawings fill four of the quiet gaps between sections. */
export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <Suspense><Demo /></Suspense>
        <Distance />
        <Quote />
        <FamilyArt art="bench" />
        <Suspense><How /></Suspense>
        <FamilyArt art="walk" />
        <Suspense><Features /></Suspense>
        <Suspense><Dashboard /></Suspense>
        <FamilyArt art="tea" />
        <Trust />
        <Faq />
        <Suspense><EarlyAccess /></Suspense>
        <FamilyArt art="hands" />
      </main>
      <Footer />
      <Motion />
      <StructuredData />
    </>
  );
}
