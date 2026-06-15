import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { rooms, players } from "@/db/schema";
import { eq } from "drizzle-orm";

const AVATARS = ["🎮", "🚀", "⚡", "🔥", "💎", "🌟", "🎯", "🦊", "🐉", "🎸", "🏆", "💫", "🌈", "🎪", "🦁", "🐺"];

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const { playerName } = await req.json();

    if (!playerName || typeof playerName !== "string" || playerName.trim().length === 0) {
      return NextResponse.json({ error: "Nome do jogador é obrigatório" }, { status: 400 });
    }

    const [room] = await db.select().from(rooms).where(eq(rooms.code, code.toUpperCase()));

    if (!room) {
      return NextResponse.json({ error: "Sala não encontrada" }, { status: 404 });
    }

    if (room.status !== "waiting") {
      return NextResponse.json({ error: "O jogo já começou nesta sala" }, { status: 400 });
    }

    const existingPlayers = await db.select().from(players).where(eq(players.roomId, room.id));

    const existingNames = existingPlayers.map(p => p.name.toLowerCase());
    if (existingNames.includes(playerName.trim().toLowerCase())) {
      return NextResponse.json({ error: "Já existe um jogador com esse nome na sala" }, { status: 400 });
    }

    const usedAvatars = existingPlayers.map(p => p.avatar);
    const availableAvatars = AVATARS.filter(a => !usedAvatars.includes(a));
    const avatar = availableAvatars.length > 0
      ? availableAvatars[Math.floor(Math.random() * availableAvatars.length)]
      : AVATARS[Math.floor(Math.random() * AVATARS.length)];

    const [player] = await db.insert(players).values({
      roomId: room.id,
      name: playerName.trim(),
      avatar,
      isHost: false,
    }).returning();

    return NextResponse.json({ room, player });
  } catch (error) {
    console.error("Error joining room:", error);
    return NextResponse.json({ error: "Erro ao entrar na sala" }, { status: 500 });
  }
}