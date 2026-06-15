"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { questions } from "@/lib/questions";

interface Player {
  id: string;
  roomId: string;
  name: string;
  avatar: string;
  score: number;
  streak: number;
  isHost: boolean;
  connected: boolean;
}

interface Room {
  id: string;
  code: string;
  hostName: string;
  status: string;
  currentQuestion: number;
  questionStartedAt: string | null;
}

interface Answer {
  id: number;
  playerId: string;
  roomId: string;
  questionIndex: number;
  selectedOption: number;
  isCorrect: boolean;
  timeMs: number;
  points: number;
}

type GamePhase = "lobby" | "countdown" | "question" | "result" | "leaderboard" | "finished";

const OPTION_STYLES = [
  { bg: "bg-gradient-to-br from-[#e21b3c] to-[#c0172f]", hover: "hover:from-[#f02040] hover:to-[#d01a33]", shadow: "shadow-[0_6px_0_#8c1025]", ring: "ring-[#ff4060]", icon: "▲" },
  { bg: "bg-gradient-to-br from-[#1368ce] to-[#0d50a0]", hover: "hover:from-[#1878e8] hover:to-[#1060b8]", shadow: "shadow-[0_6px_0_#0a3870]", ring: "ring-[#4090ff]", icon: "◆" },
  { bg: "bg-gradient-to-br from-[#d89e00] to-[#b07f00]", hover: "hover:from-[#f0b000] hover:to-[#c89000]", shadow: "shadow-[0_6px_0_#806000]", ring: "ring-[#ffc830]", icon: "●" },
  { bg: "bg-gradient-to-br from-[#26890c] to-[#1c6a08]", hover: "hover:from-[#2ea010] hover:to-[#22800c]", shadow: "shadow-[0_6px_0_#144d06]", ring: "ring-[#40c020]", icon: "■" },
];

function CloseRoomModal({ onClose, onConfirm, closing }: { onClose: () => void; onConfirm: () => void; closing: boolean; }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-sm animate-bounce-in">
        <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-r from-red-500 to-orange-500 opacity-60 blur-sm" />
        <div className="relative rounded-3xl bg-[#0f0a1e]/95 backdrop-blur-xl p-8 border border-white/[0.08]">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-500/20 mb-4 text-4xl">⚠️</div>
            <h3 className="text-xl font-bold text-white mb-2">Fechar Sala</h3>
            <p className="text-gray-400 text-sm leading-relaxed">Tem certeza? Todos os jogadores serão desconectados e os dados da partida serão perdidos.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 py-3 px-4 rounded-xl bg-white/[0.06] border border-white/[0.1] text-gray-300 font-semibold hover:bg-white/[0.12] transition-all active:scale-95">Cancelar</button>
            <button onClick={onConfirm} disabled={closing} className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold shadow-lg shadow-red-500/30 hover:shadow-red-500/50 hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed active:scale-95">
              {closing ? (<span className="flex items-center justify-center gap-2"><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Fechando...</span>) : "Fechar Sala"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function HostCloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="group flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 hover:border-red-500/30 hover:text-red-300 transition-all duration-200 active:scale-95" title="Fechar sala">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
      <span className="text-xs font-semibold hidden sm:inline">Fechar</span>
    </button>
  );
}

export default function RoomPage() {
  const params = useParams();
  const router = useRouter();
  const code = (params.code as string).toUpperCase();
  const [room, setRoom] = useState<Room | null>(null);
  const [playersList, setPlayersList] = useState<Player[]>([]);
  const [allAnswers, setAllAnswers] = useState<Answer[]>([]);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [phase, setPhase] = useState<GamePhase>("lobby");
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answerResult, setAnswerResult] = useState<{ isCorrect: boolean; points: number; streakBonus: number; newStreak: number; totalScore: number; } | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [qrUrl, setQrUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const [closing, setClosing] = useState(false);
  const questionStartTimeRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => { const pid = localStorage.getItem("playerId"); if (pid) setPlayerId(pid); }, []);

  const fetchRoom = useCallback(async () => {
    try {
      const res = await fetch(`/api/rooms/${code}`);
      if (!res.ok) { if (res.status === 404) router.push("/?closed=1"); return; }
      const data = await res.json();
      setRoom(data.room); setPlayersList(data.players); setAllAnswers(data.answers || []);
      if (playerId) { const me = data.players.find((p: Player) => p.id === playerId); if (me) setIsHost(me.isHost); }
      if (data.room.status === "waiting" && phase === "lobby") { /* stay */ }
      else if (data.room.status === "playing") {
        if (phase === "lobby") { setCurrentQuestionIndex(data.room.currentQuestion); setPhase("countdown"); setCountdown(3); }
        else if (phase === "leaderboard" && data.room.currentQuestion !== currentQuestionIndex) { setCurrentQuestionIndex(data.room.currentQuestion); setPhase("countdown"); setCountdown(3); }
        else if (phase === "result" && data.room.currentQuestion !== currentQuestionIndex) { setCurrentQuestionIndex(data.room.currentQuestion); setPhase("countdown"); setCountdown(3); setSelectedOption(null); setAnswerResult(null); }
      } else if (data.room.status === "finished") { setPhase("finished"); }
    } catch { /* silent */ }
  }, [code, playerId, phase, currentQuestionIndex, router]);

  useEffect(() => { fetchRoom(); pollRef.current = setInterval(fetchRoom, 800); return () => { if (pollRef.current) clearInterval(pollRef.current); }; }, [fetchRoom]);
  useEffect(() => { if (phase === "lobby") { fetch(`/api/qrcode/${code}`).then(r => r.json()).then(d => { setQrCode(d.qrCode); setQrUrl(d.url); }).catch(() => {}); } }, [code, phase]);
  useEffect(() => { if (phase === "countdown") { if (countdown <= 0) { setPhase("question"); setSelectedOption(null); setAnswerResult(null); setTimeLeft(questions[currentQuestionIndex].timeLimit); questionStartTimeRef.current = Date.now(); return; } const t = setTimeout(() => setCountdown(c => c - 1), 1000); return () => clearTimeout(t); } }, [phase, countdown, currentQuestionIndex]);
  useEffect(() => { if (phase === "question") { timerRef.current = setInterval(() => { const q = questions[currentQuestionIndex]; const elapsed = (Date.now() - questionStartTimeRef.current) / 1000; const remaining = Math.max(0, q.timeLimit - elapsed); setTimeLeft(Math.ceil(remaining)); if (remaining <= 0) { if (timerRef.current) clearInterval(timerRef.current); if (selectedOption === null) { setPhase("result"); setAnswerResult({ isCorrect: false, points: 0, streakBonus: 0, newStreak: 0, totalScore: 0 }); } } }, 100); return () => { if (timerRef.current) clearInterval(timerRef.current); }; } }, [phase, currentQuestionIndex, selectedOption]);

  const submitAnswer = async (optionIndex: number) => {
    if (selectedOption !== null || !playerId) return;
    setSelectedOption(optionIndex);
    const timeMs = Date.now() - questionStartTimeRef.current;
    if (timerRef.current) clearInterval(timerRef.current);
    try {
      const res = await fetch(`/api/rooms/${code}/answer`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ playerId, questionIndex: currentQuestionIndex, selectedOption: optionIndex, timeMs }) });
      const data = await res.json();
      if (!res.ok) { setPhase("result"); return; }
      setAnswerResult(data); setPhase("result");
    } catch { setPhase("result"); }
  };

  const startGame = async () => { try { const res = await fetch(`/api/rooms/${code}/start`, { method: "POST" }); if (!res.ok) { const d = await res.json(); setError(d.error); } } catch { setError("Erro ao iniciar jogo"); } };

  const closeRoom = async () => {
    if (!playerId) return; setClosing(true);
    try {
      const res = await fetch(`/api/rooms/${code}/close`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ playerId }) });
      const data = await res.json(); if (!res.ok) throw new Error(data.error); router.push("/?closed=1");
    } catch (err: any) { setError(err.message || "Erro ao fechar sala"); setClosing(false); setShowCloseConfirm(false); }
  };

  const nextQuestion = async () => { try { setPhase("leaderboard"); const res = await fetch(`/api/rooms/${code}/next`, { method: "POST" }); const data = await res.json(); if (data.gameOver) setPhase("finished"); } catch { setError("Erro ao avançar"); } };

  const currentQuestion = questions[currentQuestionIndex];
  const sortedPlayers = [...playersList].sort((a, b) => b.score - a.score);
  const myPlayer = playersList.find(p => p.id === playerId);  if (phase === "lobby") {
    return (
      <main className="game-bg min-h-screen flex flex-col">
        {showCloseConfirm && <CloseRoomModal onClose={() => setShowCloseConfirm(false)} onConfirm={closeRoom} closing={closing} />}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-[#8338ec]/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#3a86ff]/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />
        </div>
        <div className="relative z-10 flex-1 flex flex-col items-center px-4 py-6 max-w-4xl mx-auto w-full">
          <div className="w-full flex items-center justify-between mb-6 animate-slide-up">
            <div className="flex-1"><h1 className="text-3xl font-black bg-gradient-to-r from-[#3a86ff] to-[#8338ec] bg-clip-text text-transparent">QuizBattle</h1><p className="text-gray-400 text-sm mt-1">Sala de Espera</p></div>
            {isHost && <HostCloseButton onClick={() => setShowCloseConfirm(true)} />}
          </div>
          <div className="grid md:grid-cols-2 gap-6 w-full flex-1">
            <div className="glass-card rounded-3xl p-6 flex flex-col items-center justify-center animate-slide-up">
              <h2 className="text-lg font-bold mb-2 text-gray-300">Escaneie para entrar</h2>
              {qrCode ? (<div className="bg-white/10 rounded-2xl p-4 animate-pulse-glow"><img src={qrCode} alt="QR Code" className="w-48 h-48" /></div>) : (<div className="w-48 h-48 bg-white/5 rounded-2xl animate-pulse" />)}
              <div className="mt-4 text-center"><p className="text-gray-400 text-sm mb-1">ou digite o código:</p><div className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#8338ec]/20 to-[#3a86ff]/20 border border-white/20"><span className="font-mono font-black text-3xl tracking-[0.3em] text-white">{code}</span></div></div>
              {qrUrl && <p className="mt-2 text-gray-500 text-xs break-all text-center max-w-[280px]">{qrUrl}</p>}
            </div>
            <div className="glass-card rounded-3xl p-6 flex flex-col animate-slide-up" style={{ animationDelay: "0.1s" }}>
              <div className="flex items-center justify-between mb-4"><h2 className="text-lg font-bold text-gray-300">Jogadores</h2><span className="px-3 py-1 rounded-full bg-[#00ff87]/20 text-[#00ff87] text-sm font-bold">{playersList.length} online</span></div>
              <div className="flex-1 overflow-y-auto scrollbar-hide space-y-2 max-h-80">
                {playersList.map((player, i) => (<div key={player.id} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}><span className="text-2xl">{player.avatar}</span><span className="font-bold text-white flex-1">{player.name}</span>{player.isHost && <span className="px-2 py-0.5 rounded-full bg-[#fb5607]/20 text-[#fb5607] text-xs font-bold">HOST</span>}</div>))}
                {playersList.length === 0 && <div className="text-center py-8 text-gray-500"><p className="text-4xl mb-2">👻</p><p>Aguardando jogadores...</p></div>}
              </div>
              {isHost && (<button onClick={startGame} disabled={playersList.length < 1} className="mt-4 w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#00ff87] to-[#3a86ff] text-white font-bold text-lg shadow-lg shadow-[#00ff87]/30 hover:shadow-[#00ff87]/50 hover:scale-[1.02] transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95">Iniciar Jogo ▶</button>)}
              {!isHost && <div className="mt-4 text-center py-3 px-6 rounded-xl bg-white/5 border border-white/10"><p className="text-gray-400 text-sm">⏳ Aguardando o host iniciar...</p></div>}
              {error && <p className="text-[#ff006e] text-sm mt-2 text-center">{error}</p>}
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (phase === "countdown") {
    return (
      <main className="game-bg min-h-screen flex items-center justify-center relative overflow-hidden">
        {showCloseConfirm && <CloseRoomModal onClose={() => setShowCloseConfirm(false)} onConfirm={closeRoom} closing={closing} />}
        <div className="absolute inset-0 overflow-hidden pointer-events-none"><div className="absolute inset-0 bg-gradient-to-br from-[#8338ec]/20 to-[#3a86ff]/20" /></div>
        {isHost && <div className="absolute top-4 right-4 z-50"><HostCloseButton onClick={() => setShowCloseConfirm(true)} /></div>}
        <div className="relative z-10 text-center">
          <p className="text-gray-400 text-lg mb-4">Questão {currentQuestionIndex + 1} de {questions.length}</p>
          <div className="text-9xl font-black animate-countdown text-white drop-shadow-2xl">{countdown || "GO!"}</div>
          <p className="mt-6 text-gray-400">{currentQuestion?.category === "cultura_digital" ? "🌐 Cultura Digital" : "💚 Saúde Digital"}</p>
        </div>
      </main>
    );
  }

  if (phase === "question" && currentQuestion) {
    const progressPercent = (timeLeft / currentQuestion.timeLimit) * 100;
    const isUrgent = timeLeft <= 10;
    return (
      <main className="game-bg min-h-screen flex flex-col relative overflow-hidden">
        {showCloseConfirm && <CloseRoomModal onClose={() => setShowCloseConfirm(false)} onConfirm={closeRoom} closing={closing} />}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/10 z-20"><div className="h-full transition-all duration-100 ease-linear rounded-r-full" style={{ width: `${progressPercent}%`, background: isUrgent ? "linear-gradient(90deg, #e21b3c, #fb5607)" : "linear-gradient(90deg, #3a86ff, #8338ec)" }} /></div>
        <div className="relative z-10 flex-1 flex flex-col px-4 pt-4 pb-4 max-w-3xl mx-auto w-full">
          <div className="flex items-center justify-between mb-3 shrink-0">
            <span className="text-sm text-gray-400 font-medium">{currentQuestion.category === "cultura_digital" ? "🌐" : "💚"} {currentQuestionIndex + 1}/{questions.length}</span>
            <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-bold text-lg ${isUrgent ? "bg-[#e21b3c]/20 text-[#e21b3c] animate-countdown" : "bg-white/10 text-white"}`}>⏱ {timeLeft}s</div>
            <div className="flex items-center gap-2">
              {myPlayer && <span className="px-3 py-1 rounded-full bg-[#8338ec]/20 text-[#8338ec] text-sm font-bold">⭐ {myPlayer.score}</span>}
              {isHost && <HostCloseButton onClick={() => setShowCloseConfirm(true)} />}
            </div>
          </div>
          <div className="glass-card rounded-3xl overflow-hidden mb-4 animate-slide-up shrink-0">
            {currentQuestion.image && (<div className="relative w-full h-40 md:h-52 overflow-hidden"><img src={currentQuestion.image} alt="" className="w-full h-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-[#1a1333] via-[#1a1333]/40 to-transparent" /><div className="absolute top-3 left-3"><span className={`px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm ${currentQuestion.category === "cultura_digital" ? "bg-[#3a86ff]/30 text-[#80b0ff] border border-[#3a86ff]/30" : "bg-[#00ff87]/20 text-[#00ff87] border border-[#00ff87]/30"}`}>{currentQuestion.category === "cultura_digital" ? "🌐 Cultura Digital" : "💚 Saúde Digital"}</span></div></div>)}
            <div className="p-5 md:p-6"><h2 className="text-lg md:text-xl font-bold text-center text-white leading-relaxed">{currentQuestion.question}</h2></div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 content-start">
            {currentQuestion.options.map((option, i) => {
              const style = OPTION_STYLES[i];
              const isSelected = selectedOption === i;
              const isDisabled = selectedOption !== null;
              return (
                <button key={i} onClick={() => submitAnswer(i)} disabled={isDisabled} className={`option-btn flex items-center gap-3 p-4 rounded-2xl font-bold text-left text-white text-sm md:text-base transition-all duration-150 ${style.bg} ${!isDisabled ? `${style.hover} ${style.shadow} hover:translate-y-[-2px] active:translate-y-[2px] active:shadow-none cursor-pointer` : ""} ${isSelected ? `ring-4 ${style.ring} translate-y-[-2px]` : ""} ${isDisabled && !isSelected ? "opacity-35 saturate-50" : ""} disabled:cursor-not-allowed`}>
                  <span className="shrink-0 w-10 h-10 rounded-xl bg-black/25 flex items-center justify-center text-xl font-black">{style.icon}</span>
                  <span className="flex-1 leading-snug">{option}</span>
                </button>
              );
            })}
          </div>
        </div>
      </main>
    );
  }  if (phase === "result" && currentQuestion) {
    const correctAnswer = currentQuestion.options[currentQuestion.correctIndex];
    const correctStyle = OPTION_STYLES[currentQuestion.correctIndex];
    return (
      <main className="game-bg min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
        {showCloseConfirm && <CloseRoomModal onClose={() => setShowCloseConfirm(false)} onConfirm={closeRoom} closing={closing} />}
        {isHost && <div className="absolute top-4 right-4 z-50"><HostCloseButton onClick={() => setShowCloseConfirm(true)} /></div>}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {answerResult?.isCorrect && (<><div className="absolute inset-0 bg-gradient-to-br from-[#00ff87]/10 to-transparent" />{Array.from({ length: 25 }).map((_, i) => (<div key={i} className="absolute w-3 h-3 rounded-full" style={{ left: `${Math.random() * 100}%`, top: `-5%`, backgroundColor: ["#e21b3c", "#1368ce", "#d89e00", "#26890c", "#8338ec"][i % 5], animation: `confetti-fall ${2 + Math.random() * 3}s linear ${Math.random() * 2}s infinite` }} />))}</>)}
        </div>
        <div className="relative z-10 w-full max-w-md text-center">
          {answerResult?.isCorrect ? (
            <div className="animate-bounce-in">
              <div className="text-7xl mb-4">🎉</div>
              <h2 className="text-3xl font-black text-[#00ff87] mb-3">Correto!</h2>
              <div className="glass-card rounded-2xl p-5 mb-4">
                <p className="text-5xl font-black text-white mb-1">+{answerResult.points}</p>
                <p className="text-gray-400 text-sm">pontos</p>
                {answerResult.streakBonus > 0 && <p className="text-[#fb5607] text-sm font-bold mt-2">🔥 Streak bonus: +{answerResult.streakBonus}</p>}
                {answerResult.newStreak >= 2 && <p className="text-[#ffbe0b] font-bold mt-1">⚡ {answerResult.newStreak}x Streak!</p>}
              </div>
            </div>
          ) : (
            <div className="animate-bounce-in">
              <div className="text-7xl mb-4">😅</div>
              <h2 className="text-3xl font-black text-[#e21b3c] mb-3">{selectedOption === null ? "Tempo esgotado!" : "Errou!"}</h2>
              <div className="glass-card rounded-2xl p-5 mb-4">
                <p className="text-sm text-gray-400 mb-3">Resposta correta:</p>
                <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl ${correctStyle.bg}`}><span className="font-black text-white text-lg">{correctStyle.icon}</span><span className="font-bold text-white">{correctAnswer}</span></div>
              </div>
            </div>
          )}
          {currentQuestion.funFact && (<div className="glass-card rounded-2xl p-4 mb-4 text-left animate-slide-up" style={{ animationDelay: "0.3s" }}><p className="text-[#ffbe0b] text-sm font-bold mb-1">💡 Você sabia?</p><p className="text-gray-300 text-sm leading-relaxed">{currentQuestion.funFact}</p></div>)}
          {isHost ? (<button onClick={nextQuestion} className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#8338ec] to-[#3a86ff] text-white font-bold text-lg shadow-lg shadow-[#8338ec]/30 hover:shadow-[#8338ec]/50 hover:scale-[1.02] transition-all duration-200 active:scale-95 animate-slide-up" style={{ animationDelay: "0.5s" }}>{currentQuestionIndex < questions.length - 1 ? "Próxima Questão →" : "Ver Resultado Final 🏆"}</button>) : (<div className="py-3 px-6 rounded-xl bg-white/5 border border-white/10 animate-slide-up" style={{ animationDelay: "0.5s" }}><p className="text-gray-400 text-sm">⏳ Aguardando o host...</p></div>)}
        </div>
      </main>
    );
  }

  if (phase === "leaderboard") {
    return (
      <main className="game-bg min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden">
        {showCloseConfirm && <CloseRoomModal onClose={() => setShowCloseConfirm(false)} onConfirm={closeRoom} closing={closing} />}
        {isHost && <div className="absolute top-4 right-4 z-50"><HostCloseButton onClick={() => setShowCloseConfirm(true)} /></div>}
        <div className="absolute inset-0 overflow-hidden pointer-events-none"><div className="absolute top-20 left-10 w-72 h-72 bg-[#8338ec]/10 rounded-full blur-3xl" /><div className="absolute bottom-20 right-10 w-96 h-96 bg-[#3a86ff]/10 rounded-full blur-3xl" /></div>
        <div className="relative z-10 w-full max-w-md text-center">
          <h2 className="text-2xl font-black mb-6 text-white animate-slide-up">🏅 Placar</h2>
          <div className="space-y-2">
            {sortedPlayers.map((player, i) => (
              <div key={player.id} className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all animate-slide-up ${i === 0 ? "bg-gradient-to-r from-[#ffbe0b]/20 to-[#fb5607]/20 border border-[#ffbe0b]/30" : i === 1 ? "bg-white/10 border border-white/20" : i === 2 ? "bg-white/5 border border-white/10" : "bg-white/5"} ${player.id === playerId ? "ring-2 ring-[#3a86ff]" : ""}`} style={{ animationDelay: `${i * 0.1}s` }}>
                <span className="text-xl font-black w-8 text-center">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}º`}</span>
                <span className="text-2xl">{player.avatar}</span><span className="font-bold text-white flex-1 text-left">{player.name}</span><span className="font-black text-lg text-[#3a86ff]">{player.score}</span>
              </div>
            ))}
          </div>
          <p className="text-gray-500 text-sm mt-6 animate-pulse">⏳ Próxima questão em breve...</p>
        </div>
      </main>
    );
  }

  if (phase === "finished") {
    const winner = sortedPlayers[0];
    return (
      <main className="game-bg min-h-screen flex flex-col items-center px-4 py-8 relative overflow-hidden">
        {showCloseConfirm && <CloseRoomModal onClose={() => setShowCloseConfirm(false)} onConfirm={closeRoom} closing={closing} />}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-br from-[#8338ec]/10 to-[#3a86ff]/10" />
          {Array.from({ length: 30 }).map((_, i) => (<div key={i} className="absolute w-2 h-2 rounded-full" style={{ left: `${Math.random() * 100}%`, top: `-5%`, backgroundColor: ["#e21b3c", "#1368ce", "#d89e00", "#26890c", "#8338ec"][i % 5], animation: `confetti-fall ${3 + Math.random() * 4}s linear ${Math.random() * 3}s infinite` }} />))}
        </div>
        <div className="relative z-10 w-full max-w-lg text-center flex-1 flex flex-col">
          <div className="animate-bounce-in"><div className="text-6xl mb-2">🏆</div><h1 className="text-4xl font-black bg-gradient-to-r from-[#ffbe0b] to-[#fb5607] bg-clip-text text-transparent">Fim do Jogo!</h1></div>
          {winner && (<div className="my-6 glass-card rounded-3xl p-6 animate-slide-up" style={{ animationDelay: "0.2s" }}><p className="text-gray-400 text-sm mb-2">Vencedor(a)</p><div className="text-5xl mb-2">{winner.avatar}</div><h2 className="text-3xl font-black text-white">{winner.name}</h2><p className="text-[#ffbe0b] text-2xl font-black mt-1">{winner.score} pontos</p></div>)}
          <div className="flex-1 space-y-2 animate-slide-up" style={{ animationDelay: "0.4s" }}>
            <h3 className="text-lg font-bold text-gray-400 mb-3">Ranking Final</h3>
            {sortedPlayers.map((player, i) => {
              const playerAnswers = allAnswers.filter(a => a.playerId === player.id);
              const correctCount = playerAnswers.filter(a => a.isCorrect).length;
              return (
                <div key={player.id} className={`flex items-center gap-3 px-4 py-3 rounded-2xl ${i === 0 ? "bg-gradient-to-r from-[#ffbe0b]/20 to-[#fb5607]/20 border border-[#ffbe0b]/30" : i === 1 ? "bg-white/10 border border-white/20" : i === 2 ? "bg-white/5 border border-white/10" : "bg-white/5"} ${player.id === playerId ? "ring-2 ring-[#3a86ff]" : ""}`}>
                  <span className="text-xl font-black w-8 text-center">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}º`}</span>
                  <span className="text-2xl">{player.avatar}</span>
                  <div className="flex-1 text-left"><span className="font-bold text-white block">{player.name}</span><span className="text-xs text-gray-400">{correctCount}/{questions.length} corretas</span></div>
                  <span className="font-black text-lg text-[#3a86ff]">{player.score}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-6 space-y-3 animate-slide-up" style={{ animationDelay: "0.6s" }}>
            <button onClick={() => router.push("/")} className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#8338ec] to-[#3a86ff] text-white font-bold text-lg shadow-lg shadow-[#8338ec]/30 hover:shadow-[#8338ec]/50 hover:scale-[1.02] transition-all duration-200 active:scale-95">Jogar Novamente 🎮</button>
            {isHost && (<button onClick={() => setShowCloseConfirm(true)} className="w-full py-3 px-6 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 font-semibold hover:bg-red-500/20 hover:text-red-300 transition-all duration-200 active:scale-95">🗑️ Fechar Sala</button>)}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="game-bg min-h-screen flex items-center justify-center">
      <div className="text-center"><div className="text-5xl mb-4 animate-float">🎮</div><p className="text-gray-400">Carregando...</p></div>
    </main>
  );
}