'use client';

import React from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Store, MapPin, Phone, Mail, ShoppingBag, ArrowRight, Activity, AlertCircle, Sparkles, Star, User, Zap, ShieldCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ShopData {
  id: number;
  shop_name: string;
  address: string;
  phone: string;
  email: string;
  status: 'active' | 'inactive';
  logo_small: string;
  logo_medium: string;
  logo_large: string;
  domain: string | null;
  subdomain: string | null;
}

export default function ShopLandingPage({
  params,
}: {
  params: Promise<{ domain: string }> | { domain: string };
}) {
  const [resolvedDomain, setResolvedDomain] = React.useState('');
  const [shop, setShop] = React.useState<ShopData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const resolveAndFetch = async () => {
      try {
        const resolved = 'then' in params ? await params : params;
        const domain = resolved.domain;
        setResolvedDomain(domain);

        const response = await api.get(`/v1/shops/resolve?domain=${domain}`);
        if (response.data?.success && response.data?.data) {
          setShop(response.data.data);
        } else {
          setError('Storefront details could not be found.');
        }
      } catch (err) {
        setError('The store you are looking for does not exist or is currently inactive.');
      } finally {
        setLoading(false);
      }
    };
    resolveAndFetch();
  }, [params]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060913] flex flex-col items-center justify-center text-center p-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-indigo-500/20 rounded-full blur-[80px]" />
        <Activity className="w-12 h-12 text-indigo-400 animate-spin mb-4 relative z-10" />
        <p className="text-slate-400 font-medium tracking-wide relative z-10">Initializing store experience...</p>
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="min-h-screen bg-[#060913] flex flex-col items-center justify-center text-center p-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-red-500/10 rounded-full blur-[100px]" />
        <div className="w-20 h-20 bg-red-500/10 rounded-3xl flex items-center justify-center mb-6 border border-red-500/20 shadow-[0_0_40px_rgba(239,68,68,0.2)] relative z-10 backdrop-blur-xl transition-all">
          <AlertCircle className="w-10 h-10 text-red-500" />
        </div>
        <h2 className="text-3xl font-black text-white tracking-tight mb-3 relative z-10">Store Unreachable</h2>
        <p className="text-slate-400 text-sm max-w-sm font-medium leading-relaxed mb-8 relative z-10">
          {error || 'We could not connect to this shop. Please verify the URL and try again.'}
        </p>
        <Link
          href="http://localhost:3000"
          className="px-8 py-3 bg-white hover:bg-slate-200 text-slate-900 font-bold rounded-full text-sm shadow-xl shadow-white/10 transition-all active:scale-95 relative z-10"
        >
          Return to Platform Home
        </Link>
      </div>
    );
  }

  const mockProducts = [
    {
      id: 1,
      name: 'Essential Workspace Tech Set',
      description: 'Ergonomic, modern desk tools to streamline your day-to-day workflows with extreme precision.',
      price: '$129.99',
      rating: 5.0,
      badge: 'Bestseller',
      img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 2,
      name: 'Modular Charging Dock 3-in-1',
      description: 'Sleek anodized aluminum dock for phone, watch, and wireless earbud pods. Fast charging enabled.',
      price: '$89.00',
      rating: 4.8,
      badge: 'New Release',
      img: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500&auto=format&fit=crop&q=80',
    },
    {
      id: 3,
      name: 'Ultra-Quiet Mechanical Keyboard',
      description: 'Linear silent switches with customized keycaps and ambient backlight patterns for deep work.',
      price: '$159.00',
      rating: 4.9,
      badge: 'Limited Stock',
      img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&auto=format&fit=crop&q=80',
    },
  ];

  return (
    <div className="min-h-screen bg-[#05070e] text-slate-100 font-sans relative selection:bg-indigo-500/30">
      
      {/* Ambient Animated Backgrounds */}
      <div className="fixed top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-fuchsia-600/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen" />

      {/* Glassmorphic Header */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#05070e]/60 backdrop-blur-2xl supports-[backdrop-filter]:bg-[#05070e]/40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4 group cursor-pointer">
            <div className="relative">
              {shop.logo_small ? (
                <img
                  src={shop.logo_small}
                  alt={shop.shop_name}
                  className="w-10 h-10 rounded-2xl object-cover shadow-[0_0_20px_rgba(79,70,229,0.3)] border border-white/10 group-hover:scale-105 transition-transform duration-300"
                />
              ) : (
                <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.3)] group-hover:scale-105 transition-transform duration-300">
                  <Store className="w-5 h-5 text-white" />
                </div>
              )}
            </div>
            <span className="font-extrabold text-xl tracking-tight text-white uppercase bg-clip-text group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-slate-400 transition-all duration-300">
              {shop.shop_name}
            </span>
          </div>

          <div className="flex items-center gap-6">
            <Link
              href="login"
              className="text-sm font-semibold text-slate-300 hover:text-white transition-colors relative after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 after:bg-white after:transition-all hover:after:w-full"
            >
              Sign In
            </Link>
            <Link
              href="register"
              className="px-5 py-2.5 bg-white hover:bg-slate-100 text-slate-900 font-bold rounded-2xl text-sm transition-all shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:shadow-[0_0_30px_rgba(255,255,255,0.25)] active:scale-95 flex items-center gap-2"
            >
              <span>Join Store</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10 pt-32 pb-24">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-6 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-xs font-bold text-indigo-300 uppercase tracking-widest shadow-[0_0_20px_rgba(99,102,241,0.1)] backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Premium Storefront Active</span>
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black tracking-tighter text-white leading-[1.1] max-w-5xl mx-auto drop-shadow-2xl">
            Welcome to{' '}
            <span className="block bg-gradient-to-r from-indigo-400 via-purple-400 to-fuchsia-400 bg-clip-text text-transparent pb-4">
              {shop.shop_name}
            </span>
          </h1>

          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
            Discover a curated catalog of premium workspace items, handpicked gear, and advanced utilities designed to elevate your daily routine.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5 pt-8">
            <a
              href="#products"
              className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-[0_0_30px_rgba(79,70,229,0.4)] transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2 text-sm uppercase tracking-wider"
            >
              <span>Explore Collection</span>
              <ArrowRight className="w-4 h-4" />
            </a>
            <Link
              href="register"
              className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-bold rounded-2xl backdrop-blur-md transition-all hover:scale-105 active:scale-95 text-sm flex items-center justify-center gap-2 uppercase tracking-wider border border-white/10"
            >
              <User className="w-4 h-4" />
              <span>Create Account</span>
            </Link>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="max-w-7xl mx-auto px-6 py-24">
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-8 rounded-3xl bg-white/5 border border-white/5 backdrop-blur-sm flex flex-col items-center text-center gap-4 hover:bg-white/10 transition-colors">
                <div className="p-4 rounded-2xl bg-indigo-500/20 text-indigo-400">
                  <Zap className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white">Instant Fulfillment</h3>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">Get access to your digital workspace gear immediately after checkout with our high-speed delivery pipeline.</p>
              </div>
              <div className="p-8 rounded-3xl bg-white/5 border border-white/5 backdrop-blur-sm flex flex-col items-center text-center gap-4 hover:bg-white/10 transition-colors">
                <div className="p-4 rounded-2xl bg-fuchsia-500/20 text-fuchsia-400">
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white">Secure Checkout</h3>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">Enterprise-grade encryption ensures that all your transactions and personal data are kept safe.</p>
              </div>
              <div className="p-8 rounded-3xl bg-white/5 border border-white/5 backdrop-blur-sm flex flex-col items-center text-center gap-4 hover:bg-white/10 transition-colors">
                <div className="p-4 rounded-2xl bg-emerald-500/20 text-emerald-400">
                  <Activity className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-white">24/7 Support</h3>
                <p className="text-sm text-slate-400 font-medium leading-relaxed">Our dedicated team is available around the clock to help you with your purchases and technical issues.</p>
              </div>
           </div>
        </section>

        {/* Featured Products */}
        <section id="products" className="max-w-7xl mx-auto px-6 py-12 scroll-mt-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight mb-4">Featured Collection</h2>
            <p className="text-slate-400 font-medium text-lg max-w-2xl mx-auto">Handpicked essentials crafted for the modern professional.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mockProducts.map((prod) => (
              <div key={prod.id} className="group relative bg-[#0a0d16] border border-white/5 rounded-[2rem] overflow-hidden hover:border-indigo-500/50 hover:shadow-[0_0_40px_rgba(79,70,229,0.15)] transition-all duration-500 flex flex-col">
                <div className="relative h-64 overflow-hidden bg-slate-900">
                  <img
                    src={prod.img}
                    alt={prod.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out opacity-80 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d16] via-transparent to-transparent opacity-80" />
                  <span className="absolute top-5 left-5 bg-white/10 backdrop-blur-md border border-white/20 text-white text-[10px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest shadow-lg">
                    {prod.badge}
                  </span>
                </div>
                <div className="p-8 flex-1 flex flex-col">
                  <div className="flex items-center gap-1.5 mb-3">
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-amber-400 fill-amber-400" />
                      ))}
                    </div>
                    <span className="text-xs text-slate-400 font-bold ml-1">({prod.rating})</span>
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3 group-hover:text-indigo-400 transition-colors">
                    {prod.name}
                  </h3>
                  <p className="text-slate-400 text-sm leading-relaxed font-medium mb-8 flex-1">
                    {prod.description}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-2xl font-black text-white">{prod.price}</span>
                    <button className="w-12 h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center transition-all shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:scale-110 active:scale-95 group/btn">
                      <ShoppingBag className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Store Location / Contact Coordinates */}
        <section className="max-w-7xl mx-auto px-6 py-24">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-[#0a0d16] to-[#0d1224] border border-white/5 shadow-2xl">
            {/* Inner ambient glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
            
            <div className="relative z-10 flex flex-col lg:flex-row items-stretch">
              <div className="flex-1 p-10 md:p-16 space-y-10">
                <div>
                  <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-3">Visit Our Store</h2>
                  <p className="text-slate-400 font-medium text-lg">Get in touch or stop by our physical branch to explore our products in person.</p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-5 group/item">
                    <div className="p-4 bg-white/5 border border-white/10 text-indigo-400 rounded-2xl group-hover/item:bg-indigo-500/20 group-hover/item:border-indigo-500/30 transition-colors">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Address</h4>
                      <p className="text-base font-semibold text-slate-200">{shop.address}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 group/item">
                    <div className="p-4 bg-white/5 border border-white/10 text-indigo-400 rounded-2xl group-hover/item:bg-indigo-500/20 group-hover/item:border-indigo-500/30 transition-colors">
                      <Phone className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Phone Support</h4>
                      <p className="text-base font-semibold text-slate-200">{shop.phone}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-5 group/item">
                    <div className="p-4 bg-white/5 border border-white/10 text-indigo-400 rounded-2xl group-hover/item:bg-indigo-500/20 group-hover/item:border-indigo-500/30 transition-colors">
                      <Mail className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Email Support</h4>
                      <p className="text-base font-semibold text-slate-200">{shop.email}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-1 min-h-[300px] bg-black/40 border-l border-white/5 relative overflow-hidden flex flex-col items-center justify-center p-12 text-center backdrop-blur-xl">
                {shop.logo_large ? (
                  <img
                    src={shop.logo_large}
                    alt={shop.shop_name}
                    className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay"
                  />
                ) : null}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d16]/80 via-transparent to-[#0a0d16]/80" />
                
                <div className="relative z-10 flex flex-col items-center">
                  <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center shadow-[0_0_40px_rgba(79,70,229,0.5)] mb-6">
                    <Store className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-black text-white uppercase tracking-widest mb-4">{shop.shop_name}</h3>
                  <p className="text-slate-400 text-sm font-medium max-w-sm leading-relaxed">
                    Thank you for choosing us. We deliver secure, multi-tenant digital catalog items instantly to your account. Your satisfaction is our priority.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-[#05070e] py-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
             <Store className="w-5 h-5 text-indigo-500" />
             <p className="text-sm font-semibold text-slate-400">© {new Date().getFullYear()} {shop.shop_name}. All rights reserved.</p>
          </div>
          <div className="flex gap-8 text-sm font-semibold">
            <Link href="portal/login" className="text-indigo-400 hover:text-indigo-300 transition-colors">
              Employee Portal
            </Link>
            <a href="#" className="text-slate-500 hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="text-slate-500 hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
