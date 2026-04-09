import { useMemo, useState } from "react";
import { useAppData } from "../context/AppDataContext";
import { formatDateOnly } from "../lib/format";

export function Distribution() {
  const { outlets, products, distributions, addDistribution, updateDistributionStatus } =
    useAppData();
  const [fromId, setFromId] = useState(outlets[0]?.id ?? "");
  const [toId, setToId] = useState(outlets[1]?.id ?? outlets[0]?.id ?? "");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [applyStock, setApplyStock] = useState(true);
  const [lines, setLines] = useState([
    { productId: products[0]?.id ?? "", qty: 1 },
  ]);

  const name = useMemo(
    () => Object.fromEntries(outlets.map((o) => [o.id, o.name])),
    [outlets]
  );

  function addLine() {
    setLines((L) => [...L, { productId: products[0]?.id ?? "", qty: 1 }]);
  }

  function updateLine(i, patch) {
    setLines((L) => L.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  }

  function removeLine(i) {
    setLines((L) => L.filter((_, j) => j !== i));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!fromId || !toId || fromId === toId) {
      alert("Pilih asal dan tujuan yang berbeda.");
      return;
    }
    const items = lines
      .filter((l) => l.productId && Number(l.qty) > 0)
      .map((l) => ({ productId: l.productId, qty: Number(l.qty) }));
    if (!items.length) return;
    addDistribution({
      fromOutletId: fromId,
      toOutletId: toId,
      date,
      items,
      note,
      status: applyStock ? "Selesai" : "Dalam pengiriman",
      applyStock,
    });
    setNote("");
    setLines([{ productId: products[0]?.id ?? "", qty: 1 }]);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Distribusi barang</h2>
        <p className="text-sm text-slate-600">
          Kirim stok dari gudang/cabang sumber ke cabang tujuan. Opsional: langsung
          mutasi stok saat status selesai.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <h3 className="text-sm font-semibold text-slate-800">Surat jalan baru</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block text-xs font-medium text-slate-600">
              Dari
              <select
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
              >
                {outlets.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Ke
              <select
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={toId}
                onChange={(e) => setToId(e.target.value)}
              >
                {outlets.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600 sm:col-span-2">
              Tanggal
              <input
                type="date"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
              <input
                type="checkbox"
                checked={applyStock}
                onChange={(e) => setApplyStock(e.target.checked)}
                className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              Terapkan mutasi stok (kurangi sumber, tambah tujuan)
            </label>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Item</span>
              <button
                type="button"
                onClick={addLine}
                className="text-xs font-medium text-brand-600 hover:underline"
              >
                + Baris
              </button>
            </div>
            <div className="space-y-2">
              {lines.map((line, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-end gap-2 rounded-lg bg-slate-50 p-2"
                >
                  <label className="min-w-[160px] flex-1 text-xs font-medium text-slate-600">
                    Produk
                    <select
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm"
                      value={line.productId}
                      onChange={(e) =>
                        updateLine(i, { productId: e.target.value })
                      }
                    >
                      {products.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="w-24 text-xs font-medium text-slate-600">
                    Qty
                    <input
                      type="number"
                      min="1"
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm"
                      value={line.qty}
                      onChange={(e) =>
                        updateLine(i, { qty: e.target.value })
                      }
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => removeLine(i)}
                    className="mb-0.5 text-xs text-rose-600 hover:underline disabled:opacity-40"
                    disabled={lines.length <= 1}
                  >
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </div>

          <label className="mt-4 block text-xs font-medium text-slate-600">
            Catatan
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Opsional"
            />
          </label>

          <button
            type="submit"
            className="mt-4 w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Buat distribusi
          </button>
        </form>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-800">Riwayat</h3>
          </div>
          <ul className="max-h-[640px] divide-y divide-slate-100 overflow-y-auto text-sm">
            {distributions.map((d) => (
              <li key={d.id} className="px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium text-slate-900">
                    {name[d.fromOutletId]} → {name[d.toOutletId]}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      d.status === "Selesai"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {formatDateOnly(d.date)}
                  {d.note ? ` · ${d.note}` : ""}
                </p>
                <ul className="mt-1 text-xs text-slate-600">
                  {d.items.map((it, idx) => {
                    const p = products.find((x) => x.id === it.productId);
                    return (
                      <li key={idx}>
                        {p?.name ?? it.productId} × {it.qty}
                      </li>
                    );
                  })}
                </ul>
                {d.status !== "Selesai" && (
                  <button
                    type="button"
                    className="mt-2 text-xs font-medium text-brand-600 hover:underline"
                    onClick={() =>
                      updateDistributionStatus(d.id, "Selesai")
                    }
                  >
                    Tandai selesai
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
