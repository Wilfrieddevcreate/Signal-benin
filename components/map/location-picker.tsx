"use client";

import { useState, useCallback } from "react";
import Map, { Marker, NavigationControl } from "react-map-gl/mapbox";
import "mapbox-gl/dist/mapbox-gl.css";
import { HiOutlineMapPin } from "react-icons/hi2";
import { DEFAULT_CENTER } from "@/lib/constants";
import Button from "@/components/ui/button";

interface LocationPickerProps {
  value: { lat: number; lng: number } | null;
  onChange: (location: { lat: number; lng: number }) => void;
}

export default function LocationPicker({
  value,
  onChange,
}: LocationPickerProps) {
  const [detecting, setDetecting] = useState(false);
  const [viewState, setViewState] = useState({
    latitude: value?.lat ?? DEFAULT_CENTER.lat,
    longitude: value?.lng ?? DEFAULT_CENTER.lng,
    zoom: 13,
  });

  const handleMapClick = useCallback(
    (e: { lngLat: { lat: number; lng: number } }) => {
      onChange({ lat: e.lngLat.lat, lng: e.lngLat.lng });
    },
    [onChange]
  );

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) return;
    setDetecting(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        onChange(loc);
        setViewState((v) => ({
          ...v,
          latitude: loc.lat,
          longitude: loc.lng,
          zoom: 15,
        }));
        setDetecting(false);
      },
      () => setDetecting(false),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [onChange]);

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;

  if (!token) {
    return (
      <div className="flex h-64 w-full items-center justify-center rounded-[1.6rem] border border-border bg-surface text-sm text-muted">
        Mapbox token manquant — ajoutez NEXT_PUBLIC_MAPBOX_TOKEN dans .env
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">
            Position du problème
          </p>
          <p className="mt-1 text-xs uppercase tracking-[0.16em] text-muted-light">
            Cliquez sur la carte pour placer l’épingle
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          loading={detecting}
          onClick={detectLocation}
        >
          Ma position GPS
        </Button>
      </div>

      <div className="overflow-hidden rounded-[1.75rem] border border-white/70 shadow-[0_24px_60px_-34px_rgba(15,23,42,0.35)]">
        <div className="mesh-surface flex items-center justify-between border-b border-border/60 px-4 py-3">
          <span className="text-sm font-medium text-foreground">
            Sélection de l’emplacement
          </span>
          {value && (
            <span className="rounded-full border border-green-primary/10 bg-white/80 px-3 py-1 text-xs font-semibold text-green-primary">
              Position enregistrée
            </span>
          )}
        </div>

        <div className="h-72 w-full sm:h-80">
          <Map
            {...viewState}
            onMove={(e) => setViewState(e.viewState)}
            onClick={handleMapClick}
            mapboxAccessToken={token}
            mapStyle="mapbox://styles/mapbox/streets-v12"
            style={{ width: "100%", height: "100%" }}
          >
            <NavigationControl position="top-right" />
            {value && (
              <Marker latitude={value.lat} longitude={value.lng}>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-[0_16px_32px_-16px_rgba(0,135,81,0.55)]">
                  <HiOutlineMapPin className="h-5 w-5 text-green-primary" />
                </div>
              </Marker>
            )}
          </Map>
        </div>
      </div>

      {value && (
        <div className="rounded-[1.3rem] border border-border/70 bg-slate-50/80 px-4 py-3 text-sm text-muted">
          Coordonnées sélectionnées : {value.lat.toFixed(5)},{" "}
          {value.lng.toFixed(5)}
        </div>
      )}
    </div>
  );
}
