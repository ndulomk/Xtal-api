import { z } from "zod";
import { StatusUsuario } from "../types/user.types.js";

export const createUsuarioSchema = z.object({
  username: z.string().min(3, "Username deve ter pelo menos 3 caracteres"),
  email: z.string().email("Email inválido"),
  telefone: z.string().max(20).optional().nullable(),
  password: z.string().min(6, "Senha deve ter pelo menos 6 caracteres"),
  nome: z.string().min(1, "Nome é obrigatório"),
  sobrenome: z.string().min(1, "Sobrenome é obrigatório").optional(),
  avatarUrl: z.string().optional().nullable(),
  tipo: z.enum(["individual", "empresa"]).default("individual"),
  roleId: z.string().uuid().optional().nullable(),
});

export const updateUsuarioSchema = createUsuarioSchema
  .partial()
  .merge(
    z.object({
      status: z.nativeEnum(StatusUsuario).optional(),
      deletedAt: z.string().datetime().optional().nullable(),
    })
  )
  .refine((data) => Object.keys(data).length > 0, {
    message: "Deve fornecer pelo menos um campo para atualizar.",
  });

export type TCreateUsuarioInput = z.infer<typeof createUsuarioSchema>;
export type TUpdateUsuarioInput = z.infer<typeof updateUsuarioSchema>;