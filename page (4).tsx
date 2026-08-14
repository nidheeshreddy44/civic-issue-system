'use client';
import { FormEvent, useState } from 'react';
import { api } from '../../lib/api';

export default function Login() {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState(''); const [error,setError]=useState('');
  async function submit(e:FormEvent){e.preventDefault();setError('');try{const r=await api.post('/auth/login',{email,password});localStorage.setItem('civic_token',r.data.accessToken);localStorage.setItem('civic_role',r.data.user.role);location.href=r.data.user.role==='ADMIN'?'/admin':'/my-issues';}catch(err:any){setError(err.response?.data?.message||'Login failed');}}
  return <main className="mx-auto max-w-md px-5 py-16"><div className="card p-8"><h1 className="text-3xl font-black">Welcome back</h1><p className="mt-2 text-slate-500">Sign in to CivicPulse.</p><form onSubmit={submit} className="mt-8 space-y-4">
    <input className="w-full rounded-xl border p-3" placeholder="Email" type="email" value={email} onChange={e=>setEmail(e.target.value)} required/>
    <input className="w-full rounded-xl border p-3" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} required/>
    {error&&<p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <button className="w-full rounded-xl bg-emerald-600 py-3 font-bold text-white">Login</button>
  </form></div></main>
}
