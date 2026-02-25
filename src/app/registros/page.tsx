import { prisma } from "@/lib/prisma";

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
      products: line.products.map((p) => `${p.product.name} (${p.dose} ${p.unitSnapshot})`),
    })),
  );

  return (
    <main className="mx-auto max-w-7xl p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Registros</h1>
        <a className="rounded border px-3 py-2 text-sm" href="/orden">
          Nueva Orden
        </a>
      </div>

      <div className="overflow-x-auto rounded border">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 text-left">
            <tr>
              <th className="p-2">N° ORDEN</th>
              <th className="p-2">FECHA</th>
              <th className="p-2">FIRMA COMERCIAL</th>
              <th className="p-2">TAREA</th>
              <th className="p-2">CONTRATISTA</th>
              <th className="p-2">CAMPO</th>
              <th className="p-2">MOMENTO</th>
              <th className="p-2">CULTIVO</th>
              <th className="p-2">LOTE</th>
              <th className="p-2">HAS</th>
              <th className="p-2">HAS TAREA</th>
              <th className="p-2">PRODUCTOS</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={idx} className="border-t align-top">
                <td className="p-2">{row.orderNumber}</td>
                <td className="p-2">{new Date(row.date).toLocaleDateString("es-AR")}</td>
                <td className="p-2">{row.client}</td>
                <td className="p-2">{row.task}</td>
                <td className="p-2">{row.contractor}</td>
                <td className="p-2">{row.field}</td>
                <td className="p-2">{row.moment}</td>
                <td className="p-2">{row.crop}</td>
                <td className="p-2">{row.lot}</td>
                <td className="p-2">{row.has}</td>
                <td className="p-2">{row.hasTask}</td>
                <td className="p-2">{row.products.join(" | ")}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={12} className="p-4 text-center text-gray-500">
                  Sin registros todavía.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
