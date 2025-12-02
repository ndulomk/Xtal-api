import { FastifyRequest } from "fastify";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { ActivityLogService, ActivityType, EntityType } from "@/modules/activity-log/types/activity-log.types.js";
import { Result, Ok, Err, AppError, ErrorFactory } from "@/utils/result.js";
import { formatZodError } from "@/utils/formatZodError.js";
import { AuthService as IAuthService, TGoogleLoginResponse, TLoginResponse, TProfileResponse, TRegisterResponse } from "../types/auth.types.js";
import { Database } from "@/config/database.js";
import { StatusUsuario, TUsuarioResponse, UsuarioRepository } from "../types/user.types.js";

import { createRoleRepository } from "@/modules/roles/repositories/role.repository.js";
import { createUsuarioSchema, TCreateUsuarioInput } from "../schemas/user.schema.js";
import { SessionRepository } from "../types/session.types.js";

const COMPONENT = "AuthService";
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

type AuthServiceDeps = {
  usuarioRepository: UsuarioRepository;
  sessionRepository: SessionRepository;
  activityLogService: ActivityLogService;
  db: Database;
};

export const createAuthService = (deps: AuthServiceDeps): IAuthService => {
  const { usuarioRepository, sessionRepository, activityLogService, db } = deps;
  const roleRepository = createRoleRepository(db);

  const generateToken = (user: TUsuarioResponse): string => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET não configurado");
    return jwt.sign(
      { userId: user.id, email: user.email, roleId: user.roleId },
      secret,
      { expiresIn: "1d" }
    );
  };

  const createSession = async (userId: string, token: string, request: FastifyRequest): Promise<void> => {
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const ip = request.ip;
    const ua = request.headers["user-agent"] || "unknown";
    await sessionRepository.createSession(userId, token, ip, ua, { agent: ua }, expiresAt);
  };

  const service: IAuthService = {
    register: async (data: TCreateUsuarioInput, request: FastifyRequest): Promise<Result<TRegisterResponse, AppError>> => {
      const validation = createUsuarioSchema.safeParse(data);
      if (!validation.success) {
        return Err(ErrorFactory.validation(formatZodError(validation.error), [], COMPONENT));
      }

      const { email, username } = validation.data;
      const existingEmail = await usuarioRepository.findByEmail(email);
      if (existingEmail) {
        return Err(ErrorFactory.conflict("Email já está em uso", "email", email, COMPONENT));
      }

      const existingUsername = await usuarioRepository.findByUsername(username);
      if (existingUsername) {
        return Err(ErrorFactory.conflict("Username já está em uso", "username", username, COMPONENT));
      }
      const defaultRole = await roleRepository.findRolePadrao();
      if (!defaultRole) {
        return Err(ErrorFactory.internalError("Role padrão não encontrada", COMPONENT));
      }

      const hashed = await bcrypt.hash(validation.data.password, 12);
      const userId = await usuarioRepository.create({ ...validation.data, password: hashed, roleId: defaultRole.id });
      const user = await usuarioRepository.findById(userId);
      if (!user) return Err(ErrorFactory.internalError("Falha ao criar usuário", COMPONENT));
      
      const token = generateToken(user);
      await createSession(userId, token, request);

      activityLogService.create({
        userId: user.id,
        activityType: ActivityType.USER_REGISTRATION,
        entityType: EntityType.USER,
        entityId: user.id,
        description: `Novo usuário registrado: ${user.email}`,
        ipAddress: request.ip,
        userAgent: request.headers["user-agent"],
      });

      return Ok({ user, token });
    },

    login: async (email: string, password: string, request: FastifyRequest): Promise<Result<TLoginResponse, AppError>> => {
      if (!email || !password) {
        return Err(ErrorFactory.validation("Email e senha obrigatórios", [], COMPONENT));
      }

      const userWithHash = await usuarioRepository.findByEmailWithPassword(email);
      if (!userWithHash || !userWithHash.password || userWithHash.status === StatusUsuario.Inativo) {
        return Err(ErrorFactory.unauthorized("Credenciais inválidas ou conta inativa", "invalid_credentials", COMPONENT));
      }

      const valid = await bcrypt.compare(password, userWithHash.password);

      if (!valid) {
        return Err(ErrorFactory.unauthorized("Senha incorreta", "invalid_credentials", COMPONENT));
      }

      await usuarioRepository.updateLastLogin(userWithHash.id);
      const user = await usuarioRepository.findById(userWithHash.id);
      if (!user) return Err(ErrorFactory.internalError("Usuário não encontrado após login", COMPONENT));

      const token = generateToken(user);
      await createSession(user.id, token, request);

      activityLogService.create({
        userId: user.id,
        activityType: ActivityType.USER_LOGIN,
        entityType: EntityType.USER,
        entityId: user.id,
        description: "Login com credenciais",
        ipAddress: request.ip,
        userAgent: request.headers["user-agent"],
      });

      return Ok({ user, token });
    },

    loginWithGoogle: async (idToken: string, request: FastifyRequest): Promise<Result<TGoogleLoginResponse, AppError>> => {
      try {
        const ticket = await client.verifyIdToken({
          idToken,
          audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        if (!payload?.email) {
          return Err(ErrorFactory.unauthorized("Token do Google inválido", "invalid_token", COMPONENT));
        }

        const { email, given_name, family_name, picture } = payload;
        let user = await usuarioRepository.findByEmail(email);
        let isNewUser = false;

        if (!user) {
          isNewUser = true;
          const defaultRole = await roleRepository.findRolePadrao();
          if (!defaultRole) {
            return Err(ErrorFactory.internalError("Role padrão não encontrada", COMPONENT));
          }

          const newUserId = await usuarioRepository.create({
            email,
            nome: given_name || "Usuário",
            sobrenome: family_name,
            username: email,
            password: `google-${Date.now()}`,
            avatarUrl: picture || null,
            roleId: defaultRole.id,
            tipo: "individual",
          });

          user = await usuarioRepository.findById(newUserId);
          if (!user) return Err(ErrorFactory.internalError("Falha ao criar usuário Google", COMPONENT));
        }

        const token = generateToken(user);
        await createSession(user.id, token, request);

        activityLogService.create({
          userId: user.id,
          activityType: ActivityType.USER_LOGIN,
          entityType: EntityType.USER,
          entityId: user.id,
          description: isNewUser ? `Registrado via Google` : `Login via Google`,
          ipAddress: request.ip,
          userAgent: request.headers["user-agent"],
          metadata: { provider: "google", isNewUser },
        });

        return Ok({
          user: {
            id: user.id,
            email: user.email,
            nome: given_name || user.nome,
            sobrenome: family_name || user.sobrenome,
            avatarUrl: user.avatarUrl,
          },
          token,
        });
      } catch (error) {
        console.error("Google Auth Error:", error);
        return Err(ErrorFactory.unauthorized("Falha na autenticação com Google", "missing_token", COMPONENT));
      }
    },

    logout: async (userId: string, token: string, request: FastifyRequest): Promise<Result<{ message: string }, AppError>> => {
      await sessionRepository.deleteSession(userId, token);

      activityLogService.create({
        userId,
        activityType: ActivityType.USER_LOGOUT,
        entityType: EntityType.SESSION,
        description: "Logout realizado",
        ipAddress: request.ip,
        userAgent: request.headers["user-agent"],
      });

      return Ok({ message: "Logout realizado com sucesso." });
    },

    getProfile: async (userId: string): Promise<Result<TProfileResponse, AppError>> => {
      const user = await usuarioRepository.findById(userId);
      if (!user) {
        return Err(ErrorFactory.notFound("Usuário não encontrado", "usuario", userId, COMPONENT));
      }
      return Ok({ user });
    },
  };

  return service;
};