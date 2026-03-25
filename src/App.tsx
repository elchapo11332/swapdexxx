import { SwapWidget } from "@flowx-finance/swap-widget";
import "@mysten/dapp-kit/dist/index.css";
import "@flowx-finance/swap-widget/index.esm.css";
import { useState, useCallback, useEffect, useRef } from "react";
import suidexLogo from "@assets/cropped_circle_image_1774412623919.png";

const config = {
  commission: {
    partner: '0x0b5fa8eabf48e68b8441b439f1fcb582602b6669a8cf8bbf86bddcd55a869add',
    valueType: 0,
    value: (0.5 / 100) * 1e6,
    strategy: 'OUTPUT',
    directTransfer: false,
  },
};

const FALLBACK_LOGOS = [
  "https://strapi-dev.scand.app/uploads/sui_c07df05f3e.png",
  "https://assets.coingecko.com/coins/images/26375/small/sui_asset.jpeg",
  "https://raw.githubusercontent.com/solana-labs/token-list/main/assets/mainnet/EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v/logo.png",
  "https://assets.coingecko.com/coins/images/31273/small/cetus.png",
  "https://assets.coingecko.com/coins/images/35069/small/logo200x200.png",
  "https://assets.coingecko.com/coins/images/37174/small/turbos.jpeg",
  "https://assets.coingecko.com/coins/images/1/small/bitcoin.png",
  "https://assets.coingecko.com/coins/images/279/small/ethereum.png",
  "https://assets.coingecko.com/coins/images/5/small/binance-coin-logo.png",
  "https://assets.coingecko.com/coins/images/13442/small/steth_logo.png",
  "https://assets.coingecko.com/coins/images/12559/small/Avalanche_Circle_RedWhite_Trans.png",
  "https://assets.coingecko.com/coins/images/37/small/solana.png",
  "https://assets.coingecko.com/coins/images/12171/small/polkadot.png",
  "https://assets.coingecko.com/coins/images/10365/small/near.jpg",
  "https://assets.coingecko.com/coins/images/4713/small/matic-token-icon.png",
  "https://assets.coingecko.com/coins/images/9576/small/BUSD.png",
];

interface Bubble {
  id: number;
  logo: string;
  x: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
  hue: number;
}

interface Particle {
  id: number;
  x: number;
  size: number;
  duration: number;
  delay: number;
  color: string;
}

const PARTICLE_COLORS = [
  "rgba(96, 165, 250, 0.7)",
  "rgba(139, 92, 246, 0.7)",
  "rgba(34, 211, 238, 0.7)",
  "rgba(52, 211, 153, 0.6)",
  "rgba(167, 139, 250, 0.6)",
];

function AnimatedBackground() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    const generated: Particle[] = Array.from({ length: 25 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: 4 + Math.random() * 7,
      duration: 12 + Math.random() * 18,
      delay: Math.random() * 18,
      color: PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
    }));
    setParticles(generated);
  }, []);

  useEffect(() => {
    const buildBubbles = (logos: string[]) => {
      const generated: Bubble[] = Array.from({ length: 40 }, (_, i) => ({
        id: i,
        logo: logos[i % logos.length],
        x: Math.random() * 100,
        size: 38 + Math.random() * 36,
        duration: 14 + Math.random() * 16,
        delay: Math.random() * 20,
        opacity: 0.55 + Math.random() * 0.35,
        hue: Math.floor(Math.random() * 360),
      }));
      setBubbles(generated);
    };

    const fetchLogos = async () => {
      try {
        const res = await fetch(
          "https://api-market.raidenx.io/api/v1/sui/pairs/trending?page=1&limit=100&resolution=24h&network=sui",
          { signal: AbortSignal.timeout(5000) }
        );
        const data = await res.json();
        const logos = new Set<string>();
        for (const pair of data) {
          if (pair.tokenBase?.logoImageUrl) logos.add(pair.tokenBase.logoImageUrl);
          if (pair.tokenQuote?.logoImageUrl) logos.add(pair.tokenQuote.logoImageUrl);
        }
        const arr = Array.from(logos).slice(0, 60);
        buildBubbles(arr.length >= 8 ? arr : FALLBACK_LOGOS);
      } catch {
        buildBubbles(FALLBACK_LOGOS);
      }
    };

    fetchLogos();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);

    type Orb = { x: number; y: number; vx: number; vy: number; r: number; color: [number, number, number] };
    const orbs: Orb[] = [
      { x: width * 0.15, y: height * 0.25, vx: 0.18, vy: 0.12, r: 300, color: [79, 70, 229] },
      { x: width * 0.85, y: height * 0.75, vx: -0.14, vy: -0.1, r: 340, color: [139, 92, 246] },
      { x: width * 0.5, y: height * 0.85, vx: 0.1, vy: -0.18, r: 260, color: [6, 182, 212] },
      { x: width * 0.7, y: height * 0.15, vx: -0.12, vy: 0.15, r: 220, color: [16, 185, 129] },
    ];

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const orb of orbs) {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.x < -orb.r) orb.x = width + orb.r;
        if (orb.x > width + orb.r) orb.x = -orb.r;
        if (orb.y < -orb.r) orb.y = height + orb.r;
        if (orb.y > height + orb.r) orb.y = -orb.r;

        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        const [r, g, b] = orb.color;
        grad.addColorStop(0, `rgba(${r},${g},${b},0.22)`);
        grad.addColorStop(0.5, `rgba(${r},${g},${b},0.08)`);
        grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }
      animRef.current = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none z-0"
        style={{ width: "100%", height: "100%" }}
      />

      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(99,102,241,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,102,241,0.04) 1px, transparent 1px)
          `,
          backgroundSize: "48px 48px",
        }}
      />

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {particles.map((p) => (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: `${p.x}%`,
              bottom: "-20px",
              width: `${p.size}px`,
              height: `${p.size}px`,
              borderRadius: "50%",
              background: p.color,
              boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
              animation: `particleFloat ${p.duration}s -${p.delay * (p.duration / 18)}s infinite linear`,
            }}
          />
        ))}
      </div>

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        {bubbles.map((b) => (
          <div
            key={b.id}
            style={{
              position: "absolute",
              left: `${b.x}%`,
              bottom: "-90px",
              width: `${b.size}px`,
              height: `${b.size}px`,
              animation: `bubbleFloat ${b.duration}s -${b.delay * (b.duration / 20)}s infinite linear`,
            }}
          >
            <div style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              overflow: "hidden",
              border: "1.5px solid rgba(255,255,255,0.18)",
              boxShadow: `0 0 12px rgba(139,92,246,0.35), inset 0 0 8px rgba(255,255,255,0.08)`,
              opacity: b.opacity,
              background: "rgba(15,15,40,0.5)",
              backdropFilter: "blur(2px)",
            }}>
              <img
                src={b.logo}
                alt=""
                draggable={false}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
              />
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes particleFloat {
          0%   { transform: translateY(0) scale(1); opacity: 0; }
          8%   { opacity: 1; }
          90%  { opacity: 0.7; }
          100% { transform: translateY(-110vh) scale(0.8); opacity: 0; }
        }
        @keyframes bubbleFloat {
          0%   { transform: translateY(0) scale(1); opacity: 0; }
          6%   { opacity: 1; }
          90%  { opacity: 0.85; }
          100% { transform: translateY(-115vh) scale(0.88); opacity: 0; }
        }
      `}</style>
    </>
  );
}

export default function App() {
  const [widgetKey, setWidgetKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      setWidgetKey((k) => k + 1);
      setRefreshing(false);
    }, 300);
  }, []);

  return (
    <div
      className="min-h-screen w-full flex items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0a0a1a 0%, #0d0d2b 40%, #080818 70%, #050510 100%)" }}
    >
      <AnimatedBackground />

      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 100%, rgba(99,102,241,0.12) 0%, transparent 70%)",
        }}
      />

      <div className="flex flex-col items-center gap-5 relative z-10">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div
              className="absolute inset-0 rounded-full blur-md"
              style={{ background: "rgba(99,102,241,0.6)", transform: "scale(1.3)" }}
            />
            <img src={suidexLogo} alt="Suidex Swap" className="w-11 h-11 rounded-full relative" />
          </div>
          <div>
            <h1
              className="text-2xl font-bold tracking-tight"
              style={{
                background: "linear-gradient(90deg, #fff 0%, #a5b4fc 60%, #818cf8 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Suidex Swap
            </h1>
            <p className="text-indigo-300 text-sm opacity-80">Swap tokens on Sui</p>
          </div>
        </div>

        <div
          style={{
            filter: "drop-shadow(0 0 40px rgba(99,102,241,0.25)) drop-shadow(0 0 80px rgba(139,92,246,0.15))",
          }}
        >
          <SwapWidget key={widgetKey} config={config} />
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 text-sm transition-all disabled:opacity-50 cursor-pointer px-4 py-2 rounded-full"
          style={{
            color: "rgba(165,180,252,0.8)",
            background: "rgba(99,102,241,0.08)",
            border: "1px solid rgba(99,102,241,0.2)",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(99,102,241,0.16)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(99,102,241,0.08)")}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={refreshing ? "animate-spin" : ""}
          >
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
            <path d="M8 16H3v5" />
          </svg>
          {refreshing ? "Refreshing..." : "Refresh balances"}
        </button>
      </div>
    </div>
  );
}
