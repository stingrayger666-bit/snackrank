'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { User } from '@/app/lib/types';

const navItems = [
  { href: '/', label: '首頁' },
  { href: '/feed', label: '評價圖鑑' },
  { href: '/review/new', label: '分享評價' },
  { href: '/raffles', label: '抽獎' },
  { href: '/rewards', label: '積分兌換' },
  { href: '/leaderboard', label: '排行榜' },
  { href: '/map', label: '超商地圖' },
  { href: '/profile', label: '個人頁面' },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isActivityAdmin, setIsActivityAdmin] = useState(false);

  useEffect(() => {
    const refreshUser = async () => {
      try {
        const response = await fetch('/api/auth/me', { cache: 'no-store' });
        const result = (await response.json()) as { user: User | null; isActivityAdmin?: boolean };
        setUser(result.user);
        setIsActivityAdmin(result.isActivityAdmin === true);
      } catch {
        setUser(null);
        setIsActivityAdmin(false);
      }
    };

    void refreshUser();
    window.addEventListener('snackrank:auth-changed', refreshUser);
    return () => window.removeEventListener('snackrank:auth-changed', refreshUser);
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setIsActivityAdmin(false);
    window.location.href = '/';
  };

  return (
    <>
      <header className="topbar">
        <div className="brand-wrap">
          <Link href="/" className="brand">
            食飲超商
          </Link>
        </div>

        <nav className="nav">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="nav-link">
              {item.label}
            </Link>
          ))}
          {isActivityAdmin ? (
            <Link href="/admin/activities" className="nav-link">活動管理</Link>
          ) : null}
        </nav>

        <div className="auth-actions">
          {user ? (
            <>
              <Link href="/profile" className="button secondary">
                {user.name} · {user.points} 點
              </Link>
              <button type="button" className="button primary" onClick={handleLogout}>
                登出
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="button secondary">
                登入
              </Link>
              <Link href="/signup" className="button primary">
                註冊
              </Link>
            </>
          )}
        </div>
      </header>

      <main className="page-shell">{children}</main>

      <footer style={{ textAlign: 'center', padding: '24px 16px', fontSize: 14 }}>
        <Link href="/privacy">隱私權政策</Link>
        {' ｜ '}
        <Link href="/terms">服務條款</Link>
      </footer>
    </>
  );
}
