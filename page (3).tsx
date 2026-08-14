'use client';
import { useEffect,useState } from 'react';
import { api } from '../../lib/api';

export default function Analytics(){
 const [s,setS]=useState<any>(null);
 useEffect(()=>{api.get('/analytics/public').then(r=>setS(r.data))},[]);
 return <main className="mx-auto max-w-6xl px-5 py-12"><h1 className="text-4xl font-black">Community Statistics</h1><p className="mt-2 text-slate-500">Transparent, public civic progress.</p>{s&&<div className="mt-10 grid gap-5 md:grid-cols-4">{[['Total Issues',s.totalIssues],['Resolved',s.resolvedIssues],['Community Members',s.registeredUsers],['Resolution Rate',`${s.resolutionRate}%`]].map(([a,b])=><div className="card p-6" key={String(a)}><div className="text-sm font-semibold text-slate-500">{a}</div><div className="mt-3 text-4xl font-black text-emerald-700">{b}</div></div>)}</div>}</main>
}
