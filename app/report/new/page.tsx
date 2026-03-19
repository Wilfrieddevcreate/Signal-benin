"use client";

import { motion } from "framer-motion";
import ReportForm from "@/components/forms/report-form";

export default function NewReportPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-10 sm:px-8 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          Nouveau signalement
        </h1>
        <p className="mt-2 text-muted">
          Décrivez le problème, localisez-le et envoyez.
        </p>
      </motion.div>

      <ReportForm />
    </div>
  );
}
