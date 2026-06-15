import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { rooms } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;

    const [room] = await db.select().from(rooms).where(eq(rooms.code, code.toUpperCase()));

    if (!room) {
      return NextResponse.json({ error: "Sala não encontrada" }, { status: 404 });
    }

    if (room.status !== "waiting") {
      return NextResponse.json({ error: "O jogo já foi iniciado" }, { status: 400 });
    }

    const [updated] = await db
      .update(rooms)
      .set({
        status: "playing",
        currentQuestion: 0,
        questionStartedAt: new Date(),
      })
      .where(eq(rooms.id, room.id))
      .returning();

    return NextResponse.json({ room: updated });
  } catch (error) {
    console.error("Error starting game:", error);
    return NextResponse.json({ error: "Erro ao iniciar jogo" }, { status: 500 });
  }
}