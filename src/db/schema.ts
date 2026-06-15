import { pgTable, text, integer, timestamp, boolean, uuid, varchar, serial } from "drizzle-orm/pg-core";

export const rooms = pgTable("rooms", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code", { length: 6 }).notNull().unique(),
  hostName: varchar("host_name", { length: 100 }).notNull(),
  status: varchar("status", { length: 20 }).notNull().default("waiting"),
  currentQuestion: integer("current_question").notNull().default(0),
  questionStartedAt: timestamp("question_started_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const players = pgTable("players", {
  id: uuid("id").defaultRandom().primaryKey(),
  roomId: uuid("room_id").notNull().references(() => rooms.id),
  name: varchar("name", { length: 50 }).notNull(),
  avatar: varchar("avatar", { length: 10 }).notNull().default("🎮"),
  score: integer("score").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  isHost: boolean("is_host").notNull().default(false),
  connected: boolean("connected").notNull().default(true),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export const answers = pgTable("answers", {
  id: serial("id").primaryKey(),
  playerId: uuid("player_id").notNull().references(() => players.id),
  roomId: uuid("room_id").notNull().references(() => rooms.id),
  questionIndex: integer("question_index").notNull(),
  selectedOption: integer("selected_option").notNull(),
  isCorrect: boolean("is_correct").notNull(),
  timeMs: integer("time_ms").notNull(),
  points: integer("points").notNull().default(0),
  answeredAt: timestamp("answered_at").defaultNow().notNull(),
});