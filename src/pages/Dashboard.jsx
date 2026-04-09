import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { StatCard } from "../components/StatCard";
import { useAppData } from "../context/AppDataContext";
import { formatIdr } from "../lib/format";

export function Dashboard() {
  const { outlets, products, stock, transactions } = useAppData();

  const { totalSales, salesByOutlet, totalStockUnits, lowStockCount } =
    useMemo(() => {
      const totalSales = transactions.reduce((s, t) => s + t.total, 0);
      const byOutlet = {};
      outlets.forEach((o) => {
        byOutlet[o.id] = { name: o.name, total: 0 };
      });
      transactions.forEach((t) => {
        if (byOutlet[t.outletId]) byOutlet[t.outletId].total += t.total;
      });
      const salesByOutlet = Object.values(byOutlet).map((x) => ({
        name: x.name.split(" ").slice(-1)[0] || x.name,
        total: x.total,
      }));

      let units = 0;
      let low = 0;
      const threshold = 30;
      products.forEach((p) => {
        const row = stock[p.id] || {};
        outlets.forEach((o) => {
          const q = row[o.id] ?? 0;
          units += q;
          if (q > 0 && q < threshold) low += 1;
        });
      });

      return {
        totalSales,
        salesByOutlet,
        totalStockUnits: units,
        lowStockCount: low,
      };
    }, [outlets, products, stock, transactions]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Dashboard</h2>
        <p className="text-sm text-slate-600">
          Ringkasan penjualan dan stok seluruh outlet.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total omset (sample)"
          value={formatIdr(totalSales)}
          hint="Dari semua transaksi tercatat"
        />
        <StatCard
          title="Transaksi"
          value={transactions.length}
          hint="Jumlah nota"
        />
        <StatCard
          title="Total unit stok"
          value={totalStockUnits.toLocaleString("id-ID")}
          hint="Akumulasi semua cabang"
        />
        <StatCard
          title="SKU di bawah ambang"
          value={lowStockCount}
          hint="< 30 unit per sel outlet"
          trend={lowStockCount > 0 ? "down" : undefined}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-3">
          <h3 className="text-sm font-semibold text-slate-800">
            Penjualan per outlet
          </h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesByOutlet} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip
                  formatter={(v) => [formatIdr(v), "Omset"]}
                  contentStyle={{ borderRadius: 8, border: "1px solid #e2e8f0" }}
                />
                <Bar dataKey="total" fill="#0d9488" radius={[6, 6, 0, 0]} name="Omset" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
          <h3 className="text-sm font-semibold text-slate-800">Aksi cepat</h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link
                className="block rounded-lg border border-slate-200 px-3 py-2.5 font-medium text-brand-700 hover:bg-brand-50"
                to="/transaksi"
              >
                + Catat penjualan
              </Link>
            </li>
            <li>
              <Link
                className="block rounded-lg border border-slate-200 px-3 py-2.5 font-medium text-brand-700 hover:bg-brand-50"
                to="/distribusi"
              >
                Kirim stok antar outlet
              </Link>
            </li>
            <li>
              <Link
                className="block rounded-lg border border-slate-200 px-3 py-2.5 font-medium text-brand-700 hover:bg-brand-50"
                to="/laporan"
              >
                Lihat laporan otomatis
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
