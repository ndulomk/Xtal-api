import { sql } from 'drizzle-orm';
import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
  inet,
} from 'drizzle-orm/pg-core';

export const updateTimestampFunction = sql`
  CREATE OR REPLACE FUNCTION update_updated_at()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;
`;


export enum StatusUsuario {
  Ativo = 'ativo',
  Inativo = 'inativo',
  Suspenso = 'suspenso',
}

export const roles = pgTable('roles', {
  id: uuid('id').primaryKey().default(sql`uuid_generate_v7()`),
  nome: text('nome').notNull().unique(),
  descricao: text('descricao'),
  permissions: jsonb('permissions'),
  ativo: boolean('ativo').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  nomeIdx: uniqueIndex('roles_nome_idx').on(t.nome),
}));

export const usuarios = pgTable('usuarios', {
  id: uuid('id').primaryKey().default(sql`uuid_generate_v7()`),
  username: varchar('username', { length: 50 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  telefone: varchar('telefone', { length: 20 }),
  password: varchar('password', { length: 255 }).notNull(),
  nome: varchar('nome', { length: 100 }),
  sobrenome: varchar('sobrenome', { length: 100 }),
  avatarUrl: text('avatar_url'),
  tipo: varchar('tipo', { length: 20 }).notNull().default('individual'),
  status: varchar('status', { length: 20 }).notNull().default(StatusUsuario.Ativo),
  verificado: boolean('verificado').default(false),
  roleId: uuid('role_id').references(() => roles.id, { onDelete: 'set null' }),
  ultimoLoginEm: timestamp('ultimo_login_em', { withTimezone: true }),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  idxEmail: index('idx_usuarios_email').on(t.email),
}));

export const sessoesUsuarios = pgTable('sessoes_usuarios', {
  id: uuid('id').primaryKey().default(sql`uuid_generate_v7()`),
  userId: uuid('user_id').notNull().references(() => usuarios.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  ipAddress: inet('ip_address'),
  userAgent: text('user_agent'),
  deviceInfo: jsonb('device_info'),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  ultimaAtividadeEm: timestamp('ultima_atividade_em', { withTimezone: true }).defaultNow(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => ({
  tokenIdx: uniqueIndex('sessoes_token_idx').on(t.token),
}));

export const activityLogs = pgTable('activity_logs', {
  id: uuid('id').primaryKey().default(sql`uuid_generate_v7()`),
  userId: uuid('user_id').references(() => usuarios.id, { onDelete: 'set null' }),
  sessionId: uuid('session_id').references(() => sessoesUsuarios.id, { onDelete: 'set null' }),
  activityType: varchar('activity_type', { length: 50 }).notNull(),
  entityType: varchar('entity_type', { length: 50 }).notNull(),
  entityId: uuid('entity_id'),
  description: text('description').notNull(),
  ipAddress: varchar('ip_address', { length: 45 }),
  userAgent: text('user_agent'),
  metadata: jsonb('metadata'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  idxUser: index('idx_activity_user').on(t.userId),
  idxType: index('idx_activity_type').on(t.activityType),
}));

// === TRIGGERS updated_at ===
const tablesWithUpdatedAt = [
  'roles', 'usuarios', 'sessoes_usuarios','activity_logs'
];

export const applyUpdatedAtTriggers = sql`
  'user_wallets', 'transactions', 'payments'
  ${tablesWithUpdatedAt.map(table => sql`
    DROP TRIGGER IF EXISTS trg_${table}_updated ON ${sql.identifier(table)};
    CREATE TRIGGER trg_${table}_updated
      BEFORE UPDATE ON ${sql.identifier(table)}
      FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  `)}
`;