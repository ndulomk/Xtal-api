import { AppError, Result } from "@/utils/result.js";
import { TCreateUsuarioInput, TUpdateUsuarioInput } from "../schemas/user.schema.js";
import { IFAResponseService, TQueryRequest } from "@/types/query.types.js";

export enum StatusUsuario {
  Ativo = "ativo",
  Inativo = "inativo",
  Suspenso = "suspenso",
}

export type TUsuarioDbRow = {
  id: string;
  username: string;
  email: string;
  telefone: string | null;
  password: string;
  nome: string;
  sobrenome: string | null;
  avatar_url: string | null;
  tipo: string;
  status: StatusUsuario;
  verificado: boolean;
  role_id: string | null;
  deleted_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

export type TUsuarioResponse = {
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
};

export type TUsuarioQueryRequest = TQueryRequest & {
  email?: string;
  status?: string;
  role?: string;
  verificado?: boolean;
};

export type UsuarioRepository = {
  create: (data: TCreateUsuarioInput) => Promise<string>;
  findById: (id: string) => Promise<TUsuarioResponse | null>;
  findByEmail: (email: string) => Promise<TUsuarioResponse | null>;
  findByEmailWithPassword: (email: string)=> Promise<TUsuarioDbRow & { password: string } | null>;
  updateLastLogin: (id: string)=> Promise<void>;
  findByUsername: (username: string) => Promise<TUsuarioResponse | null>;
  getAll: (params: TUsuarioQueryRequest) => Promise<{ data: TUsuarioResponse[]; total: number }>;
  update: (params: { id: string; data: TUpdateUsuarioInput }) => Promise<TUsuarioResponse | null>;
  delete: (id: string) => Promise<void>;
};

export type UsuarioService = {
  create: (data: TCreateUsuarioInput) => Promise<Result<string, AppError>>;
  findById: (id: string) => Promise<Result<TUsuarioResponse, AppError>>;
  getAll: (query: TUsuarioQueryRequest) => Promise<Result<IFAResponseService<TUsuarioResponse>, AppError>>;
  update: (id: string, data: TUpdateUsuarioInput) => Promise<Result<TUsuarioResponse, AppError>>;
  delete: (id: string) => Promise<Result<void, AppError>>;
};