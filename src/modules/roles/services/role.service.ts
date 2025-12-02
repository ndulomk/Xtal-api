import { TCreateRoleInput, TUpdateRoleInput, createRoleSchema, updateRoleSchema } from "../schemas/role.schema.js";
import { RoleRepository, TRoleResponse, TRoleQueryRequest, RoleService } from "../types/role.types.js";
import { IFAResponseService } from "@/types/query.types.js";
import { CacheService } from "@/config/cache.js";
import { Result, Ok, Err, AppError, ErrorFactory } from "@/utils/result.js";
import { formatZodError } from "@/utils/formatZodError.js";
import { validatePaginationParamsRP } from "@/utils/validatePaginationParams.js";
const COMPONENT = "RoleService";

type RoleServiceDeps = {
  repository: RoleRepository;
  cache: typeof CacheService;
};

export const createRoleService = (deps: RoleServiceDeps): RoleService => {
  const { repository, cache } = deps;

  const getCacheKey = (id: string) => `role:${id}`;
  const getListCacheKey = (query: TRoleQueryRequest) => {
    const { page = 1, limit = 10, search } = query;
    return `roles:list:${page}:${limit}:${search || 'all'}`;
  };

  const service: RoleService = {
    create: async (data: TCreateRoleInput): Promise<Result<string, AppError>> => {
      const validation = createRoleSchema.safeParse(data);
      if (!validation.success) {
        return Err(ErrorFactory.validation(formatZodError(validation.error), [], COMPONENT));
      }

      const existing = await repository.findByName(validation.data.nome);
      if (existing) {
        return Err(ErrorFactory.conflict("Nome de role já existe", "nome", validation.data.nome, COMPONENT));
      }

      await service.validatePermissionKeys(validation.data.permissions);

      const id = await repository.create(validation.data);
      await cache.deletePattern("roles:list:*");

      return Ok(id);
    },

    findById: async (id: string): Promise<Result<TRoleResponse, AppError>> => {
      if (!id) return Err(ErrorFactory.validation("ID é obrigatório", COMPONENT));

      const cacheKey = getCacheKey(id);
      const item = await cache.getOrSet(cacheKey, 3600, async () => repository.findById(id));

      if (!item) {
        return Err(ErrorFactory.notFound("Role não encontrada", "role", id, COMPONENT));
      }

      return Ok(item);
    },

    findAll: async (query: TRoleQueryRequest): Promise<Result<IFAResponseService<TRoleResponse>, AppError>> => {
      const page = Number(query.page) || 1;
      const limit = Number(query.limit) || 10;
      validatePaginationParamsRP(page, limit);

      const cacheKey = getListCacheKey(query);
      const result = await cache.getOrSet(cacheKey, 60, async () => {
        const { data, total } = await repository.findAll({ page, limit, search: query.search });
        return {
          data,
          pagination: { page, limit, totalPages: Math.ceil(total / limit), total },
        };
      });

      return Ok(result);
    },

    update: async (id: string, data: TUpdateRoleInput): Promise<Result<TRoleResponse, AppError>> => {
      const validation = updateRoleSchema.safeParse(data);
      if (!validation.success) {
        return Err(ErrorFactory.validation(formatZodError(validation.error), [], COMPONENT));
      }

      const existing = await service.findById(id);
      if (!existing.success) return existing;

      if (data.nome && data.nome !== existing.value.nome) {
        const conflict = await repository.findByName(data.nome);
        if (conflict) {
          return Err(ErrorFactory.conflict("Nome de role já existe", "nome", data.nome, COMPONENT));
        }
      }

      if (data.permissions) {
        await service.validatePermissionKeys(data.permissions);
      }

      const updated = await repository.update({ id, data: validation.data });
      if (!updated) {
        return Err(ErrorFactory.notFound("Role não encontrada para atualização", "role", id, COMPONENT));
      }

      await cache.invalidate("role", id);
      await cache.deletePattern("roles:list:*");

      return Ok(updated);
    },

    delete: async (id: string): Promise<Result<void, AppError>> => {
      const inUse = await service.checkIfRoleIsInUse(id);
      if (inUse) {
        return Err(ErrorFactory.conflict("Role está em uso por usuários", "role", id, COMPONENT));
      }

      await repository.delete(id);
      await cache.invalidate("role", id);
      await cache.deletePattern("roles:list:*");

      return Ok(undefined);
    },

    checkIfRoleIsInUse: async (roleId: string): Promise<boolean> => {
      return repository.checkIfRoleIsInUse(roleId);
    },

    validatePermissionKeys: async (permissions: { key: string; name: string; allowed: boolean }[]): Promise<void> => {
      const available = await service.getAvailablePermissions();
      const validKeys = available.map(p => p.key);
      const invalid = permissions.filter(p => !validKeys.includes(p.key));
      if (invalid.length > 0) {
        throw ErrorFactory.validation(`Chaves inválidas: ${invalid.map(p => p.key).join(", ")}`, [], COMPONENT);
      }
    },

    getAvailablePermissions: async (): Promise<{ key: string; name: string; category: string }[]> => {
      return [
        { key: "users:create", name: "Criar Usuários", category: "Usuários" },
        { key: "users:read", name: "Ver Usuários", category: "Usuários" },
        { key: "users:update", name: "Editar Usuários", category: "Usuários" },
        { key: "users:delete", name: "Deletar Usuários", category: "Usuários" },

        { key: "roles:create", name: "Criar Roles", category: "Roles" },
        { key: "roles:read", name: "Ver Roles", category: "Roles" },
        { key: "roles:update", name: "Editar Roles", category: "Roles" },
        { key: "roles:delete", name: "Deletar Roles", category: "Roles" },

      
        { key: "activity-log:read", name: "Ver Logs de Atividade", category: "Logs" },

        { key: "admin", name: "Acesso Total (Admin)", category: "Sistema" },
      ];
    },

    getPermissionsTemplate: async (): Promise<{ key: string; name: string; allowed: boolean; category: string }[]> => {
      const available = await service.getAvailablePermissions();
      return available.map(p => ({ ...p, allowed: true }));
    },

    getCompleteRolePermissions: async (roleId: string): Promise<{ key: string; name: string; allowed: boolean; category: string }[]> => {
      const roleResult = await service.findById(roleId);
      if (!roleResult.success) throw ErrorFactory.notFound("Role não encontrada", "role", roleId, COMPONENT);

      const template = await service.getPermissionsTemplate();
      return template.map(t => {
        const rolePerm = roleResult.value.permissions.find(rp => rp.key === t.key);
        return { ...t, allowed: !!rolePerm?.allowed };
      });
    },

    getAllowedPermissions: (role: TRoleResponse): string[] => {
      console.log(role)
      return role.permissions.filter(p => p.allowed).map(p => p.key);
    },
  };

  return service;
};