"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HiOutlineMapPin } from "react-icons/hi2";
import LogoIcon from "@/components/ui/logo-icon";

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="mt-auto pb-6 pt-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mesh-surface noise-overlay rounded-[2rem] border border-white/70 px-6 py-10 shadow-[0_30px_80px_-40px_rgba(15,23,42,0.35)] sm:px-8 lg:px-10">
          <div className="grid gap-8 sm:grid-cols-3">
            {/* Brand */}
            <div>
              <div className="mb-3 flex items-center gap-2.5">
                <LogoIcon className="w-10 h-10 rounded-[1rem]" />
                <div>
                  <span className="block font-bold tracking-tight text-foreground">
                    Signal<span className="text-green-primary">Benin</span>
                  </span>
                  <span className="text-[0.7rem] uppercase tracking-[0.24em] text-muted-light">
                    Bénin
                  </span>
                </div>
              </div>
              <p className="max-w-xs text-sm leading-relaxed text-muted">
                Plateforme citoyenne de signalement des problèmes urbains au
                Bénin.
              </p>
              <div className="mt-5 flex gap-1.5">
                <div className="h-1.5 w-8 rounded-full bg-green-primary" />
                <div className="h-1.5 w-8 rounded-full bg-yellow-accent" />
                <div className="h-1.5 w-8 rounded-full bg-red-alert" />
              </div>
            </div>

            {/* Action */}
            <div>
              <h4 className="mb-4 text-sm font-semibold text-foreground">
                Action
              </h4>
              <nav className="flex flex-col gap-2.5">
                <Link
                  href="/report/new"
                  className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-green-primary"
                >
                  <HiOutlineMapPin className="h-4 w-4" />
                  Signaler un problème
                </Link>
              </nav>
            </div>

            {/* About */}
            <div>
              <h4 className="mb-4 text-sm font-semibold text-foreground">
                À propos
              </h4>
              <p className="text-sm leading-relaxed text-muted">
                Ensemble, contribuons à un meilleur cadre de vie dans nos
                villes. Chaque signalement documente le terrain et aide à mieux
                prioriser les interventions.
              </p>
              <div className="mt-5 inline-flex items-center rounded-full border border-green-primary/10 bg-white/70 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-green-primary">
                Participation ouverte
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-border/60 pt-6">
            <p className="text-center text-xs text-muted-light">
              &copy; {new Date().getFullYear()} SignalBenin — Cotonou, Bénin
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
