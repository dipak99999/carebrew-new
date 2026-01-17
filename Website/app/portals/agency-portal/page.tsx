'use client'

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AgencyPortalContent } from "@/components/sections/AgencyPortalContent";

export default function AgencyPortalPage() {
  return (
    <>
      <Header />
      <main>
        <AgencyPortalContent />
      </main>
      <Footer />
    </>
  );
}
