"use client";

import { motion } from "framer-motion";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="premium-card flex flex-col items-center justify-center py-16 px-6 text-center rounded-[2rem]"
    >
      <div className="ringed-icon w-16 h-16 rounded-[1.35rem] bg-gradient-to-br from-green-primary/10 via-white to-yellow-50 flex items-center justify-center text-muted mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-sm text-muted max-w-sm mb-6">{description}</p>
      {action}
    </motion.div>
  );
}
