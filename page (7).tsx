'use client';
import { useEffect,useState } from 'react';
import { api } from '../../lib/api';

export default function MyIssues(){
 const [issues,setIssues]=useState<any[]>([]);
 useEffect(()=>{api.get('/issues/mine').then(r=>setIssues(r.data)).catch(()=>{})},[]);
 return <main className="mx-auto max-w-6xl px-5 py-12"><h1 className="text-3xl font-black">My Reports</h1><div className="mt-8 grid gap-5 md:grid-cols-2">{issues.map(i=><article className="card overflow-hidden" key={i.id}>{i.imageUrl&&<img src={i.imageUrl} className="h-48 w-full object-cover"/>}<div className="p-5"><div className="flex justify-between gap-3"><h2 className="font-bold">{i.title}</h2><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">{i.status.replace('_',' ')}</span></div><p className="mt-2 text-sm text-slate-600">{i.description}</p><div className="mt-4 grid grid-cols-2 gap-2 text-sm"><div>AI: <b>{i.aiCategory.replaceAll('_',' ')}</b></div><div>Severity: <b>{i.aiSeverity}</b></div></div></div></article>)}</div>{!issues.length&&<div className="mt-8 rounded-2xl border border-dashed p-10 text-center text-slate-500">No reports yet. Create your first civic report.</div>}</main>
}
