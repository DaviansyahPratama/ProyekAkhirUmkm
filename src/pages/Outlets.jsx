import { useState } from "react";
import { OutletMap } from "../components/OutletMap";
import { useAppData } from "../context/AppDataContext";

export function Outlets() {
  const { outlets, addOutlet, updateOutlet, removeOutlet } = useAppData();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: "",
    address: "",
    phone: "",
    lat: "-6.2",
    lng: "106.8",
  });

  function reset() {
    setForm({
      name: "",
      address: "",
      phone: "",
      lat: "-6.2",
      lng: "106.8",
    });
    setEditing(null);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      lat: Number(form.lat),
      lng: Number(form.lng),
    };
    if (!payload.name || !payload.address) return;
    if (editing) updateOutlet(editing, payload);
    else addOutlet(payload);
    reset();
  }

  function startEdit(o) {
    setEditing(o.id);
    setForm({
      name: o.name,
      address: o.address,
      phone: o.phone,
      lat: String(o.lat),
      lng: String(o.lng),
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          Manajemen outlet & peta
        </h2>
        <p className="text-sm text-slate-600">
          Data cabang dengan koordinat untuk ditampilkan di peta interaktif
          (OpenStreetMap).
        </p>
      </div>

      <OutletMap outlets={outlets} />

      <div className="grid gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <h3 className="text-sm font-semibold text-slate-800">
            {editing ? "Ubah outlet" : "Tambah outlet"}
          </h3>
          <div className="mt-4 grid gap-3">
            <label className="block text-xs font-medium text-slate-600">
              Nama cabang
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Alamat
              <textarea
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                rows={2}
                value={form.address}
                onChange={(e) =>
                  setForm((f) => ({ ...f, address: e.target.value }))
                }
                required
              />
            </label>
            <label className="block text-xs font-medium text-slate-600">
              Telepon
              <input
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block text-xs font-medium text-slate-600">
                Latitude
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                  value={form.lat}
                  onChange={(e) => setForm((f) => ({ ...f, lat: e.target.value }))}
                  required
                />
              </label>
              <label className="block text-xs font-medium text-slate-600">
                Longitude
                <input
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-500"
                  value={form.lng}
                  onChange={(e) => setForm((f) => ({ ...f, lng: e.target.value }))}
                  required
                />
              </label>
            </div>
            <p className="text-xs text-slate-500">
              Petunjuk: salin koordinat dari Google Maps → klik lokasi →
              koordinat.
            </p>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              {editing ? "Simpan" : "Tambah"}
            </button>
            {editing && (
              <button
                type="button"
                onClick={reset}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Batal
              </button>
            )}
          </div>
        </form>

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
          <ul className="divide-y divide-slate-100">
            {outlets.map((o) => (
              <li
                key={o.id}
                className="flex flex-col gap-2 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-slate-900">{o.name}</p>
                  <p className="text-sm text-slate-600">{o.address}</p>
                  <p className="text-xs text-slate-500">
                    {o.phone} · {o.lat.toFixed(4)}, {o.lng.toFixed(4)}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(o)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-brand-700 hover:bg-brand-50"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Hapus outlet ${o.name}?`)) removeOutlet(o.id);
                    }}
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-sm text-rose-700 hover:bg-rose-50"
                  >
                    Hapus
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
