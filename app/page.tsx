"use client"

import { Navbar } from "@/components/landing/navbar"
import { HeroSection } from "@/components/landing/hero-section"
import { InfoCards } from "@/components/landing/info-cards"
import { PricingSection } from "@/components/landing/pricing-section"
import { DocsSection } from "@/components/landing/docs-section"
import { Footer } from "@/components/landing/footer"
import { DebugPanel } from "@/components/debug-panel"

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <HeroSection />
      <InfoCards />
      <PricingSection />
      <DocsSection />
      <Footer />
      <DebugPanel />
    </main>
  )
}
