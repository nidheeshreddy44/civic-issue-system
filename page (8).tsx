'use client';
import { FormEvent, useState } from 'react';
import { api } from '../../lib/api';

export default function Report() {
  const [form,setForm]=useState({title:'',description:'',locationText:'',latitude:'',longitude:''});
  const [image,setImage]=useState<File|null>(null); const [msg,setMsg]=useState(''); const [loading,setLoading]=useState(false);
  const set=(e:any)=>setForm({...form,[e.target.name]:e.target.value});
  function locate(){navigator.geolocation?.getCurrentPosition(p=>setForm(f=>({...f,latitude:String(p.coords.latitude),longitude:String(p.coords.longitude)})),()=>setMsg('Location permission was not granted.'))}
  async function submit(e:FormEvent){e.preventDefault();if(!image)return setMsg('Please add a photo.');setLoading(true);setMsg('Uploading photo and analyzing issue...');const d=new FormData();Object.entries(form).forEach(([k,v])=>d.append(k,v));d.append('image',image);try{const r=await api.post('/issues',d);setMsg(`Issue #${r.data.id} submitted. AI category: ${r.data.aiCategory}, severity: ${r.data.aiSeverity}.`);setForm({title:'',description:'',locationText:'',latitude:'',longitude:''});setImage(null);}catch(err:any){setMsg(err.response?.data?.message||'Submission failed.')}finally{setLoading(false)}}
  return <main className="mx-auto max-w-3xl px-5 py-12"><div className="card p-8"><h1 className="text-3xl font-black">Report a civic issue</h1><p className="mt-2 text-slate-500">A photo helps the administration understand the problem quickly.</p><form onSubmit={submit} className="mt-8 space-y-5">
    <input name="title" value={form.title} onChange={set} required className="w-full rounded-xl border p-3" placeholder="Issue title e.g. Large pothole near school"/>
    <textarea name="description" value={form.description} onChange={set} required rows={5} className="w-full rounded-xl border p-3" placeholder="Describe what is wrong, how serious it appears, and any useful context."/>
    <div><label className="mb-2 block font-semibold">Photo</label><input accept="image/*" capture="environment" type="file" onChange={e=>setImage(e.target.files?.[0]||null)} required className="w-full rounded-xl border p-3"/></div>
    <input name="locationText" value={form.locationText} onChange={set} className="w-full rounded-xl border p-3" placeholder="Location / landmark"/>
    <div className="grid gap-3 md:grid-cols-2"><input name="latitude" value={form.latitude} onChange={set} className="rounded-xl border p-3" placeholder="Latitude"/><input name="longitude" value={form.longitude} onChange={set} className="rounded-xl border p-3" placeholder="Longitude"/></div>
    <button type="button" onClick={locate} className="rounded-xl border px-4 py-3 font-bold">Use my current location</button>
    {msg&&<div className="rounded-xl bg-slate-100 p-4 text-sm">{msg}</div>}
    <button disabled={loading} className="w-full rounded-xl bg-emerald-600 py-3 font-bold text-white disabled:opacity-50">{loading?'Submitting...':'Submit Issue'}</button>
  </form></div></main>
}
