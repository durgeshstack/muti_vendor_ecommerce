import React from 'react';
import AuthProvider from './auth-provider';

interface Props {
  children: React.ReactNode;
}

export default async function DomainLayout({ children }: Props) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AuthProvider>{children}</AuthProvider>
    </div>
  );
}
