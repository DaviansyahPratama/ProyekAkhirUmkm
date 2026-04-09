import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  initialDistributions,
  initialFinance,
  initialOutlets,
  initialProducts,
  initialStock,
  initialTransactions,
} from "../data/mockData";

function uid(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [outlets, setOutlets] = useState(initialOutlets);
  const [products, setProducts] = useState(initialProducts);
  const [stock, setStock] = useState(() => structuredClone(initialStock));
  const [transactions, setTransactions] = useState(initialTransactions);
  const [distributions, setDistributions] = useState(initialDistributions);
  const [finance, setFinance] = useState(() => structuredClone(initialFinance));
  const [reportGeneratedAt, setReportGeneratedAt] = useState(() => new Date());

  const refreshReports = useCallback(() => {
    setReportGeneratedAt(new Date());
  }, []);

  const addOutlet = useCallback((payload) => {
    const id = uid("o");
    setOutlets((prev) => [...prev, { ...payload, id }]);
    setStock((s) => {
      const next = { ...s };
      for (const pid of Object.keys(next)) {
        next[pid] = { ...next[pid], [id]: 0 };
      }
      return next;
    });
  }, []);

  const updateOutlet = useCallback((id, payload) => {
    setOutlets((prev) =>
      prev.map((o) => (o.id === id ? { ...o, ...payload } : o))
    );
  }, []);

  const removeOutlet = useCallback((id) => {
    setOutlets((prev) => prev.filter((o) => o.id !== id));
    setStock((s) => {
      const next = {};
      for (const pid of Object.keys(s)) {
        const row = { ...s[pid] };
        delete row[id];
        next[pid] = row;
      }
      return next;
    });
  }, []);

  const addProduct = useCallback((payload) => {
    const id = uid("p");
    setProducts((prev) => [...prev, { ...payload, id }]);
    setStock((s) => ({
      ...s,
      [id]: Object.fromEntries(outlets.map((o) => [o.id, 0])),
    }));
  }, [outlets]);

  const updateProduct = useCallback((id, payload) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...payload } : p))
    );
  }, []);

  const removeProduct = useCallback((id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setStock((s) => {
      const next = { ...s };
      delete next[id];
      return next;
    });
  }, []);

  const setStockQty = useCallback((productId, outletId, qty) => {
    setStock((s) => ({
      ...s,
      [productId]: { ...s[productId], [outletId]: Math.max(0, qty) },
    }));
  }, []);

  const addTransaction = useCallback(
    (payload) => {
      const id = uid("t");
      const total = payload.items.reduce(
        (sum, it) => sum + it.price * it.qty,
        0
      );
      setTransactions((prev) => [
        {
          id,
          outletId: payload.outletId,
          date: new Date().toISOString(),
          items: payload.items,
          total,
          payment: payload.payment,
          customer: payload.customer || "Walk-in",
        },
        ...prev,
      ]);
      setStock((s) => {
        const next = { ...s };
        for (const it of payload.items) {
          const row = { ...next[it.productId] };
          const cur = row[payload.outletId] ?? 0;
          row[payload.outletId] = Math.max(0, cur - it.qty);
          next[it.productId] = row;
        }
        return next;
      });
      setFinance((f) => ({
        ...f,
        entries: [
          {
            id: uid("f"),
            date: new Date().toISOString().slice(0, 10),
            type: "income",
            category: "Penjualan",
            amount: total,
            note: `Transaksi ${id}`,
          },
          ...f.entries,
        ],
      }));
    },
    []
  );

  const addDistribution = useCallback((payload) => {
    const id = uid("d");
    setDistributions((prev) => [
      {
        id,
        fromOutletId: payload.fromOutletId,
        toOutletId: payload.toOutletId,
        date: payload.date,
        items: payload.items,
        status: payload.status || "Dalam pengiriman",
        note: payload.note || "",
      },
      ...prev,
    ]);
    if (payload.applyStock) {
      setStock((s) => {
        const next = { ...s };
        for (const it of payload.items) {
          const row = { ...next[it.productId] };
          const from = row[payload.fromOutletId] ?? 0;
          const to = row[payload.toOutletId] ?? 0;
          row[payload.fromOutletId] = Math.max(0, from - it.qty);
          row[payload.toOutletId] = to + it.qty;
          next[it.productId] = row;
        }
        return next;
      });
    }
  }, []);

  const updateDistributionStatus = useCallback((id, status) => {
    setDistributions((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status } : d))
    );
  }, []);

  const addFinanceEntry = useCallback((entry) => {
    setFinance((f) => ({
      ...f,
      entries: [{ ...entry, id: uid("f") }, ...f.entries],
    }));
  }, []);

  const value = useMemo(
    () => ({
      outlets,
      products,
      stock,
      transactions,
      distributions,
      finance,
      reportGeneratedAt,
      refreshReports,
      addOutlet,
      updateOutlet,
      removeOutlet,
      addProduct,
      updateProduct,
      removeProduct,
      setStockQty,
      addTransaction,
      addDistribution,
      updateDistributionStatus,
      addFinanceEntry,
    }),
    [
      outlets,
      products,
      stock,
      transactions,
      distributions,
      finance,
      reportGeneratedAt,
      refreshReports,
      addOutlet,
      updateOutlet,
      removeOutlet,
      addProduct,
      updateProduct,
      removeProduct,
      setStockQty,
      addTransaction,
      addDistribution,
      updateDistributionStatus,
      addFinanceEntry,
    ]
  );

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error("useAppData must be used within AppDataProvider");
  return ctx;
}
