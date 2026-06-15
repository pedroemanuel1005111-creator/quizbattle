"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";

export default function JoinPage() {
  const router = useRouter();
  const params = useParams();
  const code = (params.code as string).toUpperCase();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const joinRoom = async () => {
    if (!name.trim()) {
      setError("Digite seu nome!");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/rooms/${code}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerName: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      localStorage.setItem("playerId", data.player.id);
      localStorage.setItem("playerName", data.player.name);
      router.push(`/room/${data.room.code}`);
    } catch (err: any) {
      setError(err.message || "Erro ao entrar na sala");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="game-bg flex flex-col items-center justify-center min-h-screen px-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-[#8338ec]/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-[#3a86ff]/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#3a86ff] to-[#00ff87] mb-3 text-3xl">
            🚀
          </div>
          <h1 className="text-3xl font-black">
            <span className="bg-gradient-to-r from-[#3a86ff] to-[#00ff87] bg-clip-text text-transparent">
              Entrar no Quiz
            </span>
          </h1>
          <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20">
            <span className="text-gray-400 text-sm">Sala:</span>
            <span className="font-mono font-bold text-lg tracking-widest text-[#3a86ff]">{code}</span>
          </div>
        </div>

        <div className="glass-card rounded-3xl p-6 space-y-4 animate-slide-up">
          <div>
            <label className="text-sm text-gray-400 mb-1 block">Seu nome de jogador</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Como você quer ser chamado?"
              maxLength={20}
              autoFocus
              className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-gray-500
                         focus:outline-none focus:ring-2 focus:ring-[#3a86ff] focus:border-transparent transition-all"
              onKeyDown={(e) => e.key === "Enter" && joinRoom()}
            />
          </div>

          {error && <p className="text-[#ff006e] text-sm animate-shake">{error}</p>}

          <button
            onClick={joinRoom}
            disabled={loading}
            className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-[#3a86ff] to-[#00ff87] text-white font-bold text-lg
                       shadow-lg shadow-[#3a86ff]/30 hover:shadow-[#3a86ff]/50 hover:scale-[1.02] transition-all duration-200
                       disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Entrando...
              </span>
            ) : (
              "Entrar no Jogo 🎮"
            )}
          </button>
        </div>
      </div>
    </main>
  );
}