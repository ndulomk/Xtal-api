import { z } from "zod";

export const createRoleSchema = z.object({
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  descricao: z.string().max(500).optional().nullable(),
  permissions: z
    .array(
      z.object({
        key: z.string(),
        name: z.string(),
        allowed: z.boolean(),
      })
    )
    .default([]),
});

export const updateRoleSchema = createRoleSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Deve fornecer pelo menos um campo para atualizar.",
  });

export type TCreateRoleInput = z.infer<typeof createRoleSchema>;
export type TUpdateRoleInput = z.infer<typeof updateRoleSchema>;