export function formatIdr(n) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(n);
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatDateOnly(iso) {
  return new Date(iso + (iso.length <= 10 ? "T12:00:00" : "")).toLocaleDateString(
    "id-ID",
    { dateStyle: "medium" }
  );
}
