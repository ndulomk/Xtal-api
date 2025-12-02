import { FastifyRequest } from "fastify";
import { TCreateRoleInput, TUpdateRoleInput } from "../schemas/role.schema.js";
import { RoleService } from "../types/role.types.js";
import { TRoleQueryRequest } from "../types/role.types.js";
import { Ok } from "@/utils/result.js";
import { handler } from "@/utils/handler.js";

export const createRoleController = (service: RoleService) => ({
  create: handler(async (request: FastifyRequest<{ Body: TCreateRoleInput }>, reply) => {
    const result = await service.create(request.body);
    if (result.success) {
      reply.code(201);
      return Ok({ status: "success", message: "Role criada com sucesso", data: { id: result.value } });
    }
    return result;
  }),

  findById: handler(async (request: FastifyRequest<{ Params: { id: string } }>) => {
    const result = await service.findById(request.params.id);
    if (result.success) return Ok({ status: "success", data: result.value });
    return result;
  }),

  getAll: handler(async (request: FastifyRequest<{ Querystring: TRoleQueryRequest }>) => {
    const result = await service.findAll(request.query);
    if (result.success) return Ok({ status: "success", ...result.value });
    return result;
  }),

  update: handler(async (request: FastifyRequest<{ Params: { id: string }; Body: TUpdateRoleInput }>) => {
    const result = await service.update(request.params.id, request.body);
    if (result.success) return Ok({ status: "success", message: "Role atualizada", data: result.value });
    return result;
  }),

  delete: handler(async (request: FastifyRequest<{ Params: { id: string } }>, reply) => {
    const result = await service.delete(request.params.id);
    if (result.success) reply.code(204).send();
    return result;
  }),

  getPermissions: handler(async (request: FastifyRequest<{ Params: { id: string } }>) => {
    const permissions = await service.getCompleteRolePermissions(request.params.id);
    return Ok({ status: "success", data: permissions });
  }),
});