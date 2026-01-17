'use client'

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { DoctorPortalContent } from "@/components/sections/DoctorPortalContent";

export default function DoctorPortalPage() {
  return (
    <>
      <Header />
      <main>
        <DoctorPortalContent />
      </main>
      <Footer />
    </>
  );
}
