import { useEffect, useMemo, useState } from "react";
import { useAppData } from "../context/AppDataContext";
import { ROLES, useAuth } from "../context/AuthContext";
import { formatDateTime, formatIdr } from "../lib/format";

export function Transactions() {
  const { user } = useAuth();
  const { outlets, products, transactions, addTransaction } = useAppData();
  const lockedOutlet =
    user?.role === ROLES.KARYAWAN && user?.outletId ? user.outletId : null;

  const [outletId, setOutletId] = useState(
    () => lockedOutlet ?? outlets[0]?.id ?? ""
  );
  const [customer, setCustomer] = useState("");
  const [payment, setPayment] = useState("Tunai");
  const [lines, setLines] = useState([
    { productId: products[0]?.id ?? "", qty: 1 },
  ]);

  const productById = useMemo(
      () => Object.fromEntries(products.map((p) => [p.id, p])),
      [products]
    );

  useEffect(() => {
    if (lockedOutlet) setOutletId(lockedOutlet);
  }, [lockedOutlet]);

  const visibleTransactions = useMemo(() => {
    if (lockedOutlet) {
      return transactions.filter((t) => t.outletId === lockedOutlet);
    }
    return transactions;
  }, [transactions, lockedOutlet]);

  function addLine() {
    setLines((L) => [...L, { productId: products[0]?.id ?? "", qty: 1 }]);
  }

  function updateLine(i, patch) {
    setLines((L) => L.map((row, j) => (j === i ? { ...row, ...patch } : row)));
  }

  function removeLine(i) {
    setLines((L) => L.filter((_, j) => j !== i));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!outletId) return;
    const items = lines
      .filter((l) => l.productId && l.qty > 0)
      .map((l) => {
        const p = productById[l.productId];
        return {
          productId: l.productId,
          qty: Number(l.qty),
          price: p?.price ?? 0,
        };
      });
    if (!items.length) return;
    addTransaction({
      outletId,
      items,
      payment,
      customer: customer.trim() || "Walk-in",
    });
    setCustomer("");
    setLines([{ productId: products[0]?.id ?? "", qty: 1 }]);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Transaksi penjualan
        </h2>
        <p className="text-sm text-slate-600">
          {lockedOutlet
            ? `Catat penjualan untuk outlet Anda; stok otomatis berkurang.`
            : "Catat penjualan per outlet; stok otomatis berkurang."}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <h3 className="text-sm font-semibold text-slate-800">Nota baru</h3>
          <div className="mt-4 grid gap-3">
            <label className="block text-xs font-medium text-slate-600">
              Outlet
              <select
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500 disabled:bg-slate-100 disabled:text-slate-900"
                value={outletId}
                onChange={(e) => setOutletId(e.target.value)}
                disabled={!!lockedOutlet}
              >
                {outlets.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
              {lockedOutlet && (
                <p className="mt-1 text-xs text-slate-500">
                  Outlet terkunci sesuai akun karyawan.
                </p>
              )}
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Pelanggan
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="Opsional"
              />
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Pembayaran
              <select
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={payment}
                onChange={(e) => setPayment(e.target.value)}
              >
                <option>Tunai</option>
                <option>QRIS</option>
                <option>Transfer</option>
                <option>Kartu</option>
              </select>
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
                  <label className="min-w-[140px] flex-1 text-xs font-medium text-slate-600">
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
                          {p.name} — {formatIdr(p.price)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="w-20 text-xs font-medium text-slate-600">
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

          <button
            type="submit"
            className="mt-4 w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Simpan transaksi
          </button>
        </form>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-800">
              Riwayat transaksi
              {lockedOutlet && (
                <span className="ml-2 font-normal text-slate-500">
                  (outlet Anda)
                </span>
              )}
            </h3>
          </div>
          <div className="max-h-[560px] overflow-y-auto divide-y divide-slate-100">
            {visibleTransactions.map((t) => {
              const outlet = outlets.find((o) => o.id === t.outletId);
              return (
                <div key={t.id} className="px-4 py-3 text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="font-semibold text-slate-900">
                      {formatIdr(t.total)}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDateTime(t.date)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    {outlet?.name ?? t.outletId} · {t.payment} · {t.customer}
                  </p>
                  <ul className="mt-1 text-xs text-slate-600">
                    {t.items.map((it, idx) => {
                      const p = productById[it.productId];
                      return (
                        <li key={idx}>
                          {p?.name ?? it.productId} × {it.qty} @{" "}
                          {formatIdr(it.price)}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
