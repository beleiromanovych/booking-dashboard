'use client';
import { useEffect, useState } from "react";
import { X } from "lucide-react";

const KEY = "vexo_demo_banner_dismissed";

export default function DemoBanner() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    try { setVisible(!localStorage.getItem(KEY)); } catch { setVisible(true); }
  }, []);
  if (!visible) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[9999] bg-[#050505] border-b border-[#ffffff12] text-center text-xs py-2 px-4">
      <span className="text-[#ffffff] font-medium">Vexo Demo</span>
      <span className="text-[#ffffff73]"> — Want this for your business? </span>
      <a href="mailto:hello@vexo.ie" className="text-[#ffffff] font-medium hover:underline">hello@vexo.ie</a>
      <button
        onClick={() => {
          setVisible(false);
          try { localStorage.setItem(KEY, "1"); } catch {}
        }}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#ffffff59] hover:text-white"
      >
        <X size={14} />
      </button>
    </div>
  );
}
