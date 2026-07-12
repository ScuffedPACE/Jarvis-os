import { randomUUID } from 'node:crypto';
import type Database from 'better-sqlite3';
import type { Memory, MemoryKind } from '../../shared/types';
import { nowIso } from '../persistence/db';

interface MemoryRow {
  id: string;
  kind: string;
  memory_key: string | null;
  value: string;
  tags_json: string;
  source: string;
  project_id: string | null;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
}

function toMemory(row: MemoryRow): Memory {
  return {
    id: row.id,
    kind: row.kind as MemoryKind,
    memoryKey: row.memory_key,
    value: row.value,
    tags: JSON.parse(row.tags_json) as string[],
    source: row.source as Memory['source'],
    projectId: row.project_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    archivedAt: row.archived_at,
  };
}

export function createMemoriesRepository(db: Database.Database) {
  return {
    findById(id: string): Memory | null {
      const row = db.prepare('SELECT * FROM memories WHERE id = ?').get(id) as
        | MemoryRow
        | undefined;
      return row ? toMemory(row) : null;
    },

    /** Active (non-archived) memories, newest first. */
    listActive(): Memory[] {
      const rows = db
        .prepare('SELECT * FROM memories WHERE archived_at IS NULL ORDER BY updated_at DESC')
        .all() as MemoryRow[];
      return rows.map(toMemory);
    },

    create(input: {
      kind: MemoryKind;
      value: string;
      memoryKey?: string | null;
      tags?: string[];
      source?: Memory['source'];
      projectId?: string | null;
    }): Memory {
      const now = nowIso();
      const memory: Memory = {
        id: randomUUID(),
        kind: input.kind,
        memoryKey: input.memoryKey ?? null,
        value: input.value,
        tags: input.tags ?? [],
        source: input.source ?? 'user_explicit',
        projectId: input.projectId ?? null,
        createdAt: now,
        updatedAt: now,
        archivedAt: null,
      };
      db.prepare(
        `INSERT INTO memories (id, kind, memory_key, value, tags_json, source, project_id, created_at, updated_at, archived_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
      ).run(
        memory.id,
        memory.kind,
        memory.memoryKey,
        memory.value,
        JSON.stringify(memory.tags),
        memory.source,
        memory.projectId,
        now,
        now,
      );
      return memory;
    },

    /** "Forget" archives rather than destroying historical references. */
    archive(id: string): Memory | null {
      const existing = this.findById(id);
      if (!existing || existing.archivedAt) return existing;
      const now = nowIso();
      db.prepare('UPDATE memories SET archived_at = ?, updated_at = ? WHERE id = ?').run(
        now,
        now,
        id,
      );
      return this.findById(id);
    },
  };
}

export type MemoriesRepository = ReturnType<typeof createMemoriesRepository>;
