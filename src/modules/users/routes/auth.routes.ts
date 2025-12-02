import { FastifyInstance, FastifyPluginAsync } from "fastify";
import { authResultHook } from "@/middleware/auth.middleware.js";
import { createAuthService } from "../services/auth.service.js";
import { createAuthController } from "../controllers/auth.controller.js";
import db from "@/config/database.js";
import { CacheService } from "@/config/cache.js";
import { createUsuarioRepository } from "../repositories/user.repository.js";
import { createSessionRepository } from "../repositories/session.repository.js";
import { rbacMiddlewareResult } from "@/middleware/rbac.middleware.js";
import { createActivityLogService } from "@/modules/activity-log/services/activity-log.service.js";
import { createActivityLogRepository } from "@/modules/activity-log/repositories/activity-log.repository.js";

export const AuthRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  const usuarioRepository = createUsuarioRepository(db);
  const sessionRepository = createSessionRepository(db);
  const ActivityLogRepository = createActivityLogRepository(db)
  const activityLogService = createActivityLogService({
    userRepository: usuarioRepository,
    cache: CacheService,
    repository: ActivityLogRepository
  })
  const authService = createAuthService({
    usuarioRepository,
    sessionRepository,
    db,
    activityLogService: activityLogService
  });

  const authController = createAuthController(authService);

  fastify.post("/register", authController.register);
  fastify.post("/login", authController.login);
  fastify.post("/login/google", authController.loginWithGoogle);

  fastify.register(async (authRoutes) => {
    authRoutes.addHook("preHandler", authResultHook);

    authRoutes.get("/me", {
      preHandler: [rbacMiddlewareResult(["auth:read"])], 
      handler: authController.me,
    });

    authRoutes.post("/logout", {
      preHandler: [rbacMiddlewareResult(["auth:update"])], 
      handler: authController.logout,
    });

  });
};