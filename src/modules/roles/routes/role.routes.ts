import { FastifyInstance, FastifyPluginAsync } from "fastify";
import { authResultHook } from "@/middleware/auth.middleware.js";
import { rbacMiddlewareResult } from "@/middleware/rbac.middleware.js";
import db from "@/config/database.js";
import { CacheService } from "@/config/cache.js";
import { createRoleRepository } from "../repositories/role.repository.js";
import { createRoleService } from "../services/role.service.js";
import { createRoleController } from "../controllers/role.controller.js";

export const RolesRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.addHook("preHandler", authResultHook);

  const roleRepository = createRoleRepository(db);
  const roleService = createRoleService({ repository: roleRepository, cache: CacheService });
  const roleController = createRoleController(roleService);

  fastify.post("/", {
    preHandler: [rbacMiddlewareResult(["roles:create"])],
    handler: roleController.create,
  });

  fastify.get("/", {
    preHandler: [rbacMiddlewareResult(["roles:read"])],
    handler: roleController.getAll,
  });

  fastify.get("/:id", {
    preHandler: [rbacMiddlewareResult(["roles:read"])],
    handler: roleController.findById,
  });

  fastify.get("/:id/permissions", {
    preHandler: [rbacMiddlewareResult(["roles:read"])],
    handler: roleController.getPermissions,
  });

  fastify.put("/:id", {
    preHandler: [rbacMiddlewareResult(["roles:update"])],
    handler: roleController.update,
  });

  fastify.delete("/:id", {
    preHandler: [rbacMiddlewareResult(["roles:delete"])],
    handler: roleController.delete,
  });
};