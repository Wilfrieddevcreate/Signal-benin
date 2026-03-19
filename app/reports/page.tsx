"use client";

import { Suspense, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  HiOutlineCheckCircle,
  HiOutlineClipboardDocumentList,
  HiOutlineMapPin,
  HiOutlinePlus,
} from "react-icons/hi2";
import Card from "@/components/ui/card";
import Badge from "@/components/ui/badge";
import Button from "@/components/ui/button";
import CategoryIcon from "@/components/ui/category-icon";
import EmptyState from "@/components/ui/empty-state";
import { CardSkeleton } from "@/components/ui/skeleton";
import {
  CATEGORIES,
  STATUSES,
  getCategoryLabel,
  getStatusInfo,
} from "@/lib/constants";

interface Report {
  id: string;
  title: string;
  description: string;
  category: string;
  imageUrl: string | null;
  status: string;
  createdAt: string;
  latitude: number;
  longitude: number;
}

export default function ReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ReportsContent />
    </Suspense>
  );
}

function ReportsContent() {
  const searchParams = useSearchParams();
  const success = searchParams.get("success");

  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    async function fetchReports() {
      setLoading(true);
      const params = new URLSearchParams();
      if (categoryFilter) params.set("category", categoryFilter);
      if (statusFilter) params.set("status", statusFilter);

      const res = await fetch(`/api/reports?${params}`);
      const data = await res.json();
      setReports(data);
      setLoading(false);
    }

    fetchReports();
  }, [categoryFilter, statusFilter]);

  return (
    <div className="page-shell">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel mb-8 flex items-center gap-3 rounded-[1.5rem] border border-green-primary/15 px-5 py-4 text-sm text-green-primary"
          >
            <HiOutlineCheckCircle className="h-5 w-5 flex-shrink-0" />
            Votre signalement a été envoyé avec succès !
          </motion.div>
        )}

        <section className="mesh-surface rounded-[2rem] border border-white/70 px-6 py-8 shadow-[0_24px_70px_-34px_rgba(15,23,42,0.3)] sm:px-8 lg:px-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <span className="section-eyebrow mb-4">Signalements publics</span>
              <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
                Signalements
              </h1>
              <p className="mt-2 max-w-2xl leading-relaxed text-muted">
                Explorez les incidents déclarés par les citoyens, filtrez par
                catégorie ou statut et repérez les zones qui demandent une
                attention rapide.
              </p>
              <p className="mt-3 text-sm text-muted">
                {loading
                  ? "Chargement..."
                  : `${reports.length} signalement${
                      reports.length !== 1 ? "s" : ""
                    }`}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/map">
                <Button variant="outline" className="w-full gap-2 sm:w-auto">
                  <HiOutlineMapPin className="h-4 w-4" />
                  Voir la carte
                </Button>
              </Link>
              <Link href="/report/new">
                <Button className="w-full gap-2 sm:w-auto">
                  <HiOutlinePlus className="h-4 w-4" />
                  Nouveau signalement
                </Button>
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="min-w-52 rounded-2xl border border-border/80 bg-white/90 px-4 py-3 text-sm shadow-[0_12px_28px_-24px_rgba(15,23,42,0.45)] transition-all focus:border-green-primary/40 focus:outline-none focus:ring-4 focus:ring-green-primary/10"
            >
              <option value="">Toutes catégories</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="min-w-48 rounded-2xl border border-border/80 bg-white/90 px-4 py-3 text-sm shadow-[0_12px_28px_-24px_rgba(15,23,42,0.45)] transition-all focus:border-green-primary/40 focus:outline-none focus:ring-4 focus:ring-green-primary/10"
            >
              <option value="">Tous statuts</option>
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        <div className="mt-10">
          {loading ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : reports.length === 0 ? (
            <EmptyState
              icon={<HiOutlineClipboardDocumentList className="h-8 w-8" />}
              title="Aucun signalement"
              description="Aucun signalement ne correspond à vos critères. Soyez le premier à signaler un problème !"
              action={
                <Link href="/report/new">
                  <Button>Signaler un problème</Button>
                </Link>
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence>
                {reports.map((report) => {
                  const statusInfo = getStatusInfo(report.status);

                  return (
                    <Card key={report.id} hover className="overflow-hidden">
                      {report.imageUrl ? (
                        <div className="relative -mx-6 -mt-2 mb-5 h-48 w-[calc(100%+3rem)] rounded-[1.25rem] overflow-hidden">
                          <Image src={report.imageUrl} alt={report.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                        </div>
                      ) : (
                        <div className="-mx-6 -mt-2 mb-5 h-32 w-[calc(100%+3rem)] rounded-[1.25rem] px-6 py-5 mesh-surface">
                          <div className="ringed-icon flex h-11 w-11 items-center justify-center rounded-[1rem] bg-white/80">
                            <CategoryIcon
                              category={report.category}
                              className="h-5 w-5 text-green-primary"
                            />
                          </div>
                        </div>
                      )}

                      <div className="mb-3 flex items-start gap-3">
                        <div className="ringed-icon mt-0.5 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-[1rem] border border-green-primary/10 bg-gradient-to-br from-green-primary/10 via-white to-yellow-50">
                          <CategoryIcon
                            category={report.category}
                            className="h-4.5 w-4.5 text-green-primary"
                          />
                        </div>
                        <div>
                          <h3 className="line-clamp-2 font-semibold leading-snug text-foreground">
                            {report.title}
                          </h3>
                          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-muted-light">
                            {new Date(report.createdAt).toLocaleDateString(
                              "fr-FR"
                            )}
                          </p>
                        </div>
                      </div>

                      <p className="mb-5 line-clamp-3 text-sm leading-relaxed text-muted">
                        {report.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant={
                            statusInfo.color as
                              | "success"
                              | "warning"
                              | "danger"
                              | "info"
                              | "default"
                          }
                        >
                          {statusInfo.label}
                        </Badge>
                        <Badge>{getCategoryLabel(report.category)}</Badge>
                      </div>
                    </Card>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
