'use client';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import BookingFlow from '@/components/BookingFlow';

export default function BookPage() {
  return (
    <div className="min-h-screen bg-[#000000] relative">
      <div className="fixed top-10 left-4 z-40">
        <Link href="/" className="inline-flex items-center gap-1 text-[#ffffff73] hover:text-[#ffffff] text-xs transition-colors bg-[#000000]/70 backdrop-blur-sm px-3 py-1.5 rounded-full border border-[#ffffff12]">
          <ChevronLeft size={14} /> Back to Demo Hub
        </Link>
      </div>
      <BookingFlow variant="page" />
    </div>
  );
}
