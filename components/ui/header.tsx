"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiOutlineMenuAlt3, HiOutlineX } from "react-icons/hi";
import { HiOutlineExclamationTriangle } from "react-icons/hi2";
import LogoIcon from "@/components/ui/logo-icon";

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-50">
      <div className="mx-auto max-w-6xl px-4 pt-3 sm:px-8">
        <div className="flex h-[4.6rem] items-center justify-between rounded-[1.6rem] border border-border/50 bg-white px-4 shadow-sm sm:px-5">
          {/* Logo */}
          <Link href="/" className="group flex items-center gap-2.5">
            <LogoIcon className="w-10 h-10 rounded-[1rem] shadow-[0_12px_28px_-16px_rgba(0,135,81,0.75)] transition-shadow duration-300 group-hover:shadow-glow" />
            <div className="leading-none">
              <span className="block text-[1.02rem] font-bold tracking-tight text-foreground">
                Signal<span className="text-green-primary">Benin</span>
              </span>
              <span className="mt-1 hidden text-[0.68rem] uppercase tracking-[0.26em] text-muted-light sm:block">
                Signalement citoyen
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1.5 rounded-full border border-border/70 bg-white/80 p-1.5 shadow-[0_12px_24px_-22px_rgba(15,23,42,0.55)] md:flex">
            <Link
              href="/"
              className={`relative rounded-full px-4 py-2 text-[0.8125rem] font-medium transition-all duration-200 ${
                pathname === "/"
                  ? "bg-green-50 text-green-primary"
                  : "text-muted hover:bg-surface hover:text-foreground"
              }`}
            >
              Accueil
              {pathname === "/" && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-green-primary"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
            </Link>
            <div className="mx-1.5 h-6 w-px bg-border" />
            <Link href="/report/new">
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-br from-green-light via-green-primary to-green-dark px-5 py-2.5 text-[0.8125rem] font-semibold text-white shadow-[0_14px_28px_-18px_rgba(0,135,81,0.75)] transition-all duration-200"
              >
                <HiOutlineExclamationTriangle className="h-4 w-4" />
                Signaler
              </motion.div>
            </Link>
          </nav>

          {/* Mobile menu button */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-2xl p-2.5 text-muted transition-colors hover:bg-surface hover:text-foreground md:hidden"
            aria-label="Menu"
          >
            {menuOpen ? (
              <HiOutlineX className="h-5 w-5" />
            ) : (
              <HiOutlineMenuAlt3 className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="mx-4 mt-2 overflow-hidden rounded-[1.5rem] border border-white/70 bg-white/95 shadow-[0_24px_70px_-30px_rgba(15,23,42,0.35)] backdrop-blur-xl sm:mx-8 md:hidden"
          >
            <nav className="flex flex-col gap-0.5 p-3">
              <Link
                href="/"
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-4 py-3 text-sm font-medium transition-all ${
                  pathname === "/"
                    ? "bg-green-50 text-green-primary"
                    : "text-muted hover:bg-surface hover:text-foreground"
                }`}
              >
                Accueil
              </Link>
              <div className="mx-2 my-1.5 h-px bg-border/60" />
              <Link
                href="/report/new"
                onClick={() => setMenuOpen(false)}
                className="mx-2 flex items-center justify-center gap-2 rounded-xl bg-green-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-dark"
              >
                <HiOutlineExclamationTriangle className="h-4 w-4" />
                Signaler un problème
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
