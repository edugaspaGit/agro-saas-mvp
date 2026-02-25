import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { buildPdfName } from "@/lib/work-order";

const payloadSchema = z.object({
  clientId: z.number().int().positive(),
  laborId: z.number().int().positive(),
  contractor: z.string().trim().min(1),
  moment: z.string().trim().min(1),
  lots: z
    .array(
      z.object({
        lotId: z.number().int().positive(),
        hasTaskHa: z.number().positive(),
      }),
    )
    .min(1),
  products: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        dose: z.number().positive(),
      }),
    )
    .min(1)
    .max(6),
  observations: z.string().trim().optional(),
  orderDate: z.string().datetime().optional(),
});

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = payloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid payload", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const orderDate = data.orderDate ? new Date(data.orderDate) : new Date();

  const [client, labor] = await Promise.all([
    prisma.client.findUnique({ where: { id: data.clientId } }),
    prisma.labor.findUnique({ where: { id: data.laborId } }),
  ]);

  if (!client || !labor) {
    return NextResponse.json(
      { error: "Client or labor not found" },
      { status: 404 },
    );
  }

  const lots = await prisma.lot.findMany({
    where: { id: { in: data.lots.map((x) => x.lotId) } },
  });
  if (lots.length !== data.lots.length) {
    return NextResponse.json({ error: "Lot not found" }, { status: 404 });
  }

  const productIds = data.products.map((p) => p.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });
  if (products.length !== data.products.length) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  // Per-client sequence, same intent as Excel T2 formula.
  const lastOrder = await prisma.workOrder.findFirst({
    where: { clientId: data.clientId },
    orderBy: { orderNumber: "desc" },
  });
  const nextOrderNumber = (lastOrder?.orderNumber ?? 0) + 1;

  const lotLabels = lots.map((l) => `${l.establishment}(${l.lotName})`);
  const pdfName = buildPdfName({
    client: client.name,
    orderNumber: nextOrderNumber,
    laborAbbrev: labor.abbreviation,
    lotLabels,
    orderDate,
  });

  const created = await prisma.workOrder.create({
    data: {
      clientId: client.id,
      laborId: labor.id,
      contractor: data.contractor,
      orderDate,
      observations: data.observations,
      orderNumber: nextOrderNumber,
      pdfName,
      lines: {
        create: data.lots.map((lotInput) => {
          const lot = lots.find((l) => l.id === lotInput.lotId)!;
          return {
            lotId: lot.id,
            moment: data.moment,
            crop: lot.cropCurrent,
            hasHa: lot.surfaceHa,
            hasTaskHa: lotInput.hasTaskHa,
            products: {
              create: data.products.map((p, idx) => {
                const product = products.find((x) => x.id === p.productId)!;
                return {
                  productId: product.id,
                  slotIndex: idx + 1,
                  dose: p.dose,
                  totalQuantity: Number((p.dose * lotInput.hasTaskHa).toFixed(4)),
                  unitSnapshot: product.unit,
                };
              }),
            },
          };
        }),
      },
    },
    include: {
      client: true,
      labor: true,
      lines: { include: { lot: true, products: { include: { product: true } } } },
    },
  });

  return NextResponse.json({ ok: true, workOrder: created });
}
