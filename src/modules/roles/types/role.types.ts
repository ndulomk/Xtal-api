import { AppError, Result } from "@/utils/result.js";
import { TCreateRoleInput, TUpdateRoleInput } from "../schemas/role.schema.js";
import { IFAResponseService, TQueryRequest } from "@/types/query.types.js";

export type TPermission = {
  key: string;
  name: string;
  allowed: boolean;
};

export type TRoleDbRow = {
  id: string;
  nome: string;
  descricao: string | null;
  permissions: TPermission[];
  ativo: boolean;
  created_at: Date;
  updated_at: Date;
};

export type TRoleResponse = {
  id: string;
  nome: string;
  descricao: string | null;
  permissions: TPermission[];
  ativo: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type TRoleQueryRequest = TQueryRequest & {
  ativo?: boolean;
};

export type RoleRepository = {
  create: (data: TCreateRoleInput) => Promise<string>;
  findById: (id: string) => Promise<TRoleResponse | null>;
  findByName: (nome: string) => Promise<TRoleResponse | null>;
  findAll: (params: { page: number; limit: number; search?: string }) => Promise<{ data: TRoleResponse[]; total: number }>;
  findRolePadrao: ()=> Promise<TRoleResponse | null>;
  findAllWithoutPermissions: (params: { page: number; limit: number; search?: string }) => Promise<{ data: TRoleResponse[]; total: number }>;
  update: (params: { id: string; data: TUpdateRoleInput }) => Promise<TRoleResponse | null>;
  delete: (id: string) => Promise<void>;
  findByPermission: (permissionKey: string) => Promise<TRoleResponse[]>;
  checkIfRoleIsInUse: (roleId: string) => Promise<boolean>;
};

export type RoleService = {
  create: (data: TCreateRoleInput) => Promise<Result<string, AppError>>;
  findById: (id: string) => Promise<Result<TRoleResponse, AppError>>;
  findAll: (query: TRoleQueryRequest) => Promise<Result<IFAResponseService<TRoleResponse>, AppError>>;
  update: (id: string, data: TUpdateRoleInput) => Promise<Result<TRoleResponse, AppError>>;
  delete: (id: string) => Promise<Result<void, AppError>>;
  checkIfRoleIsInUse: (roleId: string) => Promise<boolean>;
  validatePermissionKeys: (permissions: TPermission[]) => Promise<void>;
  getAvailablePermissions: () => Promise<{ key: string; name: string; category: string }[]>;
  getPermissionsTemplate: () => Promise<{ key: string; name: string; allowed: boolean; category: string }[]>;
  getCompleteRolePermissions: (roleId: string) => Promise<{ key: string; name: string; allowed: boolean; category: string }[]>;
  getAllowedPermissions: (role: TRoleResponse) => string[];
};