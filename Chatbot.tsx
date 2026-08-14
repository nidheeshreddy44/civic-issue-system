'use client';

import { useState } from 'react';
import { api } from '../lib/api';

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<{role:string;content:string}[]>([
    { role: 'assistant', content: 'Hi! I am CivicAssist. I can help you write a clear civic complaint or answer general civic questions.' }
  ]);
  const [loading, setLoading] = useState(false);

  async function send() {
    if (!input.trim() || loading) return;
    const text = input.trim();
    setMessages(m => [...m, { role: 'user', content: text }]);
    setInput('');
    setLoading(true);
    try {
      const res = await api.post('/chatbot/message', { message: text });
      setMessages(m => [...m, { role: 'assistant', content: res.data.message }]);
    } catch {
      setMessages(m => [...m, { role: 'assistant', content: 'Sorry, I could not reach the civic assistant.' }]);
    } finally { setLoading(false); }
  }

  return (
    <>
      <button onClick={() => setOpen(!open)} className="fixed bottom-6 right-6 z-50 rounded-full bg-emerald-600 px-5 py-4 font-bold text-white shadow-xl">
        {open ? 'Close' : 'Civic AI'}
      </button>
      {open && (
        <div className="fixed bottom-24 right-6 z-50 flex h-[520px] w-[360px] flex-col overflow-hidden rounded-2xl border bg-white shadow-2xl">
          <div className="bg-emerald-700 p-4 font-bold text-white">CivicAssist</div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m, i) => (
              <div key={i} className={`rounded-xl p-3 text-sm ${m.role === 'user' ? 'ml-8 bg-emerald-100' : 'mr-8 bg-slate-100'}`}>{m.content}</div>
            ))}
            {loading && <div className="text-sm text-slate-500">Thinking...</div>}
          </div>
          <div className="flex gap-2 border-t p-3">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} className="min-w-0 flex-1 rounded-lg border px-3 py-2" placeholder="Ask CivicAssist..." />
            <button onClick={send} className="rounded-lg bg-emerald-600 px-4 text-white">Send</button>
          </div>
        </div>
      )}
    </>
  );
}
