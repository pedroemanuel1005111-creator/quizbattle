import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { rooms, players, answers } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { questions } from "@/lib/questions";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await params;
    const { playerId, questionIndex, selectedOption, timeMs } = await req.json();

    const [room] = await db.select().from(rooms).where(eq(rooms.code, code.toUpperCase()));

    if (!room) {
      return NextResponse.json({ error: "Sala não encontrada" }, { status: 404 });
    }

    if (room.status !== "playing") {
      return NextResponse.json({ error: "O jogo não está em andamento" }, { status: 400 });
    }

    const existing = await db
      .select()
      .from(answers)
      .where(
        and(
          eq(answers.playerId, playerId),
          eq(answers.roomId, room.id),
          eq(answers.questionIndex, questionIndex)
        )
      );

    if (existing.length > 0) {
      return NextResponse.json({ error: "Você já respondeu esta pergunta" }, { status: 400 });
    }

    const question = questions[questionIndex];
    if (!question) {
      return NextResponse.json({ error: "Pergunta inválida" }, { status: 400 });
    }

    const isCorrect = selectedOption === question.correctIndex;
    const timeLimitMs = question.timeLimit * 1000;

    let points = 0;
    if (isCorrect) {
      const timeBonus = Math.max(0, 1 - (timeMs / timeLimitMs));
      points = Math.round(question.points * (0.5 + 0.5 * timeBonus));
    }

    const [player] = await db.select().from(players).where(eq(players.id, playerId));
    if (!player) {
      return NextResponse.json({ error: "Jogador não encontrado" }, { status: 404 });
    }

    const newStreak = isCorrect ? player.streak + 1 : 0;

    let streakBonus = 0;
    if (isCorrect && newStreak >= 3) {
      streakBonus = Math.min(newStreak * 50, 300);
      points += streakBonus;
    }

    const [answer] = await db.insert(answers).values({
      playerId,
      roomId: room.id,
      questionIndex,
      selectedOption,
      isCorrect,
      timeMs: Math.round(timeMs),
      points,
    }).returning();

    await db
      .update(players)
      .set({
        score: player.score + points,
        streak: newStreak,
      })
      .where(eq(players.id, playerId));

    return NextResponse.json({
      answer,
      isCorrect,
      points,
      streakBonus,
      newStreak,
      totalScore: player.score + points,
    });
  } catch (error) {
    console.error("Error submitting answer:", error);
    return NextResponse.json({ error: "Erro ao enviar resposta" }, { status: 500 });
  }
}