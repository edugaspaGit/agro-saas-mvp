import Link from "next/link";

export default function Home() {
  return (
    <main className="shell">
      <section className="panel p-8">
        <p className="section-title">Agro SaaS</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">
          Gestion de Ordenes de Trabajo
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">
          Interfaz operativa inspirada en el libro Excel, con flujo de orden,
          registro historico y base de datos de lotes/productos.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Flujo Principal</p>
            <p className="mt-1 text-lg font-semibold text-white">Orden - Registro</p>
          </article>
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Motor</p>
            <p className="mt-1 text-lg font-semibold value-accent">Next.js + Prisma</p>
          </article>
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Base</p>
            <p className="mt-1 text-lg font-semibold value-good">SQLite (MVP)</p>
          </article>
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Estado</p>
            <p className="mt-1 text-lg font-semibold value-warn">Prototipo funcional</p>
          </article>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link className="btn-primary" href="/orden">
            Ir a Orden
          </Link>
          <Link className="btn-muted" href="/registros">
            Ver Registros
          </Link>
        </div>
      </section>
    </main>
  );
}
