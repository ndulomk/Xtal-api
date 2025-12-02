import { Database } from "@/config/database.js";
import { SessionRepository, TSessionDbRow } from "../types/session.types.js";

export const createSessionRepository = (db: Database): SessionRepository => {
  const repo: SessionRepository = {
    createSession: async (userId, token, ipAddress, userAgent, deviceInfo, expiresAt) => {
      await db.query(
        `INSERT INTO sessoes_usuarios 
         (user_id, token, ip_address, user_agent, device_info, expires_at) 
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [userId, token, ipAddress, userAgent, JSON.stringify(deviceInfo), expiresAt]
      );
    },

    deleteSession: async (userId, token) => {
      await db.query(
        `DELETE FROM sessoes_usuarios WHERE user_id = $1 AND token = $2`,
        [userId, token]
      );
    },

    findValidSession: async (userId, token): Promise<TSessionDbRow | null> => {
      const result = await db.query(
        `SELECT * FROM sessoes_usuarios 
         WHERE user_id = $1 AND token = $2 AND expires_at > NOW()`,
        [userId, token]
      );
      return result.rows[0] || null;
    },

    updateLastActivity: async (userId, token) => {
      await db.query(
        `UPDATE sessoes_usuarios 
         SET ultima_atividade_em = NOW() 
         WHERE user_id = $1 AND token = $2`,
        [userId, token]
      );
    },
  };

  return repo;
};