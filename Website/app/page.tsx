import { Header } from "@/components/layout/Header"
import { HeroSection } from "@/components/sections/HeroSection"
import { ProductsSection } from "@/components/sections/ProductsSection"
import { StatsSection } from "@/components/sections/StatsSection"
import { FeaturesSection } from "@/components/sections/FeaturesSection"
import { HowItWorksSection } from "@/components/sections/HowItWorksSection"
import { TestimonialsSection } from "@/components/sections/TestimonialsSection"
import { IntegrationsSection } from "@/components/sections/IntegrationsSection"
import { CTASection } from "@/components/sections/CTASection"
import { Footer } from "@/components/layout/Footer"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <HeroSection />
        <ProductsSection />
        <StatsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <IntegrationsSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}
