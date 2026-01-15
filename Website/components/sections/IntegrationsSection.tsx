'use client'

import { motion } from "framer-motion";

const integrations = [
  { name: "FHIR R4", category: "Healthcare Standards" },
  { name: "HL7", category: "Healthcare Standards" },
  { name: "DICOM", category: "Healthcare Standards" },
  { name: "AWS", category: "Cloud" },
  { name: "Azure", category: "Cloud" },
  { name: "Google Cloud", category: "Cloud" },
  { name: "Stripe", category: "Payments" },
  { name: "Razorpay", category: "Payments" },
  { name: "Twilio", category: "Communication" },
  { name: "SendGrid", category: "Communication" },
  { name: "WhatsApp", category: "Communication" },
  { name: "Roche", category: "Lab Equipment" },
  { name: "Siemens", category: "Lab Equipment" },
  { name: "Abbott", category: "Lab Equipment" },
  { name: "ABHA", category: "Government" },
  { name: "NHS", category: "Government" },
];

export function IntegrationsSection() {
  return (
    <section className="py-20 lg:py-28 relative overflow-hidden bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Integrations
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-foreground">
            Seamless <span className="gradient-text">Integrations</span>
          </h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            CareBrew+ connects with the tools you already use
          </p>
        </motion.div>

        {/* Marquee Container */}
        <div className="relative overflow-hidden py-8">
          {/* Gradient Masks */}
          <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-muted/100 to-transparent z-10" />
          <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-muted/100 to-transparent z-10" />

          {/* First Row - Moving Left */}
          <motion.div
            className="flex gap-6 mb-6"
            animate={{ x: [0, -1920] }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          >
            {[...integrations, ...integrations, ...integrations].map((integration, index) => (
              <div
                key={`row1-${index}`}
                className="flex-shrink-0 px-8 py-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors cursor-pointer group"
              >
                <span className="font-semibold text-foreground group-hover:text-primary transition-colors whitespace-nowrap">
                  {integration.name}
                </span>
              </div>
            ))}
          </motion.div>

          {/* Second Row - Moving Right */}
          <motion.div
            className="flex gap-6"
            animate={{ x: [-1920, 0] }}
            transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
          >
            {[...[...integrations].reverse(), ...integrations, ...integrations].map((integration, index) => (
              <div
                key={`row2-${index}`}
                className="flex-shrink-0 px-8 py-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors cursor-pointer group"
              >
                <span className="font-semibold text-foreground group-hover:text-primary transition-colors whitespace-nowrap">
                  {integration.name}
                </span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Bottom Text */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-muted-foreground mt-8"
        >
          And <span className="font-semibold text-foreground">50+ more</span> integrations available
        </motion.p>
      </div>
    </section>
  );
}
