import { TUsuarioDbRow, TUsuarioResponse, StatusUsuario } from "../types/user.types.js";

export function MapUsuarioRow(row: TUsuarioDbRow): TUsuarioResponse {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    telefone: row.telefone,
    nome: row.nome,
    sobrenome: row.sobrenome,
    avatarUrl: row.avatar_url,
    tipo: row.tipo,
    status: row.status,
    verificado: row.verificado,
    roleId: row.role_id,
    deletedAt: row.deleted_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class Usuario {
  id: string;
  username: string;
  email: string;
  telefone: string | null;
  nome: string;
  sobrenome: string | null;
  avatarUrl: string | null;
  tipo: string;
  status: StatusUsuario;
  verificado: boolean;
  roleId: string | null;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;

  constructor(data: TUsuarioDbRow) {
    this.id = data.id;
    this.username = data.username;
    this.email = data.email;
    this.telefone = data.telefone;
    this.nome = data.nome;
    this.sobrenome = data.sobrenome;
    this.avatarUrl = data.avatar_url;
    this.tipo = data.tipo;
    this.status = data.status;
    this.verificado = data.verificado;
    this.roleId = data.role_id;
    this.deletedAt = data.deleted_at ? new Date(data.deleted_at) : null;
    this.createdAt = new Date(data.created_at);
    this.updatedAt = new Date(data.updated_at);
  }

  toJSON(): TUsuarioResponse {
    return {
      id: this.id,
      username: this.username,
      email: this.email,
      telefone: this.telefone,
      nome: this.nome,
      sobrenome: this.sobrenome,
      avatarUrl: this.avatarUrl,
      tipo: this.tipo,
      status: this.status,
      verificado: this.verificado,
      roleId: this.roleId,
      deletedAt: this.deletedAt,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}