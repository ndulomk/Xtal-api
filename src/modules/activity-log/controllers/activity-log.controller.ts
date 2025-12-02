import { FastifyRequest } from "fastify";
import { TActivityLogQueryRequest } from "../schemas/activity-log.schema.js";
import { ActivityLogService, EntityType } from "../types/activity-log.types.js";
import { handler } from "@/utils/handler.js";

export const createActivityLogController = (service: ActivityLogService) => ({
  
  findById: handler(async (request: FastifyRequest<{ Params: { id: string } }>) => {
    return service.findById(request.params.id);
  }),

  findByUserId: handler(async (request: FastifyRequest<{ Params: { userId: string } }>) => {
    return service.findByUserId(request.params.userId);
  }),

  findBySessionId: handler(async (request: FastifyRequest<{ Params: { sessionId: string } }>) => {
    return service.findBySessionId(request.params.sessionId);
  }),

  findByEntity: handler(async (request: FastifyRequest<{ Params: { entityType: EntityType; entityId: string } }>) => {
    return service.findByEntity(request.params.entityType, request.params.entityId);
  }),

  getAll: handler(async (request: FastifyRequest<{ Querystring: TActivityLogQueryRequest }>) => {
    return service.getAll(request.query);
  }),

  getStats: handler(async (request: FastifyRequest<{ Querystring: { startDate?: string; endDate?: string; userId?: string } }>) => {
    return service.getStats(request.query);
  }),
});