import { AuditForm } from "@/components/AuditForm";

export default function Home() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-3xl px-4 py-4 flex items-center justify-between">
          <span className="font-bold text-white tracking-tight">
            Credex <span className="text-emerald-400">AI Audit</span>
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-12">
        <section className="text-center mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
            Stop overpaying for AI
          </h1>
          <p className="mt-4 text-lg text-slate-400 max-w-xl mx-auto">
            Free 2-minute audit of your Cursor, Copilot, Claude, ChatGPT &amp; more — with defensible savings math.
          </p>
        </section>

        <AuditForm />

        <section className="mt-16 grid sm:grid-cols-3 gap-6 text-center text-sm text-slate-500">
          <div>
            <p className="text-2xl font-bold text-white">8+</p>
            <p>Tools supported</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-white">Rules</p>
            <p>Not vibes — retail pricing</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-white">Share</p>
            <p>Viral audit links</p>
          </div>
        </section>
      </div>
    </main>
  );
}
