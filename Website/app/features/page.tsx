'use client'

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FeaturesContent } from "@/components/sections/FeaturesContent";

export default function FeaturesPage() {
  return (
    <>
      <Header />
      <main>
        <FeaturesContent />
      </main>
      <Footer />
    </>
  );
}
