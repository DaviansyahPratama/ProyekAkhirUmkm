import { useMemo } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { useAppData } from "../context/AppDataContext";
import { formatIdr } from "../lib/format";

const COLORS = ["#0d9488", "#6366f1", "#f59e0b", "#ec4899", "#14b8a6", "#8b5cf6"];

export function Reports() {
  const {
    outlets,
    products,
    stock,
    transactions,
    distributions,
    reportGeneratedAt,
    refreshReports,
  } = useAppData();

  const summary = useMemo(() => {
    const totalSales = transactions.reduce((s, t) => s + t.total, 0);
    const countTx = transactions.length;
    const avgTicket = countTx ? Math.round(totalSales / countTx) : 0;

    const productRevenue = {};
    transactions.forEach((t) => {
      t.items.forEach((it) => {
        productRevenue[it.productId] =
          (productRevenue[it.productId] ?? 0) + it.price * it.qty;
      });
    });
    const pieData = Object.entries(productRevenue).map(([id, value]) => {
      const p = products.find((x) => x.id === id);
      return { name: p?.name ?? id, value };
    });

    let stockVal = 0;
    products.forEach((p) => {
      const row = stock[p.id] || {};
      let units = 0;
      outlets.forEach((o) => {
        units += row[o.id] ?? 0;
      });
      stockVal += units * (p.cost || 0);
    });

    const distOpen = distributions.filter((d) => d.status !== "Selesai").length;

    return {
      totalSales,
      countTx,
      avgTicket,
      pieData,
      stockVal,
      distOpen,
    };
  }, [outlets, products, stock, transactions, distributions]);

  function downloadJson() {
    const blob = new Blob(
      [
        JSON.stringify(
          {
            generatedAt: reportGeneratedAt.toISOString(),
            summary: {
              totalSales: summary.totalSales,
              transactionCount: summary.countTx,
              avgTicket: summary.avgTicket,
              inventoryValueAtCost: summary.stockVal,
              openDistributions: summary.distOpen,
            },
            transactions,
          },
          null,
          2
        ),
      ],
      { type: "application/json" }
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `laporan-rengginang-sabit-${reportGeneratedAt.toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Laporan otomatis
          </h2>
          <p className="text-sm text-slate-600">
            Agregasi dari transaksi, stok, dan distribusi. Klik &quot;Segarkan
            laporan&quot; untuk menandai waktu generate terbaru.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Terakhir dihitung:{" "}
            <strong>
              {reportGeneratedAt.toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "medium",
              })}
            </strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={refreshReports}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            Segarkan laporan
          </button>
          <button
            type="button"
            onClick={downloadJson}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Unduh JSON
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">Omset</p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
            {formatIdr(summary.totalSales)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">
            Jumlah transaksi
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
            {summary.countTx}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">
            Rata-rata nota
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
            {formatIdr(summary.avgTicket)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">
            Nilai stok (× HPP)
          </p>
          <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
            {formatIdr(summary.stockVal)}
          </p>
          <p className="mt-1 text-xs text-amber-700">
            {summary.distOpen} pengiriman belum selesai
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-800">
          Proporsi pendapatan per produk
        </h3>
        <div className="mt-4 h-80">
          {summary.pieData.length === 0 ? (
            <p className="flex h-full items-center justify-center text-sm text-slate-500">
              Belum ada data penjualan per produk.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary.pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {summary.pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatIdr(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
