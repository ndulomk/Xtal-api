import { TActivityLogDbRow, TActivityLogResponse } from "../types/activity-log.types.js";

export function MapActivityLogRow(row: TActivityLogDbRow): TActivityLogResponse {
  return {
    id: row.id,
    userId: row.user_id,
    sessionId: row.session_id,
    activityType: row.activity_type,
    entityType: row.entity_type,
    entityId: row.entity_id,
    description: row.description,
    ipAddress: row.ip_address,
    userAgent: row.user_agent,
    metadata: row.metadata ? JSON.parse(JSON.stringify(row.metadata)) : null,
    createdAt: row.created_at,
  };
}
