"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export default function Card({
  children,
  className = "",
  hover = false,
  onClick,
}: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={
        hover
          ? {
              y: -4,
              boxShadow: "0 26px 54px -28px rgba(15,23,42,0.28)",
            }
          : undefined
      }
      onClick={onClick}
      className={`premium-card rounded-[1.75rem] p-6 ${
        hover
          ? "cursor-pointer transition-colors hover:border-green-primary/25 hover:bg-white"
          : ""
      } ${className}`}
    >
      {children}
    </motion.div>
  );
}
