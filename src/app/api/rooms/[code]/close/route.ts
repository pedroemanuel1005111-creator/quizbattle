import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { rooms, players, answers } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const { playerId } = await req.json();

    const [room] = await db.select().from(rooms).where(eq(rooms.code, code.toUpperCase()));

    if (!room) {
      return NextResponse.json({ error: "Sala não encontrada" }, { status: 404 });
    }

    if (playerId) {
      const [player] = await db.select().from(players).where(eq(players.id, playerId));
      if (!player || !player.isHost) {
        return NextResponse.json({ error: "Apenas o host pode fechar a sala" }, { status: 403 });
      }
    }

    await db.delete(answers).where(eq(answers.roomId, room.id));
    await db.delete(players).where(eq(players.roomId, room.id));
    await db.delete(rooms).where(eq(rooms.id, room.id));

    return NextResponse.json({ success: true, message: "Sala fechada com sucesso" });
  } catch (error) {
    console.error("Error closing room:", error);
    return NextResponse.json({ error: "Erro ao fechar sala" }, { status: 500 });
  }
}