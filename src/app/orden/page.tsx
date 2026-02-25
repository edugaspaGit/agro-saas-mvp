"use client";

import Link from "next/link";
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
  const [message, setMessage] = useState("");

  const [clientId, setClientId] = useState(0);
  const [laborId, setLaborId] = useState(0);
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

  const selectedLots = useMemo(
    () => lotRows.filter((l) => l.lotId > 0 && l.hasTaskHa > 0).length,
    [lotRows],
  );
  const selectedProducts = useMemo(
    () => productRows.filter((p) => p.productId > 0 && p.dose > 0).length,
    [productRows],
  );

  if (loading || !catalogs) {
    return (
      <main className="shell">
        <section className="panel p-8">
          <p className="text-sm text-[var(--muted)]">Cargando catalogos...</p>
        </section>
      </main>
    );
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
    <main className="shell">
      <header className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="section-title">Operacion</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
              Orden de Trabajo
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Carga de orden, validacion operativa y registro historico.
            </p>
          </div>
          <div className="flex gap-2">
            <Link className="btn-ghost" href="/">
              Inicio
            </Link>
            <Link className="btn-muted" href="/registros">
              Ver Registros
            </Link>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Cliente activo</p>
            <p className="mt-1 text-sm font-semibold text-white">
              {catalogs.clients.find((c) => c.id === clientId)?.name ?? "-"}
            </p>
          </article>
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Lotes listos</p>
            <p className="mt-1 text-xl font-semibold value-accent">{selectedLots}</p>
          </article>
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Productos listos</p>
            <p className="mt-1 text-xl font-semibold value-good">{selectedProducts}</p>
          </article>
          <article className="kpi">
            <p className="text-xs text-[var(--muted)]">Estado</p>
            <p className="mt-1 text-sm font-semibold value-warn">
              {submitting ? "Guardando..." : "Edicion"}
            </p>
          </article>
        </div>
      </header>

      <section className="panel mt-6 p-5">
        <p className="section-title">Cabecera</p>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <label className="grid gap-1">
            <span className="field-label">Cliente</span>
            <select
              className="ui-select"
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
          <label className="grid gap-1">
            <span className="field-label">Labor</span>
            <select
              className="ui-select"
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
          <label className="grid gap-1">
            <span className="field-label">Contratista</span>
            <input
              className="ui-input"
              value={contractor}
              onChange={(e) => setContractor(e.target.value)}
            />
          </label>
          <label className="grid gap-1">
            <span className="field-label">Momento</span>
            <input
              className="ui-input"
              value={moment}
              onChange={(e) => setMoment(e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="panel mt-6 p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="section-title">Lotes</p>
          <button
            className="btn-ghost"
            onClick={() => setLotRows((prev) => [...prev, { lotId: 0, hasTaskHa: 0 }])}
            type="button"
          >
            + Agregar lote
          </button>
        </div>
        <div className="mt-3 grid gap-3">
          {lotRows.map((row, idx) => (
            <div
              key={idx}
              className="grid gap-2 rounded-xl border border-[#1b2344] bg-[#080d18] p-3 md:grid-cols-[2fr_1fr_auto]"
            >
              <select
                className="ui-select"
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
                className="ui-input"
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
                className="btn-ghost"
                onClick={() => setLotRows((prev) => prev.filter((_, i) => i !== idx))}
                type="button"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="panel mt-6 p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="section-title">Productos</p>
          <button
            className="btn-ghost"
            onClick={() =>
              setProductRows((prev) => [...prev, { productId: 0, dose: 0 }].slice(0, 6))
            }
            type="button"
          >
            + Agregar producto
          </button>
        </div>
        <div className="mt-3 grid gap-3">
          {productRows.map((row, idx) => {
            const selectedProduct = catalogs.products.find((p) => p.id === row.productId);
            const hasDoseRule =
              selectedProduct &&
              (selectedProduct.minDose !== null || selectedProduct.maxDose !== null);
            return (
              <div
                key={idx}
                className="grid gap-2 rounded-xl border border-[#1b2344] bg-[#080d18] p-3 md:grid-cols-[2fr_1fr_auto]"
              >
                <div className="grid gap-1">
                  <select
                    className="ui-select"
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
                  {hasDoseRule && (
                    <p className="text-xs text-[var(--muted)]">
                      Min: {selectedProduct?.minDose ?? "-"} | Max: {selectedProduct?.maxDose ?? "-"}
                    </p>
                  )}
                </div>
                <input
                  className="ui-input"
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
                  className="btn-ghost"
                  onClick={() => setProductRows((prev) => prev.filter((_, i) => i !== idx))}
                  type="button"
                >
                  Eliminar
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel mt-6 p-5">
        <p className="section-title">Observaciones</p>
        <textarea
          className="ui-textarea mt-3"
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
        />
      </section>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          className="btn-primary disabled:opacity-50"
          onClick={submitOrder}
          disabled={submitting}
          type="button"
        >
          {submitting ? "Guardando..." : "Submit + Register"}
        </button>
        <Link className="btn-muted" href="/registros">
          Ver Registros
        </Link>
      </div>

      {message && (
        <p className="panel mt-4 border px-4 py-3 text-sm text-[#d8e0ff]">{message}</p>
      )}
    </main>
  );
}
