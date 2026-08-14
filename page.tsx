import Link from 'next/link';

export default function Home() {
  return (
    <main>
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-800 to-slate-900 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-24 md:grid-cols-2 md:items-center">
          <div>
            <span className="rounded-full bg-white/10 px-4 py-2 text-sm">Community-powered civic action</span>
            <h1 className="mt-6 text-5xl font-black leading-tight md:text-6xl">Report problems.<br/>Track progress.<br/><span className="text-emerald-300">Improve your city.</span></h1>
            <p className="mt-6 max-w-xl text-lg text-emerald-50/80">CivicPulse lets residents report potholes, streetlights, garbage, drainage and other civic problems with photos and location. AI helps prioritize reports and administrators keep everyone informed.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className="rounded-xl bg-white px-6 py-3 font-bold text-emerald-800">Report an Issue</Link>
              <Link href="/analytics" className="rounded-xl border border-white/30 px-6 py-3 font-bold">View Public Statistics</Link>
            </div>
          </div>
          <div className="card bg-white/10 p-6 backdrop-blur">
            <div className="grid grid-cols-2 gap-4">
              {['Potholes','Streetlights','Garbage','Water leaks'].map((x,i) => <div key={x} className="rounded-2xl bg-white/10 p-6"><div className="text-3xl">{['🕳️','💡','🗑️','💧'][i]}</div><div className="mt-3 font-bold">{x}</div><div className="mt-1 text-sm text-white/60">AI categorized</div></div>)}
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-20">
        <h2 className="text-3xl font-black">How CivicPulse works</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-4">
          {[
            ['01','Capture','Take a photo and add a clear description.'],
            ['02','Locate','Use your phone location or enter an address.'],
            ['03','Analyze','AI suggests a category and severity.'],
            ['04','Resolve','Admins update progress until the issue is resolved.']
          ].map(([n,t,d]) => <div className="card p-6" key={n}><div className="text-sm font-black text-emerald-600">{n}</div><h3 className="mt-3 text-xl font-bold">{t}</h3><p className="mt-2 text-slate-600">{d}</p></div>)}
        </div>
      </section>
    </main>
  );
}
