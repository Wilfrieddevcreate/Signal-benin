"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  HiOutlineCamera,
  HiOutlineMapPin,
  HiOutlineXMark,
} from "react-icons/hi2";
import Input from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import Select from "@/components/ui/select";
import Button from "@/components/ui/button";
import { CATEGORIES } from "@/lib/constants";
import type { ReportInput } from "@/lib/validations";

export default function ReportForm() {
  const router = useRouter();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ReportInput>({
    defaultValues: {
      title: "",
      description: "",
      category: undefined,
      address: "",
      latitude: undefined,
      longitude: undefined,
    },
  });

  const hasGps =
    watch("latitude") !== undefined && watch("longitude") !== undefined;

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setImageError("L'image ne doit pas dépasser 5 Mo");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setImageError(null);
  }

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatus("GPS non disponible sur cet appareil");
      return;
    }
    setDetectingGps(true);
    setGpsStatus(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setValue("latitude", pos.coords.latitude);
        setValue("longitude", pos.coords.longitude);
        setGpsStatus("Position GPS enregistrée");
        setDetectingGps(false);
      },
      () => {
        setGpsStatus("Impossible d'obtenir la position GPS");
        setDetectingGps(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [setValue]);

  async function onSubmit(data: ReportInput) {
    if (!imageFile) {
      setImageError("La photo est obligatoire");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Upload image first
      const formData = new FormData();
      formData.append("file", imageFile);
      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        throw new Error("Échec de l'envoi de la photo");
      }

      const { url: imageUrl } = await uploadRes.json();

      // Submit report
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, imageUrl }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erreur lors de l'envoi");
      }

      router.push("/?success=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inattendue");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* ── Photo (obligatoire) ── */}
      <div>
        <label className="mb-2 block text-sm font-medium text-foreground">
          Photo du problème <span className="text-red-alert">*</span>
        </label>
        <div
          className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
            imageError
              ? "border-red-alert/50 bg-red-alert/5"
              : imagePreview
                ? "border-green-primary/30 bg-green-50/30"
                : "border-border hover:border-green-primary/40"
          }`}
        >
          {imagePreview ? (
            <div className="space-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt="Aperçu"
                className="mx-auto max-h-52 rounded-xl object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setImageFile(null);
                  setImagePreview(null);
                  setImageError(null);
                }}
                className="inline-flex items-center gap-1 text-sm text-red-alert hover:underline"
              >
                <HiOutlineXMark className="h-4 w-4" />
                Supprimer
              </button>
            </div>
          ) : (
            <label className="block cursor-pointer space-y-2 py-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-surface text-muted">
                <HiOutlineCamera className="h-7 w-7" />
              </div>
              <p className="text-sm font-medium text-foreground">
                Prenez ou ajoutez une photo
              </p>
              <p className="text-xs text-muted">JPG, PNG — max 5 Mo</p>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={handleImageChange}
              />
            </label>
          )}
        </div>
        {imageError && (
          <p className="mt-1.5 text-sm text-red-alert">{imageError}</p>
        )}
      </div>

      {/* ── Titre ── */}
      <Input
        id="title"
        label="Titre"
        placeholder="Ex: Nid de poule dangereux"
        error={errors.title?.message}
        {...register("title", {
          required: "Le titre est requis",
          minLength: { value: 3, message: "Minimum 3 caractères" },
        })}
      />

      {/* ── Description ── */}
      <Textarea
        id="description"
        label="Description"
        placeholder="Décrivez le problème en quelques mots..."
        error={errors.description?.message}
        {...register("description", {
          required: "La description est requise",
          minLength: { value: 10, message: "Minimum 10 caractères" },
        })}
      />

      {/* ── Catégorie ── */}
      <Select
        id="category"
        label="Catégorie"
        placeholder="Choisir..."
        options={CATEGORIES.map((c) => ({
          value: c.value,
          label: c.label,
        }))}
        error={errors.category?.message}
        {...register("category", {
          required: "La catégorie est requise",
        })}
      />

      {/* ── Adresse / Localisation ── */}
      <div className="space-y-3">
        <Textarea
          id="address"
          label={
            <>
              Adresse / lieu exact <span className="text-red-alert">*</span>
            </>
          }
          placeholder="Ex: En face du marché Dantokpa, rue du commerce, Cotonou&#10;ou: Carrefour Godomey, à côté de la station Oryx"
          error={errors.address?.message}
          {...register("address", {
            required: "L'adresse est requise",
            minLength: {
              value: 5,
              message: "Décrivez le lieu plus précisément",
            },
          })}
        />
        <p className="text-xs text-muted leading-relaxed">
          Décrivez l&apos;endroit comme vous l&apos;expliqueriez à un ami : noms de rues,
          points de repère, quartier...
        </p>

        {/* GPS optionnel */}
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={detectingGps}
            onClick={detectLocation}
            className="gap-1.5"
          >
            <HiOutlineMapPin className="h-4 w-4" />
            Ajouter ma position GPS
          </Button>
          {gpsStatus && (
            <span
              className={`text-xs ${hasGps ? "text-green-primary" : "text-muted"}`}
            >
              {gpsStatus}
            </span>
          )}
        </div>
      </div>

      {/* ── Error ── */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl bg-red-alert/10 px-4 py-3 text-sm text-red-alert"
        >
          {error}
        </motion.div>
      )}

      {/* ── Submit ── */}
      <Button type="submit" loading={submitting} className="w-full">
        Envoyer le signalement
      </Button>
    </form>
  );
}
