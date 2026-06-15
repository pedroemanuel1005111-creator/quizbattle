import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { rooms } from "@/db/schema";
import { eq } from "drizzle-orm";
import { questions } from "@/lib/questions";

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

    const nextQuestion = room.currentQuestion + 1;

    if (nextQuestion >= questions.length) {
      const [updated] = await db
        .update(rooms)
        .set({ status: "finished" })
        .where(eq(rooms.id, room.id))
        .returning();

      return NextResponse.json({ room: updated, gameOver: true });
    }

    const [updated] = await db
      .update(rooms)
      .set({
        currentQuestion: nextQuestion,
        questionStartedAt: new Date(),
      })
      .where(eq(rooms.id, room.id))
      .returning();

    return NextResponse.json({ room: updated, gameOver: false });
  } catch (error) {
    console.error("Error advancing question:", error);
    return NextResponse.json({ error: "Erro ao avançar questão" }, { status: 500 });
  }
}