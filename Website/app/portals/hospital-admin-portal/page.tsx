'use client'

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { HospitalPortalContent } from "@/components/sections/HospitalPortalContent";

export default function HospitalAdminPortalPage() {
  return (
    <>
      <Header />
      <main>
        <HospitalPortalContent />
      </main>
      <Footer />
    </>
  );
}
