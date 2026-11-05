'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { api } from '@/lib/api';
import { hasAllowedRole } from '@/lib/roles';

type SessionUser = {
  id?: string;
  name?: string;
  email?: string;
  role?: string;
};

export default function RequireSession({
  allowedRoles,
  children,
}: {
  allowedRoles: string[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const allowedKey = allowedRoles.join('|');
  const [status, setStatus] = useState<'loading' | 'ok' | 'unauthenticated' | 'forbidden'>('loading');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const res = await api.get<{ authenticated: boolean; user: SessionUser }>('/auth/me');
        if (cancelled) return;
        if (res?.authenticated && res.user) {
          sessionStorage.setItem('apnasolar_user', JSON.stringify(res.user));
          if (hasAllowedRole(res.user.role, allowedKey.split('|'))) {
            setStatus('ok');
            return;
          }
          setStatus('forbidden');
          return;
        }
        setStatus('unauthenticated');
      } catch {
        if (!cancelled) {
          sessionStorage.removeItem('apnasolar_user');
          sessionStorage.removeItem('apnasolar_token');
          setStatus('unauthenticated');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [allowedKey]);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login');
    }
  }, [status, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm font-medium">Verifying session...</p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300">
        Redirecting to login...
      </div>
    );
  }

  if (status === 'forbidden') {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-white">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl">
          <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center mx-auto mb-5">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white mb-2">Access Restricted</h2>
          <p className="text-slate-400 text-sm leading-relaxed mb-6">
            Your account does not have permission to open this portal.
          </p>
          <Button onClick={() => router.push('/login')} className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl h-11 w-full">
            Sign in with a different account
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
