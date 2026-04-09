import { useMemo, useState } from "react";
import { useAppData } from "../context/AppDataContext";
import { ROLES, useAuth } from "../context/AuthContext";
import { formatDateOnly, formatIdr } from "../lib/format";

export function Finance() {
  const { user } = useAuth();
  const { finance, addFinanceEntry } = useAppData();
  const isKaryawan = user?.role === ROLES.KARYAWAN;
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState(finance.categories[0] ?? "Operasional");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    finance.entries.forEach((e) => {
      if (e.type === "income") income += e.amount;
      else expense += e.amount;
    });
    return { income, expense, balance: income - expense };
  }, [finance.entries]);

  function handleSubmit(e) {
    e.preventDefault();
    const n = Number(amount);
    if (!n || n <= 0) return;
    addFinanceEntry({
      date,
      type,
      category,
      amount: n,
      note: note.trim() || "-",
    });
    setAmount("");
    setNote("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          {isKaryawan ? "Laporan keuangan" : "Manajemen keuangan"}
        </h2>
        <p className="text-sm text-slate-600">
          {isKaryawan
            ? "Catat pemasukan dan pengeluaran untuk dilaporkan ke manajemen."
            : "Buku kas sederhana: pemasukan, pengeluaran, dan saldo bersih."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">Pemasukan</p>
          <p className="mt-1 text-xl font-semibold text-emerald-700 tabular-nums">
            {formatIdr(totals.income)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">Pengeluaran</p>
          <p className="mt-1 text-xl font-semibold text-rose-700 tabular-nums">
            {formatIdr(totals.expense)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-medium uppercase text-slate-500">Saldo</p>
          <p
            className={`mt-1 text-xl font-semibold tabular-nums ${
              totals.balance >= 0 ? "text-slate-900" : "text-rose-700"
            }`}
          >
            {formatIdr(totals.balance)}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <h3 className="text-sm font-semibold text-slate-800">Entri baru</h3>
          <div className="mt-4 grid gap-3">
            <label className="block text-xs font-medium text-slate-600">
              Tipe
              <select
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="income">Pemasukan</option>
                <option value="expense">Pengeluaran</option>
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Kategori
              <select
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {finance.categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Tanggal
              <input
                type="date"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Jumlah (Rp)
              <input
                type="number"
                min="1"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Keterangan
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
          </div>
          <button
            type="submit"
            className="mt-4 w-full rounded-lg bg-brand-600 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            Simpan entri
          </button>
        </form>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <div className="border-b border-slate-100 px-4 py-3">
            <h3 className="text-sm font-semibold text-slate-800">Buku kas</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Tanggal</th>
                  <th className="px-4 py-3">Tipe</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3 text-right">Jumlah</th>
                  <th className="px-4 py-3">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {finance.entries.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                      {formatDateOnly(e.date)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          e.type === "income"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {e.type === "income" ? "Masuk" : "Keluar"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{e.category}</td>
                    <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-900">
                      {formatIdr(e.amount)}
                    </td>
                    <td className="max-w-[200px] truncate px-4 py-3 text-slate-600">
                      {e.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
