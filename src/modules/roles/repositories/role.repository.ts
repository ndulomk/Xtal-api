import { TCreateRoleInput, TUpdateRoleInput } from "../schemas/role.schema.js";
import { RoleRepository, TRoleResponse } from "../types/role.types.js";
import { MapRoleRow } from "../models/role.model.js";
import { Database } from "@/config/database.js";

export const createRoleRepository = (db: Database): RoleRepository => {
  const withActive = (baseSql: string, extraParams: (string | number)[] = []) => {
    const sql = `${baseSql} AND ativo = true`;
    return { sql, params: extraParams };
  };

  const repo: RoleRepository = {
    create: async (data: TCreateRoleInput): Promise<string> => {
      const sql = `
        INSERT INTO roles (nome, descricao, permissions)
        VALUES ($1, $2, $3::jsonb)
        RETURNING id
      `;
      const result = await db.query(sql, [
        data.nome,
        data.descricao || null,
        JSON.stringify(data.permissions),
      ]);
      return result.rows[0].id;
    },

    findById: async (id: string): Promise<TRoleResponse | null> => {
      const { sql, params } = withActive(`SELECT * FROM roles WHERE id = $1`, [id]);
      const result = await db.query(sql, params);
      return result.rows[0] ? MapRoleRow(result.rows[0]) : null;
    },

    findByName: async (nome: string): Promise<TRoleResponse | null> => {
      const { sql, params } = withActive(`SELECT * FROM roles WHERE nome = $1`, [nome]);
      const result = await db.query(sql, params);
      return result.rows[0] ? MapRoleRow(result.rows[0]) : null;
    },

    findRolePadrao: async (): Promise<TRoleResponse | null> => {
      const { sql, params } = withActive(`SELECT * FROM roles WHERE nome = $1`, ['admin']);
      const result = await db.query(sql, params);
      return result.rows[0] ? MapRoleRow(result.rows[0]) : null;
    },

    findAll: async ({ page = 1, limit = 10, search }: { page: number; limit: number; search?: string }) => {
      const offset = (page - 1) * limit;
      let sql = `SELECT * FROM roles WHERE ativo = true`;
      const params: (string | number)[] = [];
      let counter = 1;

      if (search) {
        sql += ` AND nome ILIKE $${counter++}`;
        params.push(`%${search}%`);
      }

      sql += ` ORDER BY created_at DESC LIMIT $${counter++} OFFSET $${counter++}`;
      params.push(limit, offset);

      const countSql = `SELECT COUNT(*) FROM roles WHERE ativo = true` + (search ? ` AND nome ILIKE $1` : "");
      const countParams = search ? [`%${search}%`] : [];

      const [dataResult, countResult] = await Promise.all([
        db.query(sql, params),
        db.query(countSql, countParams),
      ]);

      return {
        data: dataResult.rows.map(MapRoleRow),
        total: parseInt(countResult.rows[0].count, 10),
      };
    },

    findAllWithoutPermissions: async ({ page = 1, limit = 10, search }: { page: number; limit: number; search?: string }) => {
      const offset = (page - 1) * limit;
      let sql = `SELECT id, nome, descricao, ativo, created_at, updated_at FROM roles WHERE ativo = true`;
      const params: (string | number)[] = [];
      let counter = 1;

      if (search) {
        sql += ` AND nome ILIKE $${counter++}`;
        params.push(`%${search}%`);
      }

      sql += ` ORDER BY created_at DESC LIMIT $${counter++} OFFSET $${counter++}`;
      params.push(limit, offset);

      const countSql = `SELECT COUNT(*) FROM roles WHERE ativo = true` + (search ? ` AND nome ILIKE $1` : "");
      const countParams = search ? [`%${search}%`] : [];

      const [dataResult, countResult] = await Promise.all([
        db.query(sql, params),
        db.query(countSql, countParams),
      ]);

      const data = dataResult.rows.map((row) => MapRoleRow({ ...row, permissions: [] }));
      return { data, total: parseInt(countResult.rows[0].count, 10) };
    },

    update: async ({ id, data }: { id: string; data: TUpdateRoleInput }): Promise<TRoleResponse | null> => {
      const existing = await repo.findById(id);
      if (!existing) return null;

      const sets: string[] = [];
      const values: (string | null)[] = [];
      let counter = 1;

      if (data.nome !== undefined) {
        sets.push(`nome = $${counter++}`);
        values.push(data.nome);
      }
      if (data.descricao !== undefined) {
        sets.push(`descricao = $${counter++}`);
        values.push(data.descricao);
      }
      if (data.permissions !== undefined) {
        sets.push(`permissions = $${counter++}::jsonb`); 
        values.push(JSON.stringify(data.permissions));
      }

      if (sets.length === 0) return existing;

      sets.push(`updated_at = NOW()`);
      values.push(id);

      const sql = `
        UPDATE roles
        SET ${sets.join(", ")}
        WHERE id = $${counter}
        RETURNING *
      `;

      const result = await db.query(sql, values);
      return result.rows[0] ? MapRoleRow(result.rows[0]) : null;
    },

    delete: async (id: string): Promise<void> => {
      await db.query(`UPDATE roles SET ativo = false, updated_at = NOW() WHERE id = $1`, [id]);
    },

    findByPermission: async (permissionKey: string): Promise<TRoleResponse[]> => {
      const sql = `
        SELECT * FROM roles
        WHERE ativo = true
          AND permissions @> $1
      `;
      const result = await db.query(sql, [[{ key: permissionKey, allowed: true }]]);
      return result.rows.map(MapRoleRow);
    },

    checkIfRoleIsInUse: async (roleId: string): Promise<boolean> => {
      const sql = `SELECT 1 FROM usuarios WHERE role_id = $1 LIMIT 1`;
      const result = await db.query(sql, [roleId]);
      return result.rows.length > 0;
    },
  };

  return repo;
};