"use client";

import { Suspense, useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  HiOutlineArrowRight,
  HiOutlineCamera,
  HiOutlineCheckCircle,
  HiOutlineXMark,
  HiOutlineClock,
  HiOutlineCurrencyDollar,
  HiOutlineMapPin,
  HiOutlinePaperAirplane,
  HiOutlineShieldCheck,
} from "react-icons/hi2";
import Button from "@/components/ui/button";

const steps = [
  {
    icon: HiOutlineCamera,
    title: "Prenez une photo",
    description:
      "Capturez le problème directement depuis votre téléphone. Une image vaut mille mots.",
  },
  {
    icon: HiOutlineMapPin,
    title: "Localisez le problème",
    description:
      "La géolocalisation GPS détecte automatiquement l'emplacement exact du problème.",
  },
  {
    icon: HiOutlinePaperAirplane,
    title: "Envoyez le signalement",
    description:
      "Votre signalement est enregistré et transmis instantanément aux autorités.",
  },
];

const stats = [
  {
    icon: HiOutlineCurrencyDollar,
    value: "100%",
    label: "Gratuit",
  },
  {
    icon: HiOutlineShieldCheck,
    value: "Aucune",
    label: "Inscription requise",
  },
  {
    icon: HiOutlineClock,
    value: "24/7",
    label: "Disponible",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.5, ease: "easeOut" as const },
  }),
};

function SuccessToast() {
  const searchParams = useSearchParams();
  const success = searchParams.get("success");
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!success) return;
    // Use a microtask to avoid synchronous setState in effect body
    const frame = requestAnimationFrame(() => setVisible(true));
    const timer = setTimeout(() => setVisible(false), 10000);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); };
  }, [success]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -20, x: "-50%" }}
          animate={{ opacity: 1, y: 0, x: "-50%" }}
          exit={{ opacity: 0, y: -20, x: "-50%" }}
          className="fixed left-1/2 top-24 z-[60] w-[90%] max-w-lg"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-green-primary/20 bg-white px-5 py-4 text-sm text-green-primary shadow-lg">
            <HiOutlineCheckCircle className="h-5 w-5 flex-shrink-0" />
            <span className="flex-1">Votre signalement a été envoyé avec succès !</span>
            <button onClick={() => setVisible(false)} className="p-1 text-muted hover:text-foreground">
              <HiOutlineXMark className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function HomePage() {
  return (
    <div className="page-shell">
      <Suspense>
        <SuccessToast />
      </Suspense>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 hero-grid" />
        <div className="absolute inset-0 bg-gradient-to-b from-green-50/80 via-white/55 to-white" />
        <div className="absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full bg-green-primary/[0.04] blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-[400px] w-[400px] rounded-full bg-yellow-accent/[0.06] blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-10 lg:pb-24 lg:pt-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="glass-panel rounded-[2rem] px-6 py-12 text-center sm:px-10 lg:px-14 lg:py-16"
          >
            <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-green-primary/10 px-4 py-2 text-sm font-semibold text-green-primary shadow-[0_12px_24px_-22px_rgba(0,135,81,0.7)]">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-primary/60" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-green-primary" />
              </span>
              Plateforme citoyenne du Bénin
            </div>

            <h1 className="mx-auto max-w-4xl text-[2.6rem] font-extrabold leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-[4.15rem]">
              Signalez les problèmes
              <br />
              <span className="bg-gradient-to-r from-green-dark via-green-primary to-green-light bg-clip-text text-transparent">
                urbains
              </span>{" "}
              de votre ville
            </h1>

            <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
              Routes dégradées, éclairage en panne, déchets accumulés — prenez
              une photo, localisez et envoyez.{" "}
              <span className="font-semibold text-foreground">
                Sans inscription.
              </span>
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-muted">
              <span className="rounded-full border border-border/70 bg-white/70 px-4 py-2">
                Rapide sur mobile
              </span>
              <span className="rounded-full border border-border/70 bg-white/70 px-4 py-2">
                Géolocalisation précise
              </span>
              <span className="rounded-full border border-border/70 bg-white/70 px-4 py-2">
                Suivi transparent
              </span>
            </div>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/report/new">
                <Button size="lg" className="gap-2">
                  Signaler un problème
                  <HiOutlineArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="relative -mt-6 pb-20 sm:pb-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.5 }}
            className="glass-panel grid grid-cols-3 divide-x divide-border/60 rounded-[1.75rem]"
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center px-3 py-7 sm:py-8"
              >
                <stat.icon className="mb-3 hidden h-6 w-6 text-green-primary sm:block" />
                <div className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {stat.value}
                </div>
                <div className="mt-1 text-center text-xs text-muted sm:text-sm">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <span className="section-eyebrow mb-4">Simple & rapide</span>
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Comment ça marche ?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-muted">
              3 étapes simples pour contribuer à améliorer votre ville
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-3 lg:gap-8">
            {steps.map((step, i) => (
              <motion.div
                key={step.title}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                className="premium-card group relative rounded-[1.75rem] p-8 transition-all duration-300 hover:border-green-primary/25 lg:p-9"
              >
                <div className="absolute -top-3.5 left-8 flex h-7 w-7 items-center justify-center rounded-full bg-green-primary text-xs font-bold text-white shadow-md">
                  {i + 1}
                </div>

                <div className="ringed-icon mb-6 flex h-14 w-14 items-center justify-center rounded-[1.25rem] border border-green-primary/10 bg-gradient-to-br from-green-primary/10 via-white to-yellow-50 transition-colors group-hover:bg-green-primary/12">
                  <step.icon className="h-7 w-7 text-green-primary" />
                </div>

                <h3 className="mb-2 text-lg font-bold text-foreground">
                  {step.title}
                </h3>
                <p className="text-[0.925rem] leading-relaxed text-muted">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="noise-overlay relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-green-primary via-green-dark to-[#084f33] p-10 text-center shadow-[0_40px_100px_-48px_rgba(0,107,64,0.85)] sm:p-16 lg:p-20"
          >
            <div className="absolute right-0 top-0 h-80 w-80 translate-x-1/3 -translate-y-1/2 rounded-full bg-white/[0.07]" />
            <div className="absolute bottom-0 left-0 h-60 w-60 -translate-x-1/3 translate-y-1/2 rounded-full bg-white/[0.04]" />
            <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/[0.02]" />

            <div className="relative">
              <h2 className="mb-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                Votre ville a besoin
                <br className="hidden sm:block" /> de vous
              </h2>
              <p className="mx-auto mb-10 max-w-xl text-lg leading-relaxed text-white/75 sm:text-xl">
                Chaque signalement contribue à améliorer le cadre de vie de
                tous les citoyens. Agissez maintenant.
              </p>
              <Link href="/report/new">
                <Button variant="secondary" size="lg" className="gap-2">
                  Faire un signalement
                  <HiOutlineArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
