import { useEffect, useRef } from "react";
import grassBackground from "@/assets/green_grass_background.png.asset.json";
import goldMine from "@/assets/gold_mine_mountain.png.asset.json";
import { MiningMachine } from "./MiningMachine";

// Map world size in px; the screen shows a part of it and the player drags to see more.
const WORLD_WIDTH = 1300;
const WORLD_HEIGHT = 2300;
const FRICTION = 0.92;

// Pieces cut straight from the reference map picture (public/), placed at the picture's
// layout scaled by PIC_SCALE so they line up with the mine and machine.
const PIC_SCALE = 0.755;
const PIC_OFFSET = { x: -30, y: -20 };
const PIC_PIECES = [
  { src: "/road_pond_area.png", alt: "Dirt road with wooden fences and pond", x: 0, y: 380, w: 705 },
  { src: "/mining_trees.png", alt: "Trees beside the mining machine", x: 440, y: 60, w: 280 },
  { src: "/rail_track.png", alt: "Rail track from the mine to the machine", x: 110, y: 250, w: 180 },
];

export function GameMap() {
  const viewRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const view = viewRef.current;
    const world = worldRef.current;
    if (!view || !world) return;

    const pos = { x: 0, y: 0 };
    const vel = { x: 0, y: 0 };
    let dragging = false;
    let last = { x: 0, y: 0, t: 0 };
    let raf = 0;

    const clamp = () => {
      const minX = Math.min(0, view.clientWidth - WORLD_WIDTH);
      const minY = Math.min(0, view.clientHeight - WORLD_HEIGHT);
      pos.x = Math.max(minX, Math.min(0, pos.x));
      pos.y = Math.max(minY, Math.min(0, pos.y));
    };
    const apply = () => {
      clamp();
      world.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    };

    const glide = () => {
      if (dragging) return;
      vel.x *= FRICTION;
      vel.y *= FRICTION;
      pos.x += vel.x;
      pos.y += vel.y;
      apply();
      if (Math.abs(vel.x) > 0.2 || Math.abs(vel.y) > 0.2) raf = requestAnimationFrame(glide);
    };

    const down = (e: PointerEvent) => {
      // Taps on map controls (buttons) must reach them, not start a drag.
      if (e.target instanceof Element && e.target.closest("button")) return;
      dragging = true;
      cancelAnimationFrame(raf);
      vel.x = 0;
      vel.y = 0;
      last = { x: e.clientX, y: e.clientY, t: performance.now() };
      view.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      const now = performance.now();
      const dt = Math.max(1, now - last.t);
      pos.x += dx;
      pos.y += dy;
      vel.x = (dx / dt) * 16;
      vel.y = (dy / dt) * 16;
      last = { x: e.clientX, y: e.clientY, t: now };
      apply();
    };
    const up = () => {
      if (!dragging) return;
      dragging = false;
      raf = requestAnimationFrame(glide);
    };

    apply();
    view.addEventListener("pointerdown", down);
    view.addEventListener("pointermove", move);
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", up);
    window.addEventListener("resize", apply);
    return () => {
      cancelAnimationFrame(raf);
      view.removeEventListener("pointerdown", down);
      view.removeEventListener("pointermove", move);
      view.removeEventListener("pointerup", up);
      view.removeEventListener("pointercancel", up);
      window.removeEventListener("resize", apply);
    };
  }, []);

  return (
    <div
      ref={viewRef}
      data-testid="game-map"
      className="fixed inset-0 cursor-grab touch-none overflow-hidden select-none active:cursor-grabbing"
    >
      <div
        ref={worldRef}
        className="absolute top-0 left-0 will-change-transform"
        style={{
          width: WORLD_WIDTH,
          height: WORLD_HEIGHT,
          backgroundImage: `url(${grassBackground.url})`,
          backgroundSize: "650px auto",
          backgroundRepeat: "repeat",
        }}
      >
        {PIC_PIECES.map((p) => (
          <img
            key={p.src}
            src={p.src}
            alt={p.alt}
            draggable={false}
            className="pointer-events-none absolute"
            style={{
              left: p.x * PIC_SCALE + PIC_OFFSET.x,
              top: p.y * PIC_SCALE + PIC_OFFSET.y,
              width: p.w * PIC_SCALE,
            }}
          />
        ))}
        <img
          src={goldMine.url}
          alt="Gold mine in the mountain"
          draggable={false}
          fetchPriority="high"
          className="pointer-events-none absolute top-0 left-0"
          style={{ width: 210, filter: "drop-shadow(6px 10px 8px rgba(0,0,0,0.35))" }}
        />
        <MiningMachine left={150} top={113} width={170} />
      </div>
    </div>
  );
}
