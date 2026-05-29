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
function pointAt(angleDeg: number, radius: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: radius * Math.sin(rad), y: -radius * Math.cos(rad) };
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
        const labelPos = pointAt(centerAngle, R * 0.62);
        return { video, i, centerAngle, labelPos, path: segmentPath(i) };
      }),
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
        <div className="pointer" aria-hidden />
        <svg
          className="wheel"
          viewBox="-220 -220 440 440"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning
              ? "transform 5s cubic-bezier(0.17, 0.67, 0.12, 0.99)"
              : "none",
          }}
        >
          <circle cx={0} cy={0} r={R + 8} fill="#2a0a3d" stroke="var(--gold)" strokeWidth={6} />
          {segments.map(({ video, i, centerAngle, labelPos, path }) => (
            <g key={video.session}>
              <path d={path} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth={1.5} />
              <g transform={`translate(${labelPos.x} ${labelPos.y}) rotate(${centerAngle})`}>
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={26}
                  fontWeight={800}
                  fill="#fff"
                  style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,0.35)", strokeWidth: 3 }}
                >
                  {video.session}
                </text>
              </g>
            </g>
          ))}
          <circle cx={0} cy={0} r={26} fill="var(--gold)" stroke="var(--gold-deep)" strokeWidth={4} />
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
        font-size: clamp(28px, 6vw, 44px);
        letter-spacing: 0.5px;
        text-shadow: 0 2px 0 var(--gold-deep);
        color: var(--gold);
      }
      .head p { margin-top: 8px; opacity: 0.85; }
      .wheel-wrap {
        position: relative;
        width: min(92vw, 460px);
        margin: 28px 0 8px;
      }
      .wheel { width: 100%; height: auto; display: block; filter: drop-shadow(0 12px 30px rgba(0,0,0,0.45)); }
      .pointer {
        position: absolute;
        top: -6px;
        left: 50%;
        transform: translateX(-50%);
        width: 0;
        height: 0;
        border-left: 18px solid transparent;
        border-right: 18px solid transparent;
        border-top: 34px solid var(--gold);
        filter: drop-shadow(0 2px 3px rgba(0,0,0,0.5));
        z-index: 2;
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
