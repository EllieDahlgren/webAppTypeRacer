import { useEffect, useRef } from "react";
import type { Player } from "../types/typing";

interface RaceTrackProps {
  players: Player[];
}

const LANE_HEIGHT = 56;
const PADDING_X = 44;
const AVATAR_RADIUS = 18;
const SMOOTHING = 0.15;
const COLORS = ["#4a7cff", "#e8833a", "#2e9e4f", "#a14fd6", "#d64545"];

export default function RaceTrack({ players }: RaceTrackProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Latest data from React, read by the animation loop
  const playersRef = useRef<Player[]>(players);
  // Where each avatar is currently drawn (0 to 1), kept out of React state
  const displayedRef = useRef<Map<string, number>>(new Map());

  useEffect(() => {
    playersRef.current = players;
  }, [players]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frameId = 0;

    const draw = () => {
      const list = playersRef.current;
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      // Match the canvas pixel size to its on-screen size (keeps it sharp)
      const pxW = Math.round(width * dpr);
      const pxH = Math.round(height * dpr);
      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const startX = PADDING_X;
      const finishX = width - PADDING_X;

      list.forEach((player, lane) => {
        const top = lane * LANE_HEIGHT;
        const centerY = top + LANE_HEIGHT / 2;

        // Lane background and center line
        ctx.fillStyle = lane % 2 === 0 ? "#f1f3f8" : "#e6e9f1";
        ctx.fillRect(0, top, width, LANE_HEIGHT);
        ctx.strokeStyle = "#c3c8d6";
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(startX, centerY);
        ctx.lineTo(finishX, centerY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Smoothly move toward the real position
        const current = displayedRef.current.get(player.id) ?? 0;
        const next = current + (player.progress - current) * SMOOTHING;
        displayedRef.current.set(player.id, next);

        const x = startX + next * (finishX - startX);
        const color = COLORS[lane % COLORS.length] ?? "#4a7cff";

        // Name label
        ctx.fillStyle = "#555";
        ctx.font = "12px sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(player.name, 6, top + 14);

        // Avatar: colored circle with the player's initial
        ctx.beginPath();
        ctx.arc(x, centerY, AVATAR_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.font = "bold 16px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(player.name.charAt(0).toUpperCase(), x, centerY + 1);
        ctx.textBaseline = "alphabetic";
      });

      // Finish line across all lanes
      ctx.strokeStyle = "#222";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(finishX + AVATAR_RADIUS, 0);
      ctx.lineTo(finishX + AVATAR_RADIUS, height);
      ctx.stroke();
      ctx.lineWidth = 1;

      frameId = requestAnimationFrame(draw);
    };

    frameId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const summary = players
    .map((p) => `${p.name} ${Math.round(p.progress * 100)} percent`)
    .join(", ");

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={`Race track. ${summary}`}
      style={{
        display: "block",
        width: "100%",
        maxWidth: 800,
        height: players.length * LANE_HEIGHT,
        margin: "1rem auto",
        borderRadius: 8,
      }}
    />
  );
}
