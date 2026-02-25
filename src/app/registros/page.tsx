import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function RegistrosPage() {
  const orders = await prisma.workOrder.findMany({
    orderBy: [{ orderDate: "desc" }, { id: "desc" }],
    include: {
      client: true,
      labor: true,
      lines: {
        include: {
          lot: true,
          products: {
            include: { product: true },
            orderBy: { slotIndex: "asc" },
          },
        },
      },
    },
  });

  const rows = orders.flatMap((order) =>
    order.lines.map((line) => ({
      orderNumber: order.orderNumber,
      date: order.orderDate,
      client: order.client.name,
      task: order.labor.name,
      contractor: order.contractor,
      field: line.lot.establishment,
      moment: line.moment,
      crop: line.crop,
      lot: line.lot.lotName,
      has: line.hasHa,
      hasTask: line.hasTaskHa,
      products: line.products.map((p) => ({
        label: p.product.name,
        dose: p.dose,
        unit: p.unitSnapshot,
        total: p.totalQuantity,
      })),
    })),
  );

  return (
    <main className="shell">
      <header className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="section-title">Historico</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">Registros</h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Vista consolidada de ordenes emitidas y sus productos por lote.
            </p>
          </div>
          <div className="flex gap-2">
            <Link className="btn-ghost" href="/">
              Inicio
            </Link>
            <Link className="btn-primary" href="/orden">
              Nueva Orden
            </Link>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Filas</p>
            <p className="mt-1 text-2xl font-semibold text-white">{rows.length}</p>
          </article>
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Ordenes</p>
            <p className="mt-1 text-2xl font-semibold value-accent">{orders.length}</p>
          </article>
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Ultima Fecha</p>
            <p className="mt-1 text-sm font-semibold value-good">
              {orders[0] ? new Date(orders[0].orderDate).toLocaleDateString("es-AR") : "-"}
            </p>
          </article>
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Estado</p>
            <p className="mt-1 text-sm font-semibold value-warn">Sincronizado</p>
          </article>
        </div>
      </header>

      <section className="table-shell mt-6 overflow-x-auto">
        <table className="min-w-[1300px] text-sm">
          <thead className="table-head text-left">
            <tr>
              <th className="p-3">N° ORDEN</th>
              <th className="p-3">FECHA</th>
              <th className="p-3">FIRMA COMERCIAL</th>
              <th className="p-3">TAREA</th>
              <th className="p-3">CONTRATISTA</th>
              <th className="p-3">CAMPO</th>
              <th className="p-3">MOMENTO</th>
              <th className="p-3">CULTIVO</th>
              <th className="p-3">LOTE</th>
              <th className="p-3">HAS</th>
              <th className="p-3">HAS TAREA</th>
              <th className="p-3">PRODUCTOS</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={`${row.orderNumber}-${idx}`} className="table-row align-top">
                <td className="p-3 font-semibold value-accent">{row.orderNumber}</td>
                <td className="p-3 text-[#d0d9f7]">
                  {new Date(row.date).toLocaleDateString("es-AR")}
                </td>
                <td className="p-3 text-white">{row.client}</td>
                <td className="p-3 text-[#d6deff]">{row.task}</td>
                <td className="p-3 text-[#c7cff0]">{row.contractor}</td>
                <td className="p-3 text-[#c7cff0]">{row.field}</td>
                <td className="p-3 text-[#c7cff0]">{row.moment}</td>
                <td className="p-3 text-[#c7cff0]">{row.crop}</td>
                <td className="p-3 text-[#c7cff0]">{row.lot}</td>
                <td className="p-3 text-[#e8edff]">{row.has}</td>
                <td className="p-3 text-[#e8edff]">{row.hasTask}</td>
                <td className="p-3">
                  <div className="grid gap-2">
                    {row.products.map((p, i) => (
                      <div
                        key={`${p.label}-${i}`}
                        className="rounded-md border border-[#1b2344] bg-[#0a1021] px-2 py-1"
                      >
                        <p className="text-xs font-semibold text-[#d9e0ff]">{p.label}</p>
                        <p className="text-xs text-[var(--muted)]">
                          {p.dose} {p.unit} | Total:{" "}
                          <span className="value-good">{p.total}</span>
                        </p>
                      </div>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={12} className="p-8 text-center text-[var(--muted)]">
                  Sin registros todavia.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}
