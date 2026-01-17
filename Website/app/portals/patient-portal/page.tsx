'use client'

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PatientPortalContent } from "@/components/sections/PatientPortalContent";

export default function PatientPortalPage() {
  return (
    <>
      <Header />
      <main>
        <PatientPortalContent />
      </main>
      <Footer />
    </>
  );
}
