import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { rooms, players, answers } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    const [room] = await db.select().from(rooms).where(eq(rooms.code, code.toUpperCase()));

    if (!room) {
      return NextResponse.json({ error: "Sala não encontrada" }, { status: 404 });
    }

    const roomPlayers = await db
      .select()
      .from(players)
      .where(eq(players.roomId, room.id))
      .orderBy(desc(players.score));

    const roomAnswers = await db
      .select()
      .from(answers)
      .where(eq(answers.roomId, room.id));

    return NextResponse.json({ room, players: roomPlayers, answers: roomAnswers });
  } catch (error) {
    console.error("Error fetching room:", error);
    return NextResponse.json({ error: "Erro ao buscar sala" }, { status: 500 });
  }
}