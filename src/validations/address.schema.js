import { z } from "zod";

// POST /addresses e PUT /addresses/:id
export const addressSchema = z.object({
  street: z
    .string()
    .trim()
    .min(1, "Rua é obrigatória")
    .max(255, "Rua muito longa"),
  number: z
    .string()
    .trim()
    .min(1, "Número é obrigatório")
    .max(20, "Número muito longo"),
  neighborhood: z
    .string()
    .trim()
    .min(1, "Bairro é obrigatório")
    .max(100, "Bairro muito longo"),
  city: z
    .string()
    .trim()
    .min(1, "Cidade é obrigatória")
    .max(100, "Cidade muito longa"),
  state: z
    .string()
    .trim()
    .regex(/^[A-Za-z]{2}$/, "UF deve ter 2 letras")
    .transform((v) => v.toUpperCase()),
  // aceita "01001000" ou "01001-000" e guarda só os 8 dígitos
  cep: z
    .string()
    .trim()
    .regex(/^\d{5}-?\d{3}$/, "CEP deve ter 8 dígitos")
    .transform((v) => v.replace("-", "")),
  complement: z.string().trim().max(100, "Complemento muito longo").nullish(),
  is_default: z.boolean().optional(),
});
