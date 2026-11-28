import { z } from "zod";

export const idParamSchema = z.string().uuid("ID inválido");

// GET /restaurants/:id/reviews (query params)
export const listRestaurantReviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

// GET /drivers/:id/reviews (query params)
export const listDriverReviewsQuerySchema = listRestaurantReviewsQuerySchema;

// POST /orders/:id/reviews
export const createReviewSchema = z.object({
  restaurant_rating: z
    .number({ error: "A nota do restaurante deve ser um número de 1 a 5" })
    .int("A nota do restaurante deve ser um número inteiro")
    .min(1, "A nota do restaurante deve ser entre 1 e 5")
    .max(5, "A nota do restaurante deve ser entre 1 e 5"),
  driver_rating: z
    .number({ error: "A nota do entregador deve ser um número de 1 a 5" })
    .int("A nota do entregador deve ser um número inteiro")
    .min(1, "A nota do entregador deve ser entre 1 e 5")
    .max(5, "A nota do entregador deve ser entre 1 e 5")
    .optional()
    .nullable(),
  comment: z
    .string()
    .trim()
    .max(500, "Comentário deve ter no máximo 500 caracteres")
    .optional()
    .nullable(),
});
