"use client";

import { useMemo, useRef, useState } from "react";
import { VIDEOS, type Video } from "./videos";

const SEGMENTS = VIDEOS.length; // 12
const SEG_ANGLE = 360 / SEGMENTS; // 30deg
const R = 200; // wheel radius in SVG units

// Alternating Price-is-Right style palette.
const COLORS = [
  "#e63946", "#f4a261", "#2a9d8f", "#457b9d",
  "#e76f51", "#8338ec", "#06d6a0", "#ff006e",
  "#ffbe0b", "#3a86ff", "#fb5607", "#118ab2",
];

// Point on circle for an angle measured clockwise from the top (12 o'clock).
// Round to 3 decimals so SSR and client markup match exactly (avoids hydration drift).
function pointAt(angleDeg: number, radius: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: Number((radius * Math.sin(rad)).toFixed(3)),
    y: Number((-radius * Math.cos(rad)).toFixed(3)),
  };
}

function segmentPath(index: number) {
  const a1 = index * SEG_ANGLE;
  const a2 = (index + 1) * SEG_ANGLE;
  const p1 = pointAt(a1, R);
  const p2 = pointAt(a2, R);
  return `M 0 0 L ${p1.x.toFixed(3)} ${p1.y.toFixed(3)} A ${R} ${R} 0 0 1 ${p2.x.toFixed(
    3
  )} ${p2.y.toFixed(3)} Z`;
}

export default function Home() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [selected, setSelected] = useState<Video | null>(null);
  const rotationRef = useRef(0);

  const segments = useMemo(
    () =>
      VIDEOS.map((video, i) => {
        const centerAngle = i * SEG_ANGLE + SEG_ANGLE / 2;
        const labelPos = pointAt(centerAngle, R * 0.66);
        return { video, i, centerAngle, labelPos, path: segmentPath(i) };
      }),
    []
  );

  // Pegs sit on the boundary between each pair of segments, just outside the face.
  const pegs = useMemo(
    () =>
      Array.from({ length: SEGMENTS }, (_, i) => pointAt(i * SEG_ANGLE, R + 6)),
    []
  );

  function spin() {
    if (spinning) return;
    setSpinning(true);
    setSelected(null);

    const target = Math.floor(Math.random() * SEGMENTS);
    const centerAngle = target * SEG_ANGLE + SEG_ANGLE / 2;
    const targetMod = (360 - centerAngle + 360) % 360;
    const current = rotationRef.current;
    const currentMod = ((current % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const newRotation = current + 360 * 6 + delta;

    rotationRef.current = newRotation;
    setRotation(newRotation);

    window.setTimeout(() => {
      setSelected(VIDEOS[target]);
      setSpinning(false);
    }, 5200);
  }

  return (
    <main className="page">
      <header className="head">
        <h1>Vibe Code Spinner</h1>
        <p>Spin to pick your next Vibe Code for Finance session.</p>
      </header>

      <div className="wheel-wrap">
        {/* Fixed gold outer wall — does not rotate */}
        <svg className="wheel-frame" viewBox="-240 -240 480 480" aria-hidden>
          <defs>
            <radialGradient id="wall" cx="50%" cy="42%" r="60%">
              <stop offset="0%" stopColor="#ffe79a" />
              <stop offset="55%" stopColor="var(--gold)" />
              <stop offset="100%" stopColor="var(--gold-deep)" />
            </radialGradient>
          </defs>
          <circle cx={0} cy={0} r={R + 30} fill="url(#wall)" stroke="#a87a00" strokeWidth={4} />
          <circle cx={0} cy={0} r={R + 12} fill="#2a0a3d" stroke="#a87a00" strokeWidth={3} />
        </svg>

        {/* Rotating face + pegs */}
        <svg
          className="wheel"
          viewBox="-240 -240 480 480"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning
              ? "transform 5s cubic-bezier(0.17, 0.67, 0.12, 0.99)"
              : "none",
          }}
        >
          {segments.map(({ video, i, centerAngle, labelPos, path }) => (
            <g key={video.session}>
              <path d={path} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth={1.5} />
              <g transform={`translate(${labelPos.x} ${labelPos.y}) rotate(${centerAngle})`}>
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={30}
                  fill="#fff"
                  style={{
                    fontFamily: '"Anton", system-ui, sans-serif',
                    paintOrder: "stroke",
                    stroke: "rgba(0,0,0,0.45)",
                    strokeWidth: 4,
                    letterSpacing: "1px",
                  }}
                >
                  {video.session}
                </text>
              </g>
            </g>
          ))}
          {/* Pegs around the rim */}
          {pegs.map((p, i) => (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={7}
              fill="#fff8d6"
              stroke="#a87a00"
              strokeWidth={2}
            />
          ))}
          {/* Center hub */}
          <circle cx={0} cy={0} r={30} fill="url(#wall)" stroke="#a87a00" strokeWidth={4} />
          <circle cx={0} cy={0} r={10} fill="#a87a00" />
        </svg>

        {/* Fixed clapper pointer at top */}
        <svg className="clapper" viewBox="-30 -10 60 80" aria-hidden>
          <circle cx={0} cy={4} r={9} fill="url(#wall2)" stroke="#a87a00" strokeWidth={3} />
          <defs>
            <radialGradient id="wall2" cx="40%" cy="35%" r="70%">
              <stop offset="0%" stopColor="#fff3c2" />
              <stop offset="100%" stopColor="var(--gold-deep)" />
            </radialGradient>
          </defs>
          <path
            d="M -11 4 L 11 4 L 4 60 Q 0 70 -4 60 Z"
            fill="#e63946"
            stroke="#8a0f1a"
            strokeWidth={2}
          />
        </svg>
      </div>

      <button className="spin-btn" onClick={spin} disabled={spinning}>
        {spinning ? "Spinning…" : "SPIN"}
      </button>

      {selected && (
        <section className="result">
          <div className="result-tag">Session {selected.session}</div>
          <h2>{selected.title}</h2>
          <div className="video-frame">
            <iframe
              src={`https://www.youtube.com/embed/${selected.youtubeId}`}
              title={selected.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          <a className="watch-link" href={selected.url} target="_blank" rel="noreferrer">
            Open on YouTube ↗
          </a>
        </section>
      )}

      <Styles />
    </main>
  );
}

function Styles() {
  return (
    <style>{`
      .page {
        max-width: 760px;
        margin: 0 auto;
        padding: 32px 20px 80px;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }
      .head h1 {
        font-family: "Bungee", system-ui, sans-serif;
        font-size: clamp(30px, 7vw, 52px);
        letter-spacing: 1px;
        text-shadow: 0 3px 0 var(--gold-deep), 0 5px 8px rgba(0,0,0,0.5);
        color: var(--gold);
        line-height: 1.1;
      }
      .head p { margin-top: 10px; opacity: 0.85; }
      .wheel-wrap {
        position: relative;
        width: min(92vw, 480px);
        aspect-ratio: 1 / 1;
        margin: 30px 0 8px;
      }
      .wheel-frame,
      .wheel {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        display: block;
      }
      .wheel-frame { filter: drop-shadow(0 14px 34px rgba(0,0,0,0.5)); }
      .clapper {
        position: absolute;
        top: -3%;
        left: 50%;
        transform: translateX(-50%);
        width: 13%;
        height: auto;
        filter: drop-shadow(0 3px 4px rgba(0,0,0,0.55));
        z-index: 3;
      }
      .spin-btn {
        margin-top: 22px;
        padding: 16px 54px;
        font-size: 22px;
        font-weight: 900;
        letter-spacing: 2px;
        color: #2a0a3d;
        background: linear-gradient(180deg, #ffe27a, var(--gold-deep));
        border: none;
        border-radius: 999px;
        cursor: pointer;
        box-shadow: 0 6px 0 #a87a00, 0 10px 20px rgba(0,0,0,0.4);
        transition: transform 0.08s ease, box-shadow 0.08s ease;
      }
      .spin-btn:active:not(:disabled) {
        transform: translateY(4px);
        box-shadow: 0 2px 0 #a87a00, 0 6px 12px rgba(0,0,0,0.4);
      }
      .spin-btn:disabled { opacity: 0.7; cursor: not-allowed; }
      .result {
        margin-top: 38px;
        width: 100%;
        background: rgba(0,0,0,0.25);
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 18px;
        padding: 22px;
        animation: pop 0.4s ease;
      }
      @keyframes pop {
        from { transform: scale(0.92); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
      .result-tag {
        display: inline-block;
        background: var(--gold);
        color: #2a0a3d;
        font-weight: 800;
        padding: 4px 14px;
        border-radius: 999px;
        font-size: 14px;
      }
      .result h2 { margin: 12px 0 16px; font-size: clamp(18px, 4vw, 24px); }
      .video-frame {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 12px;
        overflow: hidden;
        background: #000;
      }
      .video-frame iframe {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border: 0;
      }
      .watch-link {
        display: inline-block;
        margin-top: 14px;
        color: var(--gold);
        font-weight: 700;
        text-decoration: none;
      }
      .watch-link:hover { text-decoration: underline; }
    `}</style>
  );
}
