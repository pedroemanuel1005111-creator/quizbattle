import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { rooms, players } from "@/db/schema";

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function POST(req: NextRequest) {
  try {
    const { hostName } = await req.json();

    if (!hostName || typeof hostName !== "string" || hostName.trim().length === 0) {
      return NextResponse.json({ error: "Nome do host é obrigatório" }, { status: 400 });
    }

    const code = generateRoomCode();

    const [room] = await db.insert(rooms).values({
      code,
      hostName: hostName.trim(),
      status: "waiting",
    }).returning();

    const [host] = await db.insert(players).values({
      roomId: room.id,
      name: hostName.trim(),
      avatar: "👑",
      isHost: true,
    }).returning();

    return NextResponse.json({ room, player: host });
  } catch (error) {
    console.error("Error creating room:", error);
    return NextResponse.json({ error: "Erro ao criar sala" }, { status: 500 });
  }
}