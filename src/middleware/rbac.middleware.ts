import { FastifyRequest } from 'fastify';
import {
  Result,
  Ok,
  Err,
  ErrorFactory,
  type ForbiddenError
} from '@/utils/result.js';
import { createRoleService } from '@/modules/roles/services/role.service.js';
import { createRoleRepository } from '@/modules/roles/repositories/role.repository.js';
import db from '@/config/database.js';
import { CacheService } from '@/config/cache.js';

export const rbacMiddlewareResult = (requiredPermissions: string[], requireAll: boolean = true) => {
  const roleRepository = createRoleRepository(db)
  const roleService = createRoleService({
    repository: roleRepository,
    cache: CacheService
  })
  return async (request: FastifyRequest): Promise<Result<true, ForbiddenError>> => {
    const user = request.user;

    if (!user || !user.roleId) {
      return Err(
        ErrorFactory.forbidden('Acesso negado. Role não encontrada.', undefined, 'RBACMiddleware')
      );
    }

    const role = await roleService.findById(user.roleId);

    if (!role.success) {
      return Err(
        ErrorFactory.forbidden('Acesso negado. Role inválida.', undefined, 'RBACMiddleware')
      );
    }

    const allowedPermissions = roleService.getAllowedPermissions(role.value);

    const hasPermission = requireAll
      ? requiredPermissions.every(p => allowedPermissions.includes(p))
      : requiredPermissions.some(p => allowedPermissions.includes(p));

    if (!hasPermission) {
      const missingPermissions = requiredPermissions.filter(p => !allowedPermissions.includes(p));
      return Err(
        ErrorFactory.forbidden(
          `Acesso negado. Permissões necessárias: ${missingPermissions.join(', ')}`,
          missingPermissions.join(', '),
          'RBACMiddleware'
        )
      );
    }

    return Ok(true);
  };
};