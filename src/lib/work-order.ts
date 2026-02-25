type BuildPdfNameArgs = {
  client: string;
  orderNumber: number;
  laborAbbrev: string;
  lotLabels: string[];
  orderDate: Date;
};

export function buildPdfName(args: BuildPdfNameArgs): string {
  const date = args.orderDate.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
  });
  const lots = args.lotLabels.filter(Boolean).join("_");
  return `${args.client}_ORDEN_${args.orderNumber}_${lots}_${args.laborAbbrev}_${date}`.replace(
    /\s+/g,
    "_",
  );
}
