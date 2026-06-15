"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

function ParticleBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const particles: {
      x: number; y: number; vx: number; vy: number; r: number;
      color: string; pulse: number; pulseSpeed: number;
    }[] = [];
    const colors = [
      "rgba(131, 56, 236, 0.5)",
      "rgba(58, 134, 255, 0.5)",
      "rgba(255, 0, 110, 0.3)",
      "rgba(0, 255, 135, 0.3)",
      "rgba(255, 190, 11, 0.3)",
    ];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: Math.random() * 2.5 + 0.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.01 + Math.random() * 0.02,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150) {
            ctx.strokeStyle = `rgba(131, 56, 236, ${0.08 * (1 - dist / 150)})`;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      for (const p of particles) {
        p.pulse += p.pulseSpeed;
        const scale = 1 + 0.3 * Math.sin(p.pulse);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * scale, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * scale * 3, 0, Math.PI * 2);
        ctx.fillStyle = p.color.replace("0.", "0.05");
        ctx.fill();
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
      }
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: 0.6 }}
    />
  );
}

function AnimatedCounter({ target, suffix = "", duration = 2000 }: {
  target: number; suffix?: string; duration?: number;
}) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStarted(true); },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    let start = 0;
    const step = (ts: number) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [started, target, duration]);

  return <div ref={ref}>{count}{suffix}</div>;
}

function FeatureCard({ icon, title, desc, color, delay }: {
  icon: string; title: string; desc: string; color: string; delay: number;
}) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouse = (e: React.MouseEvent) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => setMousePos({ x: 0, y: 0 });

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouse}
      onMouseLeave={handleMouseLeave}
      className="group relative rounded-2xl p-[1px] overflow-hidden cursor-default"
      style={{
        transform: `perspective(1000px) rotateY(${mousePos.x * 10}deg) rotateX(${-mousePos.y * 10}deg)`,
        transition: "transform 0.15s ease-out",
        animationDelay: `${delay}s`,
      }}
    >
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle at ${(mousePos.x + 0.5) * 100}% ${(mousePos.y + 0.5) * 100}%, ${color}, transparent 60%)`,
        }}
      />
      <div className="relative rounded-2xl bg-[#1a1333]/80 backdrop-blur-xl p-6 h-full border border-white/[0.08] group-hover:border-white/[0.15] transition-all duration-300">
        <div
          className="absolute top-0 left-0 w-20 h-20 opacity-0 group-hover:opacity-30 transition-opacity duration-500 blur-2xl"
          style={{ background: color }}
        />
        <div className="text-4xl mb-3 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
          {icon}
        </div>
        <h3 className="font-bold text-lg text-white mb-1">{title}</h3>
        <p className="text-sm text-gray-400 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function Orb({ className, color, delay }: { className: string; color: string; delay: number }) {
  return (
    <div
      className={`absolute rounded-full blur-3xl pointer-events-none ${className}`}
      style={{
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        animation: `float 6s ease-in-out ${delay}s infinite`,
      }}
    />
  );
}export default function HomePage() {
  const router = useRouter();
  const [view, setView] = useState<"home" | "create" | "join">("home");
  const [name, setName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [inputFocused, setInputFocused] = useState<string | null>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const createRoom = async () => {
    if (!name.trim()) { setError("Digite seu nome!"); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostName: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      localStorage.setItem("playerId", data.player.id);
      localStorage.setItem("playerName", data.player.name);
      router.push(`/room/${data.room.code}`);
    } catch (err: any) {
      setError(err.message || "Erro ao criar sala");
    } finally { setLoading(false); }
  };

  const joinRoom = async () => {
    if (!name.trim()) { setError("Digite seu nome!"); return; }
    if (!roomCode.trim()) { setError("Digite o código da sala!"); return; }
    setLoading(true); setError("");
    try {
      const res = await fetch(`/api/rooms/${roomCode.toUpperCase()}/join`, {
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
    } finally { setLoading(false); }
  };

  return (
    <main className="bg-[#06010f] min-h-screen text-white overflow-x-hidden">
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 py-16 overflow-hidden">
        <ParticleBackground />
        <Orb className="w-[500px] h-[500px] -top-40 -left-40" color="rgba(131, 56, 236, 0.15)" delay={0} />
        <Orb className="w-[600px] h-[600px] -bottom-60 -right-60" color="rgba(58, 134, 255, 0.12)" delay={1} />
        <Orb className="w-[300px] h-[300px] top-1/3 right-1/4" color="rgba(255, 0, 110, 0.08)" delay={2} />
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            transform: `translateY(${scrollY * 0.1}px)`,
          }}
        />
        <div className="relative z-10 w-full max-w-2xl text-center" ref={heroRef}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.06] border border-white/[0.08] backdrop-blur-sm mb-8 animate-slide-up">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-neon-green" />
            </span>
            <span className="text-sm text-gray-300 font-medium">Multiplayer Ao Vivo</span>
          </div>
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-[#8338ec] to-[#3a86ff] mb-8 shadow-2xl shadow-purple-500/30 animate-bounce-in relative">
            <span className="text-5xl">🧠</span>
            <div className="absolute w-3 h-3 rounded-full bg-neon-green" style={{ animation: "orbit 3s linear infinite", boxShadow: "0 0 12px rgba(0, 255, 135, 0.6)" }} />
          </div>
          <h1 className="animate-slide-up" style={{ animationDelay: "0.1s" }}>
            <span className="block text-2xl md:text-3xl font-extrabold text-gray-300 mb-2 tracking-tight">Bem-vindo ao</span>
            <span className="block text-6xl md:text-8xl font-black tracking-tight leading-none">
              <span className="bg-gradient-to-r from-[#748ffc] via-[#8338ec] to-[#ff006e] bg-clip-text text-transparent animate-gradient">QuizBattle</span>
            </span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-gray-400 max-w-lg mx-auto leading-relaxed animate-slide-up font-light" style={{ animationDelay: "0.2s" }}>
            Desafie seus amigos em quizzes sobre{" "}
            <span className="text-[#748ffc] font-semibold">Cultura Digital</span> e{" "}
            <span className="text-neon-green font-semibold">Saúde Digital</span>.
            {" "}Multiplayer ao vivo, ranking em tempo real, diversão garantida!
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <button onClick={() => { setView("create"); setError(""); }} className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-bold rounded-2xl bg-gradient-to-r from-[#8338ec] to-[#3a86ff] text-white shadow-xl shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.03] active:scale-[0.98] transition-all duration-200 overflow-hidden">
              <span className="absolute inset-0 bg-gradient-to-r from-[#3a86ff] to-[#8338ec] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="relative flex items-center gap-3">
                <span className="text-2xl">🎮</span>Criar Sala
                <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
              </span>
            </button>
            <button onClick={() => { setView("join"); setError(""); }} className="group relative inline-flex items-center justify-center gap-3 px-8 py-4 text-lg font-bold rounded-2xl bg-white/[0.06] border border-white/[0.12] backdrop-blur-sm text-white hover:bg-white/[0.12] hover:border-white/[0.2] hover:scale-[1.03] active:scale-[0.98] transition-all duration-200">
              <span className="flex items-center gap-3"><span className="text-2xl">🚀</span>Entrar na Sala</span>
            </button>
          </div>
          <div className="mt-16 animate-bounce text-gray-600">
            <svg className="w-6 h-6 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg>
          </div>
        </div>
      </section>

      {view !== "home" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md animate-fade-in" onClick={() => { setView("home"); setError(""); setName(""); setRoomCode(""); }} />
          <div className="relative w-full max-w-md animate-bounce-in">
            <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-r from-[#8338ec] via-[#3a86ff] to-[#ff006e] opacity-60 blur-sm" />
            <div className="relative rounded-3xl bg-[#0f0a1e]/95 backdrop-blur-xl p-8 border border-white/[0.08]">
              <button onClick={() => { setView("home"); setError(""); setName(""); setRoomCode(""); }} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/[0.12] transition-all">✕</button>
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-[#8338ec] to-[#3a86ff] mb-4 text-3xl shadow-lg shadow-purple-500/30">{view === "create" ? "🎮" : "🚀"}</div>
                <h2 className="text-2xl font-bold">{view === "create" ? "Criar Nova Sala" : "Entrar na Sala"}</h2>
                <p className="text-gray-500 text-sm mt-1">{view === "create" ? "Crie uma sala e convide seus amigos" : "Digite o código da sala para jogar"}</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1.5 block">Seu nome</label>
                  <div className={`relative rounded-xl transition-all duration-300 ${inputFocused === "name" ? "ring-2 ring-[#8338ec]/50" : ""}`}>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} onFocus={() => setInputFocused("name")} onBlur={() => setInputFocused(null)} placeholder="Como quer ser chamado?" maxLength={20} autoFocus className="w-full px-4 py-3.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-white placeholder-gray-600 focus:outline-none transition-all" onKeyDown={(e) => e.key === "Enter" && (view === "create" ? createRoom() : joinRoom())} />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-600">{name.length}/20</span>
                  </div>
                </div>
                {view === "join" && (
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-1.5 block">Código da sala</label>
                    <div className={`relative rounded-xl transition-all duration-300 ${inputFocused === "code" ? "ring-2 ring-[#3a86ff]/50" : ""}`}>
                      <input type="text" value={roomCode} onChange={(e) => setRoomCode(e.target.value.toUpperCase())} onFocus={() => setInputFocused("code")} onBlur={() => setInputFocused(null)} placeholder="ABC123" maxLength={6} className="w-full px-4 py-3.5 rounded-xl bg-white/[0.06] border border-white/[0.08] text-white placeholder-gray-600 text-center tracking-[0.35em] text-2xl font-mono font-bold focus:outline-none transition-all" onKeyDown={(e) => e.key === "Enter" && joinRoom()} />
                    </div>
                  </div>
                )}
                {error && (<div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 animate-shake"><span className="text-red-400">⚠</span><span className="text-red-400 text-sm">{error}</span></div>)}
                <button onClick={view === "create" ? createRoom : joinRoom} disabled={loading} className="group relative w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#8338ec] to-[#3a86ff] text-white font-bold text-lg shadow-xl shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] overflow-hidden">
                  <span className="absolute inset-0 bg-gradient-to-r from-[#3a86ff] to-[#8338ec] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <span className="relative flex items-center justify-center gap-2">
                    {loading ? (<><svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Processando...</>) : (<>{view === "create" ? "Criar Sala 🎮" : "Entrar 🚀"}</>)}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}      <section className="relative py-24 px-4">
      <Orb className="w-[400px] h-[400px] top-0 left-1/4" color="rgba(131, 56, 236, 0.08)" delay={0.5} />
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8338ec]/10 border border-[#8338ec]/20 text-[#8338ec] text-sm font-semibold mb-4">⚡ Recursos</span>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4"><span className="text-white">Por que </span><span className="bg-gradient-to-r from-[#748ffc] to-[#8338ec] bg-clip-text text-transparent">QuizBattle?</span></h2>
          <p className="text-gray-500 text-lg max-w-md mx-auto">Uma experiência de quiz multiplayer que educa enquanto diverte</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <FeatureCard icon="🌐" title="20 Questões Imersivas" desc="Perguntas elaboradas sobre Cultura Digital e Saúde Digital, com curiosidades educativas após cada resposta." color="rgba(116, 143, 252, 0.4)" delay={0} />
          <FeatureCard icon="📱" title="Entre com QR Code" desc="Escaneie o QR Code com a câmera do celular e entre na sala em segundos. Sem precisar baixar nada." color="rgba(0, 255, 135, 0.4)" delay={0.05} />
          <FeatureCard icon="⚡" title="Tempo Real" desc="Placar ao vivo, contagem regressiva e ranking dinâmico. Sinta a adrenalina contra seus amigos!" color="rgba(255, 190, 11, 0.4)" delay={0.1} />
          <FeatureCard icon="🔥" title="Sistema de Streak" desc="Acerte consecutivamente para multiplicar seus pontos. Streak de 3+ dá bônus de até 300 pontos extras!" color="rgba(251, 86, 7, 0.4)" delay={0.15} />
          <FeatureCard icon="💡" title="Aprenda Jogando" desc="Cada questão traz um 'Fun Fact' educativo. Aprenda sobre segurança online, bem-estar digital e mais." color="rgba(131, 56, 236, 0.4)" delay={0.2} />
          <FeatureCard icon="🏆" title="Ranking Profissional" desc="Podium com medalhas 🥇🥈🥉, estatísticas de acerto e desempenho detalhado de cada jogador." color="rgba(255, 0, 110, 0.4)" delay={0.25} />
        </div>
      </div>
    </section>

    <section className="relative py-24 px-4">
      <Orb className="w-[500px] h-[500px] bottom-0 right-1/4" color="rgba(58, 134, 255, 0.06)" delay={1} />
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3a86ff]/10 border border-[#3a86ff]/20 text-[#3a86ff] text-sm font-semibold mb-4">🎯 Como Funciona</span>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-white">Simples assim</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: "01", icon: "🎮", title: "Crie a sala", desc: "O host cria a sala e recebe um código único e QR Code" },
            { step: "02", icon: "📱", title: "Jogadores entram", desc: "Todos escaneiam o QR ou digitam o código no celular" },
            { step: "03", icon: "❓", title: "Respondem 20 questões", desc: "Perguntas cronometradas sobre cultura e saúde digital" },
            { step: "04", icon: "🏆", title: "Vence quem fizer mais!", desc: "Ranking final com medalhas e estatísticas detalhadas" },
          ].map((item, i) => (
            <div key={i} className="relative group text-center">
              {i < 3 && (<div className="hidden md:block absolute top-10 left-[60%] w-[80%] h-[2px] bg-gradient-to-r from-white/10 to-transparent" />)}
              <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white/[0.04] border border-white/[0.08] mb-4 group-hover:bg-white/[0.08] group-hover:border-white/[0.15] group-hover:scale-110 transition-all duration-300">
                <span className="text-3xl">{item.icon}</span>
                <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-gradient-to-r from-[#8338ec] to-[#3a86ff] flex items-center justify-center text-xs font-black text-white shadow-lg shadow-purple-500/30">{item.step}</span>
              </div>
              <h3 className="font-bold text-white mb-1">{item.title}</h3>
              <p className="text-sm text-gray-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="relative py-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="relative rounded-3xl overflow-hidden">
          <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-r from-[#8338ec] via-[#3a86ff] to-[#ff006e] opacity-50" />
          <div className="relative rounded-3xl bg-[#0a0518]/95 backdrop-blur-xl p-10 md:p-14">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { value: 20, suffix: "", label: "Questões" },
                { value: 5, suffix: "", label: "Temas Abordados" },
                { value: 1000, suffix: "+", label: "Pontos por Questão" },
                { value: 99, suffix: "%", label: "Diversão Garantida" },
              ].map((stat, i) => (
                <div key={i} className="group">
                  <div className="text-4xl md:text-5xl font-black bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent"><AnimatedCounter target={stat.value} suffix={stat.suffix} /></div>
                  <p className="text-gray-500 text-sm mt-1 font-medium group-hover:text-gray-400 transition-colors">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="relative py-24 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neon-green/10 border border-neon-green/20 text-neon-green text-sm font-semibold mb-4">📚 Conteúdo</span>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight mb-4 text-white">O que você vai <span className="bg-gradient-to-r from-[#748ffc] to-[#00ff87] bg-clip-text text-transparent">aprender</span></h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="group relative rounded-2xl p-[1px] overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#8338ec]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative rounded-2xl bg-[#1a1333]/60 backdrop-blur-sm border border-white/[0.06] p-8 group-hover:border-[#8338ec]/30 transition-all duration-300">
              <div className="flex items-center gap-3 mb-6"><div className="w-12 h-12 rounded-xl bg-[#8338ec]/20 flex items-center justify-center text-2xl">🌐</div><h3 className="text-2xl font-bold text-white">Cultura Digital</h3></div>
              <div className="space-y-3">
                {[{ icon: "🔒", text: "Senhas seguras e proteção de dados" },{ icon: "🎣", text: "Identificação de phishing e golpes" },{ icon: "📱", text: "Pegada digital e privacidade" },{ icon: "📰", text: "Fake news e pensamento crítico" },{ icon: "⚖️", text: "LGPD e direitos digitais" }].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-gray-400 group-hover:text-gray-300 transition-colors"><span className="text-lg">{item.icon}</span><span className="text-sm font-medium">{item.text}</span></div>
                ))}
              </div>
            </div>
          </div>
          <div className="group relative rounded-2xl p-[1px] overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-[#00ff87]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative rounded-2xl bg-[#1a1333]/60 backdrop-blur-sm border border-white/[0.06] p-8 group-hover:border-[#00ff87]/30 transition-all duration-300">
              <div className="flex items-center gap-3 mb-6"><div className="w-12 h-12 rounded-xl bg-[#00ff87]/20 flex items-center justify-center text-2xl">💚</div><h3 className="text-2xl font-bold text-white">Saúde Digital</h3></div>
              <div className="space-y-3">
                {[{ icon: "📵", text: "Nomofobia e dependência digital" },{ icon: "👁️", text: "Luz azul e impacto no sono" },{ icon: "🧠", text: "FOMO e saúde mental online" },{ icon: "🧘", text: "Detox digital e bem-estar" },{ icon: "💊", text: "Telemedicina e apps de saúde" }].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 text-gray-400 group-hover:text-gray-300 transition-colors"><span className="text-lg">{item.icon}</span><span className="text-sm font-medium">{item.text}</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="relative py-24 px-4">
      <div className="max-w-2xl mx-auto text-center">
        <div className="relative rounded-3xl overflow-hidden">
          <div className="absolute -inset-[1px] rounded-3xl bg-gradient-to-r from-[#8338ec] via-[#3a86ff] to-[#ff006e] opacity-40 blur-md" />
          <div className="relative rounded-3xl bg-[#0f0a1e]/95 backdrop-blur-xl p-10 md:p-14 border border-white/[0.06]">
            <div className="text-5xl mb-6">🚀</div>
            <h2 className="text-3xl md:text-4xl font-black text-white mb-4">Pronto para o desafio?</h2>
            <p className="text-gray-400 mb-8 max-w-md mx-auto">Crie uma sala agora e teste seus conhecimentos de Cultura Digital e Saúde Digital!</p>
            <button onClick={() => { setView("create"); setError(""); setName(""); }} className="group relative inline-flex items-center gap-3 px-10 py-4 text-xl font-bold rounded-2xl bg-gradient-to-r from-[#8338ec] to-[#3a86ff] text-white shadow-2xl shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-[1.03] active:scale-[0.98] transition-all duration-200">
              <span className="text-2xl">🎮</span>Começar Agora
            </button>
          </div>
        </div>
      </div>
    </section>

    <footer className="relative py-8 px-4 border-t border-white/[0.04]">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2"><span className="text-xl">🧠</span><span className="font-bold bg-gradient-to-r from-[#748ffc] to-[#8338ec] bg-clip-text text-transparent">QuizBattle</span></div>
        <p className="text-sm text-gray-600">Cultura Digital & Saúde Digital — Aprenda jogando com amigos</p>
        <div className="flex gap-3">
          <span className="text-xs px-2 py-1 rounded-md bg-white/[0.04] text-gray-600 border border-white/[0.04]">Next.js</span>
          <span className="text-xs px-2 py-1 rounded-md bg-white/[0.04] text-gray-600 border border-white/[0.04]">PostgreSQL</span>
          <span className="text-xs px-2 py-1 rounded-md bg-white/[0.04] text-gray-600 border border-white/[0.04]">Multiplayer</span>
        </div>
      </div>
    </footer>
  </main>
);
}