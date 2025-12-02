import { TCreateUsuarioInput, TUpdateUsuarioInput } from "../schemas/user.schema.js";
import { UsuarioRepository, StatusUsuario, TUsuarioResponse, TUsuarioQueryRequest, TUsuarioDbRow } from "../types/user.types.js";
import { MapUsuarioRow } from "../models/user.model.js";
import { Database } from "@/config/database.js";

export const createUsuarioRepository = (db: Database): UsuarioRepository => {
  const withActive = (baseSql: string, extraParams: (string | boolean)[] = []) => {
    const sql = `${baseSql} AND status != $1`;
    const params = [StatusUsuario.Inativo, ...extraParams];
    return { sql, params };
  };

  const repo: UsuarioRepository = {
    create: async (data: TCreateUsuarioInput): Promise<string> => {
      const sql = `
        INSERT INTO usuarios
          (username, email, telefone, password, nome, sobrenome, avatar_url, tipo, role_id)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING id
      `;
      const values = [
        data.username,
        data.email,
        data.telefone,
        data.password,
        data.nome,
        data.sobrenome,
        data.avatarUrl,
        data.tipo,
        data.roleId,
      ];

      const result = await db.query(sql, values);
      return result.rows[0].id;
    },

    findById: async (id: string): Promise<TUsuarioResponse | null> => {
      const { sql, params } = withActive(`SELECT * FROM usuarios WHERE id = $2`, [id]);
      const result = await db.query(sql, params);
      return result.rows[0] ? MapUsuarioRow(result.rows[0]) : null;
    },

    findByEmail: async (email: string): Promise<TUsuarioResponse | null> => {
      const { sql, params } = withActive(`SELECT * FROM usuarios WHERE email = $2`, [email]);
      const result = await db.query(sql, params);
      return result.rows[0] ? MapUsuarioRow(result.rows[0]) : null;
    },

    findByUsername: async (username: string): Promise<TUsuarioResponse | null> => {
      const { sql, params } = withActive(`SELECT * FROM usuarios WHERE username = $2`, [username]);
      const result = await db.query(sql, params);
      return result.rows[0] ? MapUsuarioRow(result.rows[0]) : null;
    },

    findByEmailWithPassword: async (email: string): Promise<TUsuarioDbRow & { password: string } | null> => {
      const { sql, params } = withActive(
        `SELECT *, password FROM usuarios WHERE email = $2`,
        [email]
      );
      const result = await db.query(sql, params);
      return result.rows[0] || null;
    },

    updateLastLogin: async (id: string): Promise<void> => {
      await db.query(
        `UPDATE usuarios SET ultimo_login_em = NOW(), updated_at = NOW() WHERE id = $1`,
        [id]
      );
    },

    getAll: async ({
      page = 1,
      limit = 10,
      search,
      email,
      status,
      verificado,
    }: TUsuarioQueryRequest): Promise<{ data: TUsuarioResponse[]; total: number }> => {
      const offset = (page - 1) * limit;
      const conditions: string[] = [`status != $1`];
      const params: (string | boolean)[] = [StatusUsuario.Inativo];
      let counter = 2;

      if (email) {
        conditions.push(`email = $${counter++}`);
        params.push(email);
      }
      if (status) {
        conditions.push(`status = $${counter++}`);
        params.push(status);
      }
      if (verificado !== undefined) {
        conditions.push(`verificado = $${counter++}`);
        params.push(verificado);
      }
      if (search) {
        conditions.push(`(username ILIKE $${counter} OR nome ILIKE $${counter} OR email ILIKE $${counter})`);
        params.push(`%${search}%`);
        counter++;
      }

      const whereClause = conditions.join(" AND ");
      const dataSql = `
        SELECT * FROM usuarios
        WHERE ${whereClause}
        ORDER BY created_at DESC
        LIMIT $${counter} OFFSET $${counter + 1}
      `;
      const countSql = `SELECT COUNT(*) AS total FROM usuarios WHERE ${whereClause}`;

      const [dataResult, countResult] = await Promise.all([
        db.query(dataSql, [...params, limit, offset]),
        db.query(countSql, params),
      ]);

      const data = dataResult.rows.map(MapUsuarioRow);
      const total = parseInt(countResult.rows[0]?.total || "0", 10);

      return { data, total };
    },

    update: async ({ id, data }: { id: string; data: TUpdateUsuarioInput }): Promise<TUsuarioResponse | null> => {
      const existing = await repo.findById(id);
      if (!existing) return null;

      const fieldMapping: Record<string, string> = {
        username: "username",
        email: "email",
        telefone: "telefone",
        password: "password",
        nome: "nome",
        sobrenome: "sobrenome",
        avatarUrl: "avatar_url",
        tipo: "tipo",
        status: "status",
        roleId: "role_id",
        deletedAt: "deleted_at",
      };

      const sets: string[] = [];
      const values: (string | number | boolean | null)[] = [];
      let counter = 1;

      for (const [key, value] of Object.entries(data)) {
        if (value !== undefined && fieldMapping[key]) {
          sets.push(`${fieldMapping[key]} = $${counter++}`);
          values.push(value);
        }
      }

      if (sets.length === 0) return existing;

      sets.push(`updated_at = NOW()`);
      values.push(id);

      const sql = `
        UPDATE usuarios
        SET ${sets.join(", ")}
        WHERE id = $${counter}
        RETURNING *
      `;

      const result = await db.query(sql, values);
      return result.rows[0] ? MapUsuarioRow(result.rows[0]) : null;
    },

    delete: async (id: string): Promise<void> => {
      await db.query(
        `UPDATE usuarios SET status = $1, deleted_at = NOW(), updated_at = NOW() WHERE id = $2`,
        [StatusUsuario.Inativo, id]
      );
    },
  };

  return repo;
};