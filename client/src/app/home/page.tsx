import React from 'react';
import Link from 'next/link';
import { Store, ShieldCheck, HardDrive, ArrowRight, Activity, Users, Layers, Globe } from 'lucide-react';

export default function PlatformLandingPage() {
  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans overflow-hidden relative">
      {/* Background Blurs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500 rounded-full mix-blend-multiply filter blur-[120px] opacity-10 animate-pulse" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500 rounded-full mix-blend-multiply filter blur-[120px] opacity-10 animate-pulse duration-4000" />

      {/* Header / Navbar */}
      <header className="relative z-10 border-b border-white/5 backdrop-blur-md bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/20">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <span className="font-black text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              VeloCommerce
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-bold text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/20 hover:-translate-y-0.5 active:translate-y-0"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-5xl mx-auto text-center pt-24 pb-16 px-6 space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full text-xs font-semibold text-indigo-400 tracking-wide">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
          <span>Next-Generation Multi-Tenant Core</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight max-w-4xl mx-auto">
          Deploy Your E-Commerce Store{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            In Seconds
          </span>
        </h1>

        <p className="text-slate-400 text-md sm:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
          The ultimate multi-vendor storefront platform. Manage isolated shop workspaces, host subdomains, upload cloud branding assets, and configure granular RBAC controls.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            href="/register"
            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-xl shadow-indigo-500/10 transition-all hover:scale-[1.02] flex items-center justify-center gap-2 group text-sm"
          >
            <span>Get Started Now</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-8 py-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold rounded-2xl transition-all text-sm flex items-center justify-center gap-2"
          >
            <span>Access Workspace</span>
          </Link>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-white/5 border border-white/5 rounded-3xl p-8 hover:bg-white/10 hover:border-white/10 transition-all group">
            <div className="p-3 bg-indigo-600/10 text-indigo-400 rounded-2xl w-12 h-12 flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Isolated Routing Proxy</h3>
            <p className="text-slate-400 text-sm font-medium leading-relaxed">
              Dynamically maps incoming hostnames (subdomains or custom domains) to sandbox shop contexts on-the-fly without changing user URLs.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-white/5 border border-white/5 rounded-3xl p-8 hover:bg-white/10 hover:border-white/10 transition-all group">
            <div className="p-3 bg-purple-600/10 text-purple-400 rounded-2xl w-12 h-12 flex items-center justify-center mb-6 group-hover:bg-purple-600 group-hover:text-white transition-all">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Granular RBAC Security</h3>
            <p className="text-slate-400 text-sm font-medium leading-relaxed">
              Strict role-based logic separating system Super Admins, shop Admins, inventory Staff, and Customers to isolate transactional environments.
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-white/5 border border-white/5 rounded-3xl p-8 hover:bg-white/10 hover:border-white/10 transition-all group">
            <div className="p-3 bg-pink-600/10 text-pink-400 rounded-2xl w-12 h-12 flex items-center justify-center mb-6 group-hover:bg-pink-600 group-hover:text-white transition-all">
              <HardDrive className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Integrated Firebase Storage</h3>
            <p className="text-slate-400 text-sm font-medium leading-relaxed">
              Direct connection to Firebase storage bucket. Securely uploads brand graphics and clears obsolete files upon replacement automatically.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 mt-16 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-medium text-slate-500">
          <p>© {new Date().getFullYear()} VeloCommerce. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-slate-300">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
