export default function Home() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-semibold">Agro Orden SaaS (MVP)</h1>
      <p className="mt-2 text-gray-600">
        Primer corte funcional para reemplazar el flujo del Excel.
      </p>
      <div className="mt-6 flex gap-3">
        <a className="rounded bg-black px-4 py-2 text-white" href="/orden">
          Ir a Orden
        </a>
        <a className="rounded border px-4 py-2" href="/registros">
          Ver Registros
        </a>
      </div>
    </main>
  );
}
