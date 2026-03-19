import { z } from "zod";

export const reportSchema = z.object({
  title: z
    .string()
    .min(3, "Le titre doit contenir au moins 3 caractères")
    .max(100, "Le titre ne peut pas dépasser 100 caractères"),
  description: z
    .string()
    .min(10, "La description doit contenir au moins 10 caractères")
    .max(1000, "La description ne peut pas dépasser 1000 caractères"),
  category: z.enum(["road", "lighting", "waste", "water", "other"], {
    message: "Veuillez sélectionner une catégorie",
  }),
  address: z
    .string()
    .min(5, "L'adresse doit contenir au moins 5 caractères")
    .max(300, "L'adresse ne peut pas dépasser 300 caractères"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
});

export type ReportInput = z.infer<typeof reportSchema>;

export const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
});

export type LoginInput = z.infer<typeof loginSchema>;
