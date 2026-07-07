import { Metadata } from 'next';
import React from 'react';
import AuthProvider from './auth-provider';

interface Props {
  children: React.ReactNode;
  params: Promise<{ domain: string }> | { domain: string };
}

export async function generateMetadata({ params }: Omit<Props, 'children'>): Promise<Metadata> {
  const resolvedParams = 'then' in params ? await params : params;
  const domain = resolvedParams.domain;

  if (domain === 'platform' || !domain) {
    return {
      title: 'Aurora Sky | Multi-Vendor Platform',
      description: 'The ultimate cloud connectivity and e-commerce multi-vendor platform.',
    };
  }

  try {
    let apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api';
    if (apiUrl.startsWith('/')) {
      apiUrl = 'http://localhost:5001' + apiUrl;
    }
    const response = await fetch(`${apiUrl}/v1/shops/resolve?domain=${domain}`, { 
      next: { revalidate: 3600 } 
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data?.success && data?.data) {
        const shop = data.data;
        return {
          title: `${shop.shop_name} | Powered by Aurora Sky`,
          description: `Welcome to ${shop.shop_name}, the best place to find your favorite products.`,
          icons: shop.logo_small ? { icon: shop.logo_small, shortcut: shop.logo_small, apple: shop.logo_small } : undefined,
        };
      }
    }
  } catch (error) {
    console.error(`Failed to fetch SEO metadata for domain: ${domain}`);
  }

  const fallbackName = domain
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

  return {
    title: `${fallbackName} | Storefront`,
    description: `Welcome to ${fallbackName}.`,
  };
}

export default async function DomainLayout({ children, params }: Props) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AuthProvider>{children}</AuthProvider>
    </div>
  );
}
