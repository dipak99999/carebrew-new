'use client'

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SolutionsContent } from "@/components/sections/SolutionsContent";

export default function SolutionsPage() {
  return (
    <>
      <Header />
      <main>
        <SolutionsContent />
      </main>
      <Footer />
    </>
  );
}
