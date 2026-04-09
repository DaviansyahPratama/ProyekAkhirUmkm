import { useMemo, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  MapPin,
  ShoppingCart,
  Boxes,
  Truck,
  FileBarChart,
  Wallet,
  Menu,
  X,
  LogOut,
} from "./Icons";
import { canAccessPath, useAuth } from "../context/AuthContext";

const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/produk", label: "Produk", icon: Package },
  { to: "/outlet", label: "Outlet & Peta", icon: MapPin },
  { to: "/transaksi", label: "Transaksi", icon: ShoppingCart },
  { to: "/stok", label: "Stok Multi Outlet", icon: Boxes },
  { to: "/distribusi", label: "Distribusi", icon: Truck },
  { to: "/laporan", label: "Laporan Otomatis", icon: FileBarChart },
  { to: "/keuangan", label: "Keuangan", icon: Wallet },
];

export function Layout() {
  const [open, setOpen] = useState(false);
  const { user, logout, roleLabel } = useAuth();
  const navigate = useNavigate();

  const visibleNav = useMemo(() => {
    if (!user) return [];
    return nav.filter((item) => canAccessPath(user.role, item.to));
  }, [user]);

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex min-h-screen font-sans">
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white shadow-sm transition-transform lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center gap-2 border-b border-slate-100 px-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
            RS
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900">Rengginang Sabit</p>
            <p className="truncate text-xs text-slate-500">
              {user?.displayName ?? roleLabel}
            </p>
          </div>
        </div>
        <nav className="flex flex-col gap-0.5 p-3">
          {visibleNav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              <Icon className="h-5 w-5 shrink-0 opacity-80" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-100 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          >
            <LogOut className="h-5 w-5 shrink-0 opacity-80" />
            Keluar
          </button>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          aria-label="Tutup menu"
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="flex flex-1 flex-col lg:pl-0">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          <h1 className="text-sm font-semibold text-slate-800 sm:text-base">
            Panel Rengginang Sabit
          </h1>
          <div className="flex items-center gap-2 text-xs text-slate-600 sm:text-sm">
            <span className="rounded-full bg-brand-50 px-2 py-0.5 font-medium text-brand-800">
              {roleLabel}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="hidden text-brand-600 hover:underline sm:inline"
            >
              Keluar
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
