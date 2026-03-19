"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Map, { Marker, NavigationControl, Popup } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { motion } from "framer-motion";
import { HiOutlineMapPin } from "react-icons/hi2";
import Badge from "@/components/ui/badge";
import CategoryIcon from "@/components/ui/category-icon";
import {
  CATEGORIES,
  DEFAULT_CENTER,
  MAP_STATUS_COLORS,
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

export default function MapPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selected, setSelected] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [viewState, setViewState] = useState({
    latitude: DEFAULT_CENTER.lat,
    longitude: DEFAULT_CENTER.lng,
    zoom: 12,
  });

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

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  return (
    <div className="page-shell px-4 pb-4 sm:px-8 sm:pb-6">
      <div className="flex h-[calc(100vh-6.25rem)] flex-col overflow-hidden rounded-[2rem] border border-white/70 bg-white/65 shadow-[0_30px_90px_-42px_rgba(15,23,42,0.34)] backdrop-blur-xl">
        <div className="mesh-surface flex flex-wrap items-center gap-3 border-b border-border/60 px-5 py-4 sm:px-8">
          <div className="mr-3 flex items-center gap-2">
            <HiOutlineMapPin className="h-5 w-5 text-green-primary" />
            <div>
              <h1 className="text-lg font-bold text-foreground">Carte</h1>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-light">
                Vue territoriale
              </p>
            </div>
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-2xl border border-border/80 bg-white/90 px-4 py-3 text-sm shadow-[0_12px_28px_-24px_rgba(15,23,42,0.45)] transition-all focus:border-green-primary/40 focus:outline-none focus:ring-4 focus:ring-green-primary/10"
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
            className="rounded-2xl border border-border/80 bg-white/90 px-4 py-3 text-sm shadow-[0_12px_28px_-24px_rgba(15,23,42,0.45)] transition-all focus:border-green-primary/40 focus:outline-none focus:ring-4 focus:ring-green-primary/10"
          >
            <option value="">Tous statuts</option>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          {!loading && (
            <span className="ml-auto rounded-full border border-border/70 bg-white/80 px-4 py-2 text-sm text-muted">
              {reports.length} signalement{reports.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        <div className="relative flex-1">
          {!token ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 bg-surface text-muted">
              <HiOutlineMapPin className="h-10 w-10 text-muted-light" />
              <p className="text-sm">
                Ajoutez NEXT_PUBLIC_MAPBOX_TOKEN dans .env
              </p>
            </div>
          ) : (
            <Map
              {...viewState}
              onMove={(e) => setViewState(e.viewState)}
              mapboxAccessToken={token}
              mapStyle="mapbox://styles/mapbox/light-v11"
              style={{ width: "100%", height: "100%" }}
            >
              <NavigationControl position="top-right" />
              {reports.map((report) => (
                <Marker
                  key={report.id}
                  latitude={report.latitude}
                  longitude={report.longitude}
                  onClick={(e) => {
                    e.originalEvent.stopPropagation();
                    setSelected(report);
                  }}
                >
                  <div
                    className="h-7 w-7 cursor-pointer rounded-full border-[2.5px] border-white ring-4 ring-white/30 shadow-lg transition-transform hover:scale-125"
                    style={{
                      backgroundColor:
                        MAP_STATUS_COLORS[report.status] || "#64748b",
                    }}
                  />
                </Marker>
              ))}

              {selected && (
                <Popup
                  latitude={selected.latitude}
                  longitude={selected.longitude}
                  onClose={() => setSelected(null)}
                  closeOnClick={false}
                  offset={15}
                  maxWidth="280px"
                >
                  <div className="space-y-2.5">
                    {selected.imageUrl && (
                      <div className="relative h-28 w-full rounded-xl overflow-hidden">
                        <Image src={selected.imageUrl} alt={selected.title} fill className="object-cover" sizes="280px" />
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <CategoryIcon
                        category={selected.category}
                        className="mt-0.5 h-4 w-4 flex-shrink-0 text-green-primary"
                      />
                      <h3 className="text-sm font-semibold leading-snug text-foreground">
                        {selected.title}
                      </h3>
                    </div>
                    <p className="line-clamp-2 text-xs text-muted">
                      {selected.description}
                    </p>
                    <div className="flex gap-2">
                      <Badge
                        variant={
                          getStatusInfo(selected.status).color as
                            | "success"
                            | "warning"
                            | "danger"
                            | "info"
                            | "default"
                        }
                      >
                        {getStatusInfo(selected.status).label}
                      </Badge>
                      <Badge>{getCategoryLabel(selected.category)}</Badge>
                    </div>
                  </div>
                </Popup>
              )}
            </Map>
          )}

          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex items-center justify-center bg-white/55 backdrop-blur-sm"
            >
              <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/90 px-6 py-3.5 shadow-lg">
                <svg
                  className="h-5 w-5 animate-spin text-green-primary"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <span className="text-sm font-medium">Chargement...</span>
              </div>
            </motion.div>
          )}
        </div>

        <div className="flex items-center gap-5 overflow-x-auto border-t border-border/60 bg-white/80 px-5 py-3 text-xs sm:px-8">
          {STATUSES.map((s) => (
            <div key={s.value} className="flex items-center gap-2 whitespace-nowrap">
              <div
                className="h-3 w-3 rounded-full shadow-sm"
                style={{ backgroundColor: MAP_STATUS_COLORS[s.value] }}
              />
              <span className="text-muted">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
