import { useAppData } from "../context/AppDataContext";
import { ROLES, useAuth } from "../context/AuthContext";

export function Stock() {
  const { outlets, products, stock, setStockQty } = useAppData();
  const { user } = useAuth();
  const readOnly = user?.role === ROLES.GUEST;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          {readOnly ? "Stok per cabang (lihat)" : "Manajemen stok multi outlet"}
        </h2>
        <p className="text-sm text-slate-600">
          {readOnly
            ? "Anda hanya dapat melihat jumlah stok di setiap cabang."
            : "Perbarui jumlah per SKU dan cabang. Untuk transfer antar cabang gunakan menu Distribusi."}
        </p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th className="sticky left-0 z-10 bg-slate-50 px-3 py-3">Produk</th>
              {outlets.map((o) => (
                <th key={o.id} className="min-w-[120px] px-3 py-3">
                  {o.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="sticky left-0 z-10 bg-white px-3 py-2 font-medium text-slate-900 shadow-[1px_0_0_#f1f5f9]">
                  <span className="block max-w-[200px] truncate">{p.name}</span>
                  <span className="text-xs font-normal text-slate-500">
                    {p.sku}
                  </span>
                </td>
                {outlets.map((o) => {
                  const q = stock[p.id]?.[o.id] ?? 0;
                  return (
                    <td key={o.id} className="px-2 py-1.5 align-middle">
                      {readOnly ? (
                        <span className="inline-block min-w-[72px] rounded-lg border border-transparent px-2 py-1.5 text-sm tabular-nums text-slate-800">
                          {q.toLocaleString("id-ID")}
                        </span>
                      ) : (
                        <input
                          type="number"
                          min="0"
                          className="w-full min-w-[72px] rounded-lg border border-slate-200 px-2 py-1.5 text-sm tabular-nums outline-none focus:border-brand-500"
                          value={q}
                          onChange={(e) =>
                            setStockQty(p.id, o.id, Number(e.target.value) || 0)
                          }
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
