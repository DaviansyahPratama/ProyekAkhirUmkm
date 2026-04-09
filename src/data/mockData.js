export const initialOutlets = [
  {
    id: "o1",
    name: "Cabang Pusat",
    address: "Jl. Merdeka No. 1, Jakarta Pusat",
    phone: "021-5550101",
    lat: -6.1754,
    lng: 106.8272,
  },
  {
    id: "o2",
    name: "Cabang Bogor",
    address: "Jl. Pajajaran, Bogor",
    phone: "0251-5550102",
    lat: -6.5971,
    lng: 106.806,
  },
  {
    id: "o3",
    name: "Cabang Bandung",
    address: "Jl. Dago, Bandung",
    phone: "022-5550103",
    lat: -6.9175,
    lng: 107.6191,
  },
];

export const initialProducts = [
  {
    id: "p1",
    sku: "SKU-001",
    name: "Kopi Bubuk Premium 250g",
    category: "Minuman",
    price: 45000,
    cost: 28000,
    unit: "pcs",
  },
  {
    id: "p2",
    sku: "SKU-002",
    name: "Gula Aren Organik 500g",
    category: "Bahan",
    price: 32000,
    cost: 19000,
    unit: "pcs",
  },
  {
    id: "p3",
    sku: "SKU-003",
    name: "Keripik Singkong Pedas",
    category: "Snack",
    price: 15000,
    cost: 8500,
    unit: "pcs",
  },
  {
    id: "p4",
    sku: "SKU-004",
    name: "Minyak Goreng 1L",
    category: "Bahan",
    price: 22000,
    cost: 16500,
    unit: "botol",
  },
];

/** stock[productId][outletId] = qty */
export const initialStock = {
  p1: { o1: 120, o2: 45, o3: 60 },
  p2: { o1: 80, o2: 30, o3: 55 },
  p3: { o1: 200, o2: 90, o3: 110 },
  p4: { o1: 40, o2: 25, o3: 35 },
};

export const initialTransactions = [
  {
    id: "t1",
    outletId: "o1",
    date: "2026-04-08T10:30:00",
    items: [
      { productId: "p1", qty: 2, price: 45000 },
      { productId: "p3", qty: 5, price: 15000 },
    ],
    total: 165000,
    payment: "Tunai",
    customer: "Walk-in",
  },
  {
    id: "t2",
    outletId: "o2",
    date: "2026-04-08T14:15:00",
    items: [{ productId: "p2", qty: 3, price: 32000 }],
    total: 96000,
    payment: "QRIS",
    customer: "Pak Rudi",
  },
  {
    id: "t3",
    outletId: "o3",
    date: "2026-04-07T09:00:00",
    items: [
      { productId: "p4", qty: 4, price: 22000 },
      { productId: "p1", qty: 1, price: 45000 },
    ],
    total: 133000,
    payment: "Transfer",
    customer: "Bu Sari",
  },
];

export const initialDistributions = [
  {
    id: "d1",
    fromOutletId: "o1",
    toOutletId: "o2",
    date: "2026-04-06",
    items: [
      { productId: "p1", qty: 20 },
      { productId: "p3", qty: 50 },
    ],
    status: "Selesai",
    note: "Restock mingguan",
  },
  {
    id: "d2",
    fromOutletId: "o1",
    toOutletId: "o3",
    date: "2026-04-09",
    items: [{ productId: "p2", qty: 15 }],
    status: "Dalam pengiriman",
    note: "",
  },
];

export const initialFinance = {
  categories: ["Penjualan", "Operasional", "Pembelian stok", "Lainnya"],
  entries: [
    {
      id: "f1",
      date: "2026-04-08",
      type: "income",
      category: "Penjualan",
      amount: 165000,
      note: "Kasir pusat",
    },
    {
      id: "f2",
      date: "2026-04-08",
      type: "expense",
      category: "Operasional",
      amount: 350000,
      note: "Listrik & air",
    },
    {
      id: "f3",
      date: "2026-04-07",
      type: "income",
      category: "Penjualan",
      amount: 428000,
      note: "Gabungan outlet",
    },
    {
      id: "f4",
      date: "2026-04-07",
      type: "expense",
      category: "Pembelian stok",
      amount: 1200000,
      note: "Supplier utama",
    },
  ],
};
