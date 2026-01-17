'use client'

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { InsurancePortalContent } from "@/components/sections/InsurancePortalContent";

export default function InsurancePortalPage() {
  return (
    <>
      <Header />
      <main>
        <InsurancePortalContent />
      </main>
      <Footer />
    </>
  );
}
