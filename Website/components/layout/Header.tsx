'use client'

import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu, X, ChevronDown, ChevronRight, User, Stethoscope, Building2,
  Globe, Shield, Settings, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";
import Link from "next/link";

const portals = [
  {
    name: "Patient Portal",
    description: "Health records & treatment",
    href: "/portals/patient-portal",
    icon: User,
    registerUrl: "http://localhost:3000/register",
  },
  {
    name: "Doctor Portal",
    description: "Cases & consultations",
    href: "/portals/doctor-portal",
    icon: Stethoscope,
    registerUrl: "http://localhost:8002/register",
  },
  {
    name: "Hospital Admin",
    description: "Operations & compliance",
    href: "/portals/hospital-admin-portal",
    icon: Building2,
    registerUrl: "http://localhost:8003/register",
  },
  {
    name: "Agency Portal",
    description: "Medical tourism",
    href: "/portals/agency-portal",
    icon: Globe,
    registerUrl: "#",
  },
  {
    name: "Insurance Portal",
    description: "Claims & processing",
    href: "/portals/insurance-portal",
    icon: Shield,
    registerUrl: "#",
  },
  {
    name: "Super Admin",
    description: "Platform control",
    href: "/portals/super-admin-portal",
    icon: Settings,
    registerUrl: "#",
  },
];

const navigation = [
  { name: "Features", href: "/features" },
  { name: "Solutions", href: "/solutions" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Check if current path matches nav item
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return pathname === "/";
    return pathname.startsWith(href);
  };

  // Check if any portal is active
  const isPortalActive = portals.some(portal => pathname.startsWith(portal.href));

  // Get current portal's register URL
  const getCurrentPortalRegisterUrl = () => {
    const currentPortal = portals.find(portal => pathname.startsWith(portal.href));
    return currentPortal?.registerUrl || "#";
  };

  // Get current portal's name for button text
  const getCurrentPortalName = () => {
    const currentPortal = portals.find(portal => pathname.startsWith(portal.href));
    if (!currentPortal) return "";
    // Extract short name (e.g., "Patient Portal" -> "Patient", "Hospital Admin" -> "Hospital")
    return currentPortal.name.split(" ")[0];
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setProductsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setProductsOpen(false), 150);
  };

  return (
    <header
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        isScrolled
          ? "bg-background/95 backdrop-blur-xl shadow-lg shadow-black/5 border-b border-border/50"
          : "bg-background/80 backdrop-blur-md"
      )}
    >
      <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <img
              src="/logo.png"
              alt="CareBrew+"
              className="h-10 w-auto"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex lg:items-center lg:gap-1">
            {/* Products Dropdown */}
            <div
              ref={dropdownRef}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              className="relative"
            >
              <button
                className={cn(
                  "flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                  productsOpen || isPortalActive
                    ? "text-primary bg-primary/10"
                    : "text-foreground/70 hover:text-foreground hover:bg-muted/50"
                )}
              >
                Products
                <ChevronDown className={cn(
                  "w-4 h-4 transition-transform duration-200",
                  productsOpen && "rotate-180"
                )} />
              </button>

              {/* Dropdown Menu */}
              <AnimatePresence>
                {productsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute top-full left-0 mt-2 w-[320px] bg-popover border border-border rounded-xl shadow-xl overflow-hidden"
                  >
                    <div className="p-2">
                      {portals.map((portal) => {
                        const IconComponent = portal.icon;
                        const active = pathname.startsWith(portal.href);
                        return (
                          <Link
                            key={portal.name}
                            href={portal.href}
                            onClick={() => setProductsOpen(false)}
                            className={cn(
                              "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group",
                              active
                                ? "bg-primary/10 text-primary"
                                : "hover:bg-muted"
                            )}
                          >
                            <div className={cn(
                              "w-9 h-9 rounded-lg flex items-center justify-center transition-colors",
                              active
                                ? "bg-primary text-white"
                                : "bg-muted group-hover:bg-primary/10 text-muted-foreground group-hover:text-primary"
                            )}>
                              <IconComponent className="w-4 h-4" />
                            </div>
                            <div className="flex-1">
                              <div className={cn(
                                "text-sm font-medium",
                                active ? "text-primary" : "text-foreground"
                              )}>
                                {portal.name}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {portal.description}
                              </div>
                            </div>
                            {active && (
                              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                            )}
                          </Link>
                        );
                      })}
                    </div>
                    <div className="p-2 border-t border-border bg-muted/30">
                      <Link
                        href="/features"
                        onClick={() => setProductsOpen(false)}
                        className="flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 transition-colors"
                      >
                        View all features
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Nav Links */}
            {navigation.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
                    active
                      ? "text-primary"
                      : "text-foreground/70 hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  {item.name}
                  {active && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="hidden lg:flex lg:items-center lg:gap-2">
            <ThemeToggle />
            {isPortalActive && (
              <Link href={getCurrentPortalRegisterUrl()} target="_blank">
                <Button variant="hero" size="sm" className="shadow-md shadow-primary/20">
                  Get Started with {getCurrentPortalName()}
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={cn(
                "w-9 h-9 rounded-lg flex items-center justify-center transition-colors",
                mobileMenuOpen ? "bg-primary text-white" : "bg-muted text-foreground"
              )}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-t border-border bg-background"
          >
            <div className="container mx-auto px-4 py-4 space-y-1">
              {/* Products Accordion */}
              <div>
                <button
                  onClick={() => setMobileProductsOpen(!mobileProductsOpen)}
                  className={cn(
                    "flex items-center justify-between w-full px-3 py-2.5 rounded-lg transition-colors",
                    mobileProductsOpen || isPortalActive ? "bg-primary/10 text-primary" : "hover:bg-muted"
                  )}
                >
                  <span className="font-medium">Products</span>
                  <ChevronDown className={cn(
                    "w-4 h-4 transition-transform",
                    mobileProductsOpen && "rotate-180"
                  )} />
                </button>

                <AnimatePresence>
                  {mobileProductsOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-1 ml-3 border-l-2 border-border pl-3 space-y-1"
                    >
                      {portals.map((portal) => {
                        const IconComponent = portal.icon;
                        const active = pathname.startsWith(portal.href);
                        return (
                          <Link
                            key={portal.name}
                            href={portal.href}
                            onClick={() => {
                              setMobileMenuOpen(false);
                              setMobileProductsOpen(false);
                            }}
                            className={cn(
                              "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                              active ? "bg-primary/10 text-primary" : "hover:bg-muted"
                            )}
                          >
                            <IconComponent className="w-4 h-4" />
                            <span className="text-sm font-medium">{portal.name}</span>
                            {active && <div className="w-1.5 h-1.5 rounded-full bg-primary ml-auto" />}
                          </Link>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Nav Links */}
              {navigation.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      "flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors",
                      active ? "bg-primary/10 text-primary" : "hover:bg-muted"
                    )}
                  >
                    <span className="font-medium">{item.name}</span>
                    {active && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                  </Link>
                );
              })}

              {/* CTA Button - Only show on portal pages */}
              {isPortalActive && (
                <div className="pt-3 mt-3 border-t border-border">
                  <Link href={getCurrentPortalRegisterUrl()} target="_blank" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="hero" className="w-full">
                      Get Started with {getCurrentPortalName()}
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
