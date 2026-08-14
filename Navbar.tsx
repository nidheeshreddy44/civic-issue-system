'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function Navbar() {
  const [role, setRole] = useState('');
  useEffect(() => setRole(localStorage.getItem('civic_role') || ''), []);

  function logout() {
    localStorage.clear();
    location.href = '/';
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link href="/" className="text-xl font-black text-emerald-700">CivicPulse</Link>
        <nav className="flex items-center gap-3 text-sm font-semibold">
          <Link href="/analytics">Statistics</Link>
          {role === 'CITIZEN' && <Link href="/report">Report</Link>}
          {role === 'CITIZEN' && <Link href="/my-issues">My Issues</Link>}
          {role === 'ADMIN' && <Link href="/admin">Admin</Link>}
          {!role ? <><Link href="/login">Login</Link><Link className="rounded-lg bg-emerald-600 px-4 py-2 text-white" href="/register">Join</Link></> :
            <button onClick={logout} className="rounded-lg bg-slate-900 px-4 py-2 text-white">Logout</button>}
        </nav>
      </div>
    </header>
  );
}
