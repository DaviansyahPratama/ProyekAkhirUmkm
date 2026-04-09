import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAppData } from "../context/AppDataContext";
import {
  homePathForRole,
  ROLE_LABEL,
  ROLES,
  useAuth,
} from "../context/AuthContext";

export function Login() {
  const { user, login } = useAuth();
  const { outlets } = useAppData();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname;

  const [role, setRole] = useState(ROLES.ADMIN);
  const [displayName, setDisplayName] = useState("");
  const [outletId, setOutletId] = useState(outlets[0]?.id ?? "");

  if (user) {
    const dest =
      from && from !== "/login" ? from : homePathForRole(user.role);
    return <Navigate to={dest} replace />;
  }

  function handleSubmit(e) {
    e.preventDefault();
    login({
      role,
      displayName,
      outletId: role === ROLES.KARYAWAN ? outletId : undefined,
    });
    navigate(homePathForRole(role), { replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4 font-sans">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg sm:p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white">
            RS
          </div>
          <h1 className="text-xl font-semibold text-slate-900">
            Rengginang Sabit
          </h1>
          <p className="mt-1 text-sm text-slate-600">Masuk sesuai peran Anda</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block text-xs font-medium text-slate-600">
            Peran
            <select
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value={ROLES.ADMIN}>{ROLE_LABEL[ROLES.ADMIN]}</option>
              <option value={ROLES.KARYAWAN}>
                {ROLE_LABEL[ROLES.KARYAWAN]}
              </option>
              <option value={ROLES.GUEST}>{ROLE_LABEL[ROLES.GUEST]}</option>
            </select>
          </label>

          <label className="block text-xs font-medium text-slate-600">
            Nama tampilan (opsional)
            <input
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-500"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Contoh: Budi"
            />
          </label>

          {role === ROLES.KARYAWAN && (
            <label className="block text-xs font-medium text-slate-600">
              Outlet bertugas
              <select
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-500"
                value={outletId}
                onChange={(e) => setOutletId(e.target.value)}
                required
              >
                {outlets.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-slate-500">
                Transaksi dicatat untuk outlet ini.
              </p>
            </label>
          )}

          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
            <strong className="text-slate-800">Ringkasan akses:</strong>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>
                <strong>Admin</strong> — semua menu (dashboard, produk, outlet,
                transaksi, stok, distribusi, laporan, keuangan).
              </li>
              <li>
                <strong>Karyawan outlet</strong> — transaksi penjualan &amp;
                laporan keuangan (pengeluaran/pemasukan).
              </li>
              <li>
                <strong>Tamu</strong> — hanya melihat stok per cabang (baca
                saja).
              </li>
            </ul>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Masuk
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-500">
          Demo lokal — tanpa server; sesi disimpan di tab browser ini.
        </p>
      </div>
    </div>
  );
}
