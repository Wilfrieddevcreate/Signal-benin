export const CATEGORIES = [
  { value: "road", label: "Route / Voirie" },
  { value: "lighting", label: "Éclairage public" },
  { value: "waste", label: "Déchets / Salubrité" },
  { value: "water", label: "Eau / Assainissement" },
  { value: "other", label: "Autre" },
] as const;

export const STATUSES = [
  { value: "pending", label: "En attente", color: "warning" },
  { value: "in_progress", label: "En cours", color: "info" },
  { value: "resolved", label: "Résolu", color: "success" },
  { value: "archived", label: "Archivé", color: "default" },
] as const;

export const PRIORITIES = [
  { value: "low", label: "Faible", color: "default" },
  { value: "normal", label: "Normal", color: "info" },
  { value: "high", label: "Important", color: "warning" },
  { value: "urgent", label: "Urgent", color: "danger" },
] as const;

export type Category = (typeof CATEGORIES)[number]["value"];
export type Status = (typeof STATUSES)[number]["value"];
export type Priority = (typeof PRIORITIES)[number]["value"];

export function getCategoryLabel(value: string) {
  return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export function getStatusInfo(value: string) {
  return STATUSES.find((s) => s.value === value) ?? STATUSES[0];
}

export function getPriorityInfo(value: string) {
  return PRIORITIES.find((p) => p.value === value) ?? PRIORITIES[1];
}

export const MAP_STATUS_COLORS: Record<string, string> = {
  pending: "#FCD116",
  in_progress: "#3b82f6",
  resolved: "#008751",
  archived: "#64748b",
};

// Cotonou, Benin center
export const DEFAULT_CENTER = {
  lat: 6.3703,
  lng: 2.3912,
};
