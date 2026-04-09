import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "rs_auth";

export const ROLES = {
  ADMIN: "admin",
  KARYAWAN: "karyawan",
  GUEST: "guest",
};

const ROLE_LABEL = {
  [ROLES.ADMIN]: "Admin",
  [ROLES.KARYAWAN]: "Karyawan outlet",
  [ROLES.GUEST]: "Tamu",
};

/** Path yang boleh diakses per peran */
export const ROLE_PATHS = {
  [ROLES.ADMIN]: [
    "/",
    "/produk",
    "/outlet",
    "/transaksi",
    "/stok",
    "/distribusi",
    "/laporan",
    "/keuangan",
  ],
  [ROLES.KARYAWAN]: ["/", "/transaksi", "/keuangan"],
  [ROLES.GUEST]: ["/stok"],
};

export function homePathForRole(role) {
  if (role === ROLES.GUEST) return "/stok";
  return "/";
}

export function canAccessPath(role, pathname) {
  const paths = ROLE_PATHS[role];
  if (!paths) return false;
  const path = pathname.replace(/\/$/, "") || "/";
  return paths.includes(path);
}

const AuthContext = createContext(null);

function loadStoredUser() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const u = JSON.parse(raw);
    if (!u?.role || !ROLE_PATHS[u.role]) return null;
    return u;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(loadStoredUser);

  const login = useCallback((payload) => {
    const next = {
      role: payload.role,
      displayName: (payload.displayName || "").trim() || ROLE_LABEL[payload.role],
      outletId: payload.role === ROLES.KARYAWAN ? payload.outletId || null : null,
    };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setUser(next);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      isAdmin: user?.role === ROLES.ADMIN,
      isKaryawan: user?.role === ROLES.KARYAWAN,
      isGuest: user?.role === ROLES.GUEST,
      roleLabel: user ? ROLE_LABEL[user.role] : "",
    }),
    [user, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus di dalam AuthProvider");
  return ctx;
}

export { ROLE_LABEL };
