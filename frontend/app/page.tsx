"use client";

import dynamic from "next/dynamic";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";

/* ── Lazy-load below-the-fold sections ─────────────────────── */
/* These components are NOT needed for the initial viewport.    */
/* Loading them dynamically means the browser only downloads    */
/* their JS when they are about to render, cutting the initial  */
/* bundle size dramatically.                                    */

const Features = dynamic(() => import("@/components/Features"), {
  loading: () => <SectionSkeleton />,
});

const HowItWorks = dynamic(() => import("@/components/HowItWorks"), {
  loading: () => <SectionSkeleton />,
});

const About = dynamic(() => import("@/components/About"), {
  loading: () => <SectionSkeleton />,
});

const Stats = dynamic(() => import("@/components/Stats"), {
  loading: () => <SectionSkeleton />,
});

const RecognitionDemo = dynamic(
  () => import("@/components/RecognitionDemo"),
  { loading: () => <SectionSkeleton /> }
);

const Testimonials = dynamic(
  () => import("@/components/Testimonials"),
  { loading: () => <SectionSkeleton /> }
);

const FAQ = dynamic(() => import("@/components/FAQ"), {
  loading: () => <SectionSkeleton />,
});

const Footer = dynamic(() => import("@/components/Footer"), {
  loading: () => <div className="h-40 bg-[#2F3A2F]" />,
});

/* ── Lightweight placeholder while a section loads ─────────── */
function SectionSkeleton() {
  return (
    <div className="py-24 px-6 flex justify-center">
      <div className="w-full max-w-7xl space-y-6">
        <div className="h-10 w-72 mx-auto bg-gray-200/60 rounded-lg animate-pulse" />
        <div className="h-5 w-96 mx-auto bg-gray-200/40 rounded-lg animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mt-10">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-48 bg-gray-200/40 rounded-3xl animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F5F5DC]">

      <Navbar />

      <Hero />

      <Features />

      <HowItWorks />

      <About />

      <Stats />

      <RecognitionDemo />

      <Testimonials />

      <FAQ />

      <Footer />

    </main>
  );
}