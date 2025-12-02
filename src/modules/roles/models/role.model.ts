import { TRoleDbRow, TRoleResponse } from "../types/role.types.js";

export function MapRoleRow(row: TRoleDbRow): TRoleResponse {
  return {
    id: row.id,
    nome: row.nome,
    descricao: row.descricao,
    permissions: row.permissions,
    ativo: row.ativo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}