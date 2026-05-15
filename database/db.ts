/**
 * db.ts — SQLite database initialisation + all queries
 *
 * Schema
 * ──────
 * groups  (id TEXT PK, name TEXT, color TEXT, createdAt INTEGER)
 * flashcards (id TEXT PK, group_id TEXT FK, question_audio_uri TEXT, createdAt INTEGER)
 * responses  (id TEXT PK, flashcard_id TEXT FK, audio_uri TEXT, is_correct INTEGER, sort_order INTEGER)
 *
 * Audio files are stored in:
 *   FileSystem.documentDirectory + 'audio/<id>.m4a'
 */

import {
  DatabaseTables,
  FlashcardWithResponses,
  Group,
  GroupWithFlashcards,
  Response,
} from "@/types/database";
import * as FileSystem from "expo-file-system";
import * as SQLite from "expo-sqlite";

// ── Singleton DB ──────────────────────────────────────────────────────────────
let _db: SQLite.SQLiteDatabase | null = null;

export function getDb(): SQLite.SQLiteDatabase {
  if (!_db) _db = SQLite.openDatabaseSync("flashcards.db");
  // console.log(_db);
  return _db;
}

// ── Audio directory ───────────────────────────────────────────────────────────
export const AUDIO_DIR = FileSystem.documentDirectory + "audios/";

export async function ensureAudioDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(AUDIO_DIR);
  if (!info.exists)
    await FileSystem.makeDirectoryAsync(AUDIO_DIR, { intermediates: true });
}

/**
 * Copy a recorded temp file into the persistent audio directory.
 * Returns the new permanent URI.
 */
export async function persistAudio(
  tempUri: string,
  id: string,
): Promise<string> {
  await ensureAudioDir();
  const dest = AUDIO_DIR + id + ".m4a";
  await FileSystem.copyAsync({ from: tempUri, to: dest });
  return dest;
}

/**
 * Delete an audio file from the persistent directory (best-effort).
 */
export async function deleteAudio(uri: string | null): Promise<void> {
  if (!uri) return;
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (info.exists) await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {}
}

// ── Migrations ────────────────────────────────────────────────────────────────
export function initDb(): void {
  const db = getDb();
  db.execSync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS groups (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      parent_id INTEGER DEFAULT NULL,          
      name      TEXT    NOT NULL,
      color     TEXT    NOT NULL,
      createdAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS flashcards (
      id                 INTEGER PRIMARY KEY AUTOINCREMENT,
      group_id           INTEGER NOT NULL,
      question_audio_uri TEXT,
      createdAt          INTEGER NOT NULL,
      FOREIGN KEY (group_id) REFERENCES groups(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS responses (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      flashcard_id INTEGER NOT NULL,
      audio_uri    TEXT,
      is_correct   INTEGER NOT NULL DEFAULT 0,
      sort_order   INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (flashcard_id) REFERENCES flashcards(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_flashcards_group ON flashcards(group_id);
    CREATE INDEX IF NOT EXISTS idx_responses_flashcard ON responses(flashcard_id);
  `);
}

/**
 * -- TABLE groups, NULL = racine
 * Un groupe avec parent_id = NULL est à la racine.
 * Un groupe avec parent_id = 3 est un sous-dossier
 * du groupe 3.
 */

/* ============================================================================
 * DB ROW TYPES
 * ============================================================================
 */

type GroupRow = DatabaseTables["groups"];

type FlashcardRow = DatabaseTables["flashcards"];

type ResponseRow = DatabaseTables["responses"];

/* ============================================================================
 * GROUPS
 * ============================================================================
 */

export async function dbGetGroupById(
  groupId: GroupRow["id"],
): Promise<GroupWithFlashcards | null> {
  const db = getDb();

  const groupRow = await db.getFirstAsync<GroupRow>(
    "SELECT * FROM groups WHERE id = ?",
    groupId!,
  );

  if (!groupRow) {
    return null;
  }

  const flashcards = dbGetFlashcardsByGroup(groupRow.id!);

  return {
    id: groupRow.id,
    name: groupRow.name,
    color: groupRow.color,
    createdAt: groupRow.createdAt,
    flashcards,
  };
}

export function dbGetAllGroups(): GroupWithFlashcards[] {
  const db = getDb();

  const groupRows = db.getAllSync<GroupRow>(
    "SELECT * FROM groups ORDER BY createdAt ASC",
  );

  return groupRows.map((groupRow) => ({
    id: groupRow.id,
    name: groupRow.name,
    color: groupRow.color,
    createdAt: groupRow.createdAt,
    flashcards: dbGetFlashcardsByGroup(groupRow.id!),
  }));
}

/**
 * Insert a group.
 *
 * @returns Inserted row id
 */
export async function dbInsertGroup({
  name,
  color,
  createdAt,
}: Group): Promise<GroupRow["id"]> {
  const db = getDb();

  const result = await db.runAsync(
    `
      INSERT INTO groups (
        name,
        color,
        createdAt
      )
      VALUES (?, ?, ?)
    `,
    name,
    color,
    createdAt,
  );

  return result.lastInsertRowId;
}

export function dbUpdateGroup(group: Group): void {
  const db = getDb();

  db.runSync(
    `
      UPDATE groups
      SET
        name = ?,
        color = ?
      WHERE id = ?
    `,
    group.name,
    group.color,
    group.id!,
  );
}

export function dbDeleteGroup(groupId: GroupRow["id"]): void {
  const db = getDb();

  const cards = dbGetFlashcardsByGroup(groupId!);

  for (const card of cards) {
    deleteAudio(card.question_audio_uri ?? "");

    for (const response of card.responses) {
      deleteAudio(response.audio_uri);
    }
  }

  db.runSync("DELETE FROM groups WHERE id = ?", groupId!);
}

/* ============================================================================
 * FLASHCARDS
 * ============================================================================
 */

export function dbGetFlashcardsByGroup(
  groupId: FlashcardRow["group_id"],
): FlashcardWithResponses[] {
  const db = getDb();

  const rows = db.getAllSync<FlashcardRow>(
    `
      SELECT *
      FROM flashcards
      WHERE group_id = ?
      ORDER BY createdAt ASC
    `,
    groupId,
  );

  return rows.map(
    (row): FlashcardWithResponses => ({
      id: row.id,

      group_id: groupId,

      question_audio_uri: row.question_audio_uri ?? "",

      responses: dbGetResponsesByFlashcard(row.id!),

      createdAt: row.createdAt,
    }),
  );
}

export function dbInsertFlashcard(
  groupId: FlashcardRow["group_id"],
  card: FlashcardWithResponses,
): FlashcardRow["id"] {
  const db = getDb();

  const result = db.runSync(
    `
      INSERT INTO flashcards (
        group_id,
        question_audio_uri,
        createdAt
      )
      VALUES (?, ?, ?)
    `,
    groupId,
    card.question_audio_uri || null,
    card.createdAt,
  );

  card.responses.forEach((response, index) => {
    dbInsertResponse(
      card.id!,
      response.audio_uri!,
      response.is_correct ? true : false,
      index,
    );
  });

  return result.lastInsertRowId;
}

export function dbUpdateFlashcard(card: FlashcardWithResponses): void {
  const db = getDb();

  db.runSync(
    `
      UPDATE flashcards
      SET question_audio_uri = ?
      WHERE id = ?
    `,
    card.question_audio_uri || null,
    card.id!,
  );

  const oldResponses = dbGetResponsesByFlashcard(card.id!);

  const newIds = new Set(card.responses.map((response) => response.id));

  for (const oldResponse of oldResponses) {
    if (!newIds.has(oldResponse.id)) {
      deleteAudio(oldResponse.audio_uri);
    }
  }

  db.runSync("DELETE FROM responses WHERE flashcard_id = ?", card.id!);

  card.responses.forEach((response, index) => {
    dbInsertResponse(
      card.id!,
      response.audio_uri!,
      response.is_correct ? true : false,
      index,
    );
  });
}

export function dbDeleteFlashcard(cardId: FlashcardRow["id"]): void {
  const db = getDb();

  const card = db.getFirstSync<Pick<FlashcardRow, "question_audio_uri">>(
    `
      SELECT question_audio_uri
      FROM flashcards
      WHERE id = ?
    `,
    cardId!,
  );

  if (card?.question_audio_uri) {
    deleteAudio(card.question_audio_uri);
  }

  const responses = dbGetResponsesByFlashcard(cardId!);

  for (const response of responses) {
    deleteAudio(response.audio_uri);
  }

  db.runSync("DELETE FROM flashcards WHERE id = ?", cardId!);
}

/* ============================================================================
 * RESPONSES
 * ============================================================================
 */

export function dbGetResponsesByFlashcard(
  flashcardId: ResponseRow["flashcard_id"],
): Response[] {
  const db = getDb();

  const rows = db.getAllSync<ResponseRow>(
    `
      SELECT *
      FROM responses
      WHERE flashcard_id = ?
      ORDER BY sort_order ASC
    `,
    flashcardId,
  );

  return rows.map((row: Response) => ({
    id: row.id,
    flashcard_id: flashcardId,
    audio_uri: row.audio_uri ?? null,
    is_correct: row.is_correct === 1 ? 1 : 0,
  }));
}

export function dbInsertResponse(
  flashcard_id: ResponseRow["flashcard_id"],
  audio_uri: string,
  is_correct: boolean,
  order: number,
): number {
  const db = getDb();

  const result = db.runSync(
    `
      INSERT INTO responses (
        flashcard_id,
        audio_uri,
        is_correct,
        sort_order
      )
      VALUES (?, ?, ?, ?)
    `,
    flashcard_id,
    audio_uri,
    is_correct ? 1 : 0,
    order,
  );

  return result.lastInsertRowId;
}

export function dbDeleteResponse(id: ResponseRow["id"]): void {
  const db = getDb();

  const response = db.getFirstSync<Pick<ResponseRow, "audio_uri">>(
    `
      SELECT audio_uri
      FROM responses
      WHERE id = ?
    `,
    id!,
  );

  if (response?.audio_uri) {
    deleteAudio(response.audio_uri);
  }

  db.runSync("DELETE FROM responses WHERE id = ?", id!);
}

export function dbUpdateFlashcardQuestion(
  id: FlashcardRow["id"],
  question_audio_uri: FlashcardRow["question_audio_uri"],
): void {
  const db = getDb();

  db.runSync(
    `
      UPDATE flashcards
      SET
        question_audio_uri = ?
      WHERE id = ?
    `,
    question_audio_uri,
    id!,
  );
}

export function dbUpdateResponseAudio(
  id: ResponseRow["id"],
  audio_uri: ResponseRow["audio_uri"],
): void {
  const db = getDb();

  db.runSync(
    `
      UPDATE responses
      SET
        audio_uri = ?
      WHERE id = ?
    `,
    audio_uri,
    id!,
  );
}

export function dbToggleResponseIsCorrect(id: ResponseRow["id"]): void {
  const db = getDb();

  const response = db.getFirstSync<Pick<ResponseRow, "is_correct">>(
    `
      SELECT is_correct
      FROM responses
      WHERE id = ?
    `,
    id!,
  );

  db.runSync(
    `
      UPDATE responses
      SET
        is_correct = ?
      WHERE id = ?
    `,
    response?.is_correct ? 0 : 1,
    id!,
  );
}
