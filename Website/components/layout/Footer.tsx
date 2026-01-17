'use client'

import { motion } from "framer-motion";
import { Linkedin, Twitter, Youtube, Facebook, Mail, ArrowRight, Sparkles, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const footerLinks = {
  products: [
    { name: "Patient Portal", href: "/portals/patient-portal" },
    { name: "Doctor Portal", href: "/portals/doctor-portal" },
    { name: "Hospital Admin Portal", href: "/portals/hospital-admin-portal" },
    { name: "Agency Portal", href: "/portals/agency-portal" },
    { name: "Insurance Portal", href: "/portals/insurance-portal" },
    { name: "Super Admin Portal", href: "/portals/super-admin-portal" },
  ],
  solutions: [
    { name: "For Hospitals", href: "/portals/hospital-admin-portal" },
    { name: "For Doctors", href: "/portals/doctor-portal" },
    { name: "For Medical Tourism", href: "/portals/agency-portal" },
    { name: "For Insurance", href: "/portals/insurance-portal" },
    { name: "For Patients", href: "/portals/patient-portal" },
  ],
  resources: [
    { name: "Documentation", href: "#" },
    { name: "Blog", href: "#" },
    { name: "Case Studies", href: "#" },
    { name: "Webinars", href: "#" },
    { name: "Support Center", href: "#" },
  ],
  company: [
    { name: "About Us", href: "#" },
    { name: "Careers", href: "#", badge: "We're hiring!" },
    { name: "Contact", href: "#" },
    { name: "Partners", href: "#" },
    { name: "Press Kit", href: "#" },
  ],
};

const socialLinks = [
  { name: "LinkedIn", icon: Linkedin, href: "#" },
  { name: "Twitter", icon: Twitter, href: "#" },
  { name: "YouTube", icon: Youtube, href: "#" },
  { name: "Facebook", icon: Facebook, href: "#" },
];

export function Footer() {
  return (
    <footer className="relative bg-gradient-to-br from-muted/50 via-background to-muted/30 overflow-hidden">
      {/* Floating Orbs Background */}
      <motion.div
        className="absolute top-20 left-10 w-64 h-64 rounded-full bg-primary/5 blur-3xl"
        animate={{
          x: [0, 50, 0],
          y: [0, 30, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-40 right-10 w-80 h-80 rounded-full bg-secondary/5 blur-3xl"
        animate={{
          x: [0, -40, 0],
          y: [0, -30, 0],
          scale: [1.1, 1, 1.1],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 3 }}
      />

      {/* Animated Top Border */}
      <div className="h-1 relative overflow-hidden">
        <motion.div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(90deg, hsl(152, 55%, 32%), hsl(158, 60%, 42%), hsl(165, 70%, 38%), hsl(152, 55%, 32%))',
            backgroundSize: '300% 100%',
          }}
          animate={{
            backgroundPosition: ['0% 0%', '100% 0%', '0% 0%'],
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
        />
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 relative z-10">
        {/* Main Footer Content */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 lg:gap-12">
          {/* Company Info with 3D Logo */}
          <div className="col-span-2 md:col-span-3 lg:col-span-2">
            {/* 3D Logo */}
            <motion.div
              className="flex items-center gap-3 mb-6"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <motion.div
                className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center relative"
                whileHover={{
                  scale: 1.1,
                  rotateY: 15,
                  boxShadow: '0 15px 30px rgba(34, 197, 94, 0.4)',
                }}
                style={{
                  transformStyle: 'preserve-3d',
                  boxShadow: '0 8px 20px rgba(34, 197, 94, 0.25)',
                }}
              >
                <span className="text-white font-display font-bold text-xl">C+</span>
                <div className="absolute inset-0 rounded-xl bg-gradient-to-b from-white/30 to-transparent" />
              </motion.div>
              <span className="font-display font-bold text-xl text-foreground">
                CareBrew<span className="text-primary">+</span>
              </span>
            </motion.div>

            <motion.p
              className="text-muted-foreground mb-6 max-w-xs"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              Transforming healthcare through intelligent technology. Seamless operations, trusted care.
            </motion.p>

            {/* 3D Social Links */}
            <div className="flex gap-3 perspective-1200">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.2 + index * 0.1 }}
                  whileHover={{
                    y: -8,
                    rotateX: 15,
                    scale: 1.15,
                    boxShadow: '0 15px 30px rgba(34, 197, 94, 0.3)',
                  }}
                  className="group w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary hover:bg-gradient-to-br hover:from-primary hover:to-secondary hover:text-white transition-all duration-300 relative overflow-hidden"
                  aria-label={social.name}
                  style={{
                    transformStyle: 'preserve-3d',
                    boxShadow: '0 5px 15px rgba(0,0,0,0.1)',
                  }}
                >
                  <social.icon className="w-5 h-5 relative z-10" />
                  {/* Shine Effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                    initial={{ x: '-100%' }}
                    whileHover={{ x: '100%' }}
                    transition={{ duration: 0.5 }}
                  />
                </motion.a>
              ))}
            </div>
          </div>

          {/* Links Columns with 3D Hover */}
          {[
            { title: "Products", links: footerLinks.products },
            { title: "Solutions", links: footerLinks.solutions },
            { title: "Resources", links: footerLinks.resources },
            { title: "Company", links: footerLinks.company },
          ].map((column, columnIndex) => (
            <motion.div
              key={column.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 * columnIndex }}
            >
              <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
                <motion.span
                  className="w-2 h-2 rounded-full bg-primary"
                  animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{ duration: 2, repeat: Infinity, delay: columnIndex * 0.3 }}
                />
                {column.title}
              </h3>
              <ul className="space-y-3">
                {column.links.map((link, linkIndex) => (
                  <motion.li
                    key={link.name}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: 0.1 * linkIndex }}
                  >
                    <Link href={link.href}>
                      <motion.span
                        className="text-muted-foreground hover:text-primary transition-colors text-sm inline-flex items-center gap-2 group cursor-pointer"
                        whileHover={{ x: 5 }}
                      >
                        <motion.span
                          className="w-0 h-px bg-primary group-hover:w-2 transition-all duration-300"
                        />
                        {link.name}
                        {link.badge && (
                          <motion.span
                            className="px-2 py-0.5 text-xs rounded-full bg-gradient-to-r from-primary to-secondary text-white"
                            animate={{
                              boxShadow: [
                                '0 0 10px rgba(34, 197, 94, 0.3)',
                                '0 0 20px rgba(34, 197, 94, 0.5)',
                                '0 0 10px rgba(34, 197, 94, 0.3)',
                              ]
                            }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            {link.badge}
                          </motion.span>
                        )}
                      </motion.span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Newsletter with 3D Effects */}
        <motion.div
          className="mt-16 pt-8 border-t border-border/50"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div>
              <h3 className="font-display font-semibold text-foreground mb-2 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Stay updated with healthcare tech insights
              </h3>
              <p className="text-muted-foreground text-sm">
                Get the latest news, updates, and industry insights delivered to your inbox.
              </p>
            </div>
            <motion.div
              className="flex gap-3 perspective-1200"
              whileHover={{ scale: 1.02 }}
            >
              <div className="relative group">
                <motion.div
                  className="absolute -inset-1 rounded-xl bg-gradient-to-r from-primary/30 to-secondary/30 opacity-0 group-focus-within:opacity-100 blur-lg transition-opacity duration-300"
                />
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="w-64 pl-12 pr-4 py-3 rounded-xl bg-card border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-300"
                  />
                </div>
              </div>
              <motion.div
                whileHover={{
                  scale: 1.05,
                  y: -3,
                  rotateX: 5,
                }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                <Button
                  variant="hero"
                  className="group relative overflow-hidden"
                  style={{
                    boxShadow: '0 10px 25px rgba(34, 197, 94, 0.3)',
                  }}
                >
                  <motion.span
                    className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0"
                    animate={{
                      x: ['-100%', '100%'],
                    }}
                    transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                  />
                  <span className="relative z-10 flex items-center gap-2">
                    Subscribe
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        {/* Bottom Bar with 3D Elements */}
        <motion.div
          className="mt-12 pt-8 border-t border-border/50"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <motion.p
              className="text-muted-foreground text-sm flex items-center gap-2"
              whileHover={{ x: 3 }}
            >
              © 2024 CareBrew+ Healthcare Technologies. Made with{" "}
              <motion.span
                animate={{
                  scale: [1, 1.2, 1],
                }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <Heart className="w-4 h-4 text-red-500 inline" fill="currentColor" />
              </motion.span>{" "}
              for healthcare.
            </motion.p>
            <div className="flex flex-wrap gap-6 text-sm">
              {["Privacy Policy", "Terms of Service", "Cookie Policy", "HIPAA Compliance"].map((link, index) => (
                <motion.a
                  key={link}
                  href="#"
                  className="text-muted-foreground hover:text-primary transition-colors relative group"
                  whileHover={{ y: -2 }}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                >
                  {link}
                  <motion.span
                    className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-primary to-secondary group-hover:w-full transition-all duration-300"
                  />
                </motion.a>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Decorative Gradient */}
      <div className="h-1 bg-gradient-to-r from-primary via-secondary to-accent opacity-50" />
    </footer>
  );
}
