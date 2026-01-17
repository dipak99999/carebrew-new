'use client'

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AdminPortalContent } from "@/components/sections/AdminPortalContent";

export default function SuperAdminPortalPage() {
  return (
    <>
      <Header />
      <main>
        <AdminPortalContent />
      </main>
      <Footer />
    </>
  );
}
