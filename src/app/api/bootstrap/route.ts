import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const [clients, labors, products, lots] = await Promise.all([
    prisma.client.findMany({ orderBy: { name: "asc" } }),
    prisma.labor.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({ orderBy: { name: "asc" } }),
    prisma.lot.findMany({
      include: { client: true },
      orderBy: { code: "asc" },
    }),
  ]);

  return NextResponse.json({ clients, labors, products, lots });
}
