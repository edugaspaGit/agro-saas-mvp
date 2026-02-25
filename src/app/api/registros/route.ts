import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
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

  const registros = orders.flatMap((order) =>
    order.lines.map((line) => ({
      orderId: order.id,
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
        slot: p.slotIndex,
        name: p.product.name,
        dose: p.dose,
        unit: p.unitSnapshot,
        total: p.totalQuantity,
      })),
    })),
  );

  return NextResponse.json({ registros });
}
