"use client";

import { useEffect, useMemo, useState } from "react";

type CatalogClient = { id: number; name: string };
type CatalogLabor = { id: number; name: string; abbreviation: string };
type CatalogProduct = {
  id: number;
  name: string;
  unit: string;
  minDose: number | null;
  maxDose: number | null;
};
type CatalogLot = {
  id: number;
  code: string;
  establishment: string;
  lotName: string;
  surfaceHa: number;
  cropCurrent: string;
  client: { id: number; name: string };
};

type BootstrapResponse = {
  clients: CatalogClient[];
  labors: CatalogLabor[];
  products: CatalogProduct[];
  lots: CatalogLot[];
};

type LotInput = { lotId: number; hasTaskHa: number };
type ProductInput = { productId: number; dose: number };

export default function OrdenPage() {
  const [catalogs, setCatalogs] = useState<BootstrapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string>("");

  const [clientId, setClientId] = useState<number>(0);
  const [laborId, setLaborId] = useState<number>(0);
  const [contractor, setContractor] = useState("PROPIO");
  const [moment, setMoment] = useState("PRESIEMBRA");
  const [observations, setObservations] = useState("");
  const [lotRows, setLotRows] = useState<LotInput[]>([{ lotId: 0, hasTaskHa: 0 }]);
  const [productRows, setProductRows] = useState<ProductInput[]>([
    { productId: 0, dose: 0 },
  ]);

  useEffect(() => {
    fetch("/api/bootstrap")
      .then((r) => r.json())
      .then((data: BootstrapResponse) => {
        setCatalogs(data);
        if (data.clients[0]) setClientId(data.clients[0].id);
        if (data.labors[0]) setLaborId(data.labors[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const clientLots = useMemo(() => {
    if (!catalogs) return [];
    return catalogs.lots.filter((l) => l.client.id === clientId);
  }, [catalogs, clientId]);

  if (loading || !catalogs) {
    return <main className="p-8">Loading...</main>;
  }

  async function submitOrder() {
    setMessage("");
    setSubmitting(true);
    try {
      const payload = {
        clientId,
        laborId,
        contractor,
        moment,
        observations,
        lots: lotRows.filter((l) => l.lotId > 0 && l.hasTaskHa > 0),
        products: productRows.filter((p) => p.productId > 0 && p.dose > 0),
      };
      const res = await fetch("/api/work-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setMessage(`Error: ${json.error ?? "No se pudo guardar"}`);
        return;
      }
      setMessage(
        `Orden creada: N° ${json.workOrder.orderNumber} | PDF: ${json.workOrder.pdfName}`,
      );
    } catch {
      setMessage("Error de red al guardar la orden.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="text-2xl font-semibold">Orden de Trabajo</h1>
      <p className="mt-1 text-sm text-gray-600">
        MVP SaaS para reemplazar el flujo de Excel.
      </p>

      <section className="mt-6 grid gap-4 rounded border p-4 md:grid-cols-2">
        <label className="grid gap-1 text-sm">
          Cliente
          <select
            className="rounded border p-2"
            value={clientId}
            onChange={(e) => setClientId(Number(e.target.value))}
          >
            {catalogs.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Labor
          <select
            className="rounded border p-2"
            value={laborId}
            onChange={(e) => setLaborId(Number(e.target.value))}
          >
            {catalogs.labors.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Contratista
          <input
            className="rounded border p-2"
            value={contractor}
            onChange={(e) => setContractor(e.target.value)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          Momento
          <input
            className="rounded border p-2"
            value={moment}
            onChange={(e) => setMoment(e.target.value)}
          />
        </label>
      </section>

      <section className="mt-6 rounded border p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Lotes</h2>
          <button
            className="rounded border px-3 py-1 text-sm"
            onClick={() => setLotRows((prev) => [...prev, { lotId: 0, hasTaskHa: 0 }])}
            type="button"
          >
            + Lote
          </button>
        </div>
        <div className="mt-3 grid gap-3">
          {lotRows.map((row, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 md:grid-cols-3">
              <select
                className="rounded border p-2"
                value={row.lotId}
                onChange={(e) => {
                  const lotId = Number(e.target.value);
                  setLotRows((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, lotId } : x)),
                  );
                }}
              >
                <option value={0}>Seleccionar lote</option>
                {clientLots.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.code} | {l.establishment} | {l.lotName} ({l.surfaceHa} ha)
                  </option>
                ))}
              </select>
              <input
                className="rounded border p-2"
                type="number"
                step="0.01"
                placeholder="Has tarea"
                value={row.hasTaskHa || ""}
                onChange={(e) => {
                  const hasTaskHa = Number(e.target.value);
                  setLotRows((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, hasTaskHa } : x)),
                  );
                }}
              />
              <button
                className="rounded border px-3 py-2 text-sm md:justify-self-start"
                onClick={() => setLotRows((prev) => prev.filter((_, i) => i !== idx))}
                type="button"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded border p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-medium">Productos</h2>
          <button
            className="rounded border px-3 py-1 text-sm"
            onClick={() =>
              setProductRows((prev) => [...prev, { productId: 0, dose: 0 }].slice(0, 6))
            }
            type="button"
          >
            + Producto
          </button>
        </div>
        <div className="mt-3 grid gap-3">
          {productRows.map((row, idx) => (
            <div key={idx} className="grid grid-cols-1 gap-2 md:grid-cols-3">
              <select
                className="rounded border p-2"
                value={row.productId}
                onChange={(e) => {
                  const productId = Number(e.target.value);
                  setProductRows((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, productId } : x)),
                  );
                }}
              >
                <option value={0}>Seleccionar producto</option>
                {catalogs.products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.unit})
                  </option>
                ))}
              </select>
              <input
                className="rounded border p-2"
                type="number"
                step="0.0001"
                placeholder="Dosis"
                value={row.dose || ""}
                onChange={(e) => {
                  const dose = Number(e.target.value);
                  setProductRows((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, dose } : x)),
                  );
                }}
              />
              <button
                className="rounded border px-3 py-2 text-sm md:justify-self-start"
                onClick={() => setProductRows((prev) => prev.filter((_, i) => i !== idx))}
                type="button"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-6 rounded border p-4">
        <label className="grid gap-1 text-sm">
          Observaciones
          <textarea
            className="min-h-24 rounded border p-2"
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
          />
        </label>
      </section>

      <div className="mt-6 flex gap-3">
        <button
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
          onClick={submitOrder}
          disabled={submitting}
          type="button"
        >
          {submitting ? "Guardando..." : "Submit + Register"}
        </button>
        <a className="rounded border px-4 py-2" href="/registros">
          Ver Registros
        </a>
      </div>

      {message && <p className="mt-4 rounded border p-3 text-sm">{message}</p>}
    </main>
  );
}
