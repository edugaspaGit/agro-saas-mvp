import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.workOrderProduct.deleteMany();
  await prisma.workOrderLine.deleteMany();
  await prisma.workOrder.deleteMany();
  await prisma.product.deleteMany();
  await prisma.lot.deleteMany();
  await prisma.labor.deleteMany();
  await prisma.client.deleteMany();

  const refugio = await prisma.client.create({
    data: { name: "AGROPECUARIA_EL_REFUGIO" },
  });
  const fye = await prisma.client.create({ data: { name: "FYE" } });

  await prisma.lot.createMany({
    data: [
      {
        code: "REF - LOC MON1",
        clientId: refugio.id,
        establishment: "LOCATELLI",
        lotName: "MONTE 1",
        surfaceHa: 22.6,
        cropCurrent: "PASTURA",
      },
      {
        code: "REF - LOC MON2",
        clientId: refugio.id,
        establishment: "LOCATELLI",
        lotName: "MONTE 2",
        surfaceHa: 15.5,
        cropCurrent: "RYE GRASS",
      },
      {
        code: "FYE - NIRO 1",
        clientId: fye.id,
        establishment: "NIRO",
        lotName: "1",
        surfaceHa: 148.6,
        cropCurrent: "SOJA",
      },
    ],
  });

  await prisma.labor.createMany({
    data: [
      { name: "PULV TERRESTRE BARBECHO", abbreviation: "PULV-TE" },
      { name: "PULV TERRESTRE PRE-EMERGENCIA", abbreviation: "PULV-TE" },
      { name: "PULV TERRESTRE POSTEMERGENCIA", abbreviation: "PULV-TE" },
    ],
  });

  await prisma.product.createMany({
    data: [
      {
        name: "Preside (Flumetsulan 12%) (3 SC)",
        unit: "Lt",
        minDose: 0.5,
        maxDose: 0.5,
        unitCost: 0,
      },
      {
        name: "24DB (76% e.a.) (9 EC)",
        unit: "Lt",
        minDose: null,
        maxDose: null,
        unitCost: null,
      },
      {
        name: "Coadyuvante Siliconado (11)",
        unit: "cm3",
        minDose: 30,
        maxDose: 30,
        unitCost: 0.036,
      },
    ],
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
