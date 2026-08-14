'use client';
import { FormEvent, useState } from 'react';
import { api } from '../../lib/api';

export default function Register() {
  const [f,setF]=useState({username:'',fullName:'',email:'',phone:'',password:''}); const [error,setError]=useState('');
  const change=(e:any)=>setF({...f,[e.target.name]:e.target.value});
  async function submit(e:FormEvent){e.preventDefault();setError('');try{const r=await api.post('/auth/register',f);localStorage.setItem('civic_token',r.data.accessToken);localStorage.setItem('civic_role',r.data.user.role);location.href='/report';}catch(err:any){setError(err.response?.data?.message||'Registration failed');}}
  return <main className="mx-auto max-w-lg px-5 py-12"><div className="card p-8"><h1 className="text-3xl font-black">Join CivicPulse</h1><p className="mt-2 text-slate-500">Create your community account.</p><form onSubmit={submit} className="mt-8 grid gap-4">
    {['username','fullName','email','phone','password'].map(n=><input key={n} name={n} className="rounded-xl border p-3" placeholder={n==='fullName'?'Full Name':n[0].toUpperCase()+n.slice(1)} type={n==='password'?'password':n==='email'?'email':'text'} value={(f as any)[n]} onChange={change} required/>)}
    {error&&<p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <button className="rounded-xl bg-emerald-600 py-3 font-bold text-white">Create Account</button>
  </form></div></main>
}
