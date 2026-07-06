"use client";

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Home, SearchX } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#05070e] relative overflow-hidden selection:bg-indigo-500/30">
      
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none animate-pulse duration-10000" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-fuchsia-600/10 rounded-full mix-blend-screen filter blur-[120px] pointer-events-none" />
      
      {/* Decorative abstract lines */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] border border-white/5 rounded-full pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] border border-white/5 rounded-full pointer-events-none" />

      <div className="w-full max-w-lg mx-auto p-8 relative z-10 text-center flex flex-col items-center">
        
        <div className="relative mb-8 group">
          <div className="absolute inset-0 bg-indigo-500/30 rounded-full blur-xl group-hover:bg-indigo-500/40 transition-all duration-500" />
          <div className="relative w-24 h-24 bg-[#0a0d16] border border-white/10 rounded-3xl flex items-center justify-center shadow-[0_0_40px_rgba(79,70,229,0.2)]">
            <SearchX className="w-10 h-10 text-indigo-400" />
          </div>
        </div>

        <h1 className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-500 tracking-tighter mb-4">
          404
        </h1>
        
        <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-4">
          Page Not Found
        </h2>
        
        <p className="text-slate-400 font-medium mb-10 max-w-md mx-auto text-sm leading-relaxed">
          The page you are looking for doesn't exist or has been moved. 
          Please check the URL or navigate back to safety.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-sm">
          <button 
            onClick={() => router.back()}
            className="w-full py-3.5 px-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 text-sm backdrop-blur-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>
          
          <Link 
            href="/login" 
            className="w-full py-3.5 px-4 bg-white text-[#05070e] hover:bg-slate-200 font-black rounded-2xl transition-all flex items-center justify-center gap-2 text-sm shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.25)]"
          >
            <Home className="w-4 h-4" />
            <span>Return Home</span>
          </Link>
        </div>
        
      </div>
    </div>
  );
}
