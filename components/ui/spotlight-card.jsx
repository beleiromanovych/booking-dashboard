'use client';
import { useRef, useState, useCallback } from "react";

const MAP = { orange: "143,155,122", green: "122,145,120", blue: "110,130,150" };

export function GlowCard({ children, glowColor = "orange", customSize = false, width, height, className = "" }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hover, setHover] = useState(false);
  const rgb = MAP[glowColor] || MAP.orange;

  const onMove = useCallback((e) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
  }, []);

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={`relative group ${className}`}
      style={customSize ? { width, height } : {}}
    >
      <div
        className="absolute -inset-px rounded-2xl transition-opacity duration-500 pointer-events-none"
        style={{
          opacity: hover ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, rgba(${rgb},0.24), transparent 40%)`
        }}
      />
      <div className="relative bg-[#0b0b0b] border border-[#ffffff12] rounded-2xl h-full overflow-hidden transition-colors duration-300">
        <div
          className="absolute inset-0 transition-opacity duration-500 pointer-events-none"
          style={{
            opacity: hover ? 1 : 0,
            background: `radial-gradient(300px circle at ${pos.x}px ${pos.y}px, rgba(${rgb},0.10), transparent 42%)`
          }}
        />
        <div className="relative z-10 h-full">{children}</div>
      </div>
    </div>
  );
}
