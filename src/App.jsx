import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { RequireAuth, RequireRole } from "./components/RoleRoute";
import { AppDataProvider } from "./context/AppDataContext";
import { AuthProvider, ROLES, homePathForRole, useAuth } from "./context/AuthContext";
import { Dashboard } from "./pages/Dashboard";
import { Distribution } from "./pages/Distribution";
import { Finance } from "./pages/Finance";
import { Login } from "./pages/Login";
import { Outlets } from "./pages/Outlets";
import { Products } from "./pages/Products";
import { Reports } from "./pages/Reports";
import { Stock } from "./pages/Stock";
import { Transactions } from "./pages/Transactions";

function DefaultRedirect() {
  const { user } = useAuth();
  return <Navigate to={homePathForRole(user.role)} replace />;
}

export default function App() {
  return (
    <AppDataProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <RequireAuth>
                  <Layout />
                </RequireAuth>
              }
            >
              <Route
                index
                element={
                  <RequireRole allow={[ROLES.ADMIN, ROLES.KARYAWAN]}>
                    <Dashboard />
                  </RequireRole>
                }
              />
              <Route
                path="produk"
                element={
                  <RequireRole allow={[ROLES.ADMIN]}>
                    <Products />
                  </RequireRole>
                }
              />
              <Route
                path="outlet"
                element={
                  <RequireRole allow={[ROLES.ADMIN]}>
                    <Outlets />
                  </RequireRole>
                }
              />
              <Route
                path="transaksi"
                element={
                  <RequireRole allow={[ROLES.ADMIN, ROLES.KARYAWAN]}>
                    <Transactions />
                  </RequireRole>
                }
              />
              <Route
                path="stok"
                element={
                  <RequireRole allow={[ROLES.ADMIN, ROLES.GUEST]}>
                    <Stock />
                  </RequireRole>
                }
              />
              <Route
                path="distribusi"
                element={
                  <RequireRole allow={[ROLES.ADMIN]}>
                    <Distribution />
                  </RequireRole>
                }
              />
              <Route
                path="laporan"
                element={
                  <RequireRole allow={[ROLES.ADMIN]}>
                    <Reports />
                  </RequireRole>
                }
              />
              <Route
                path="keuangan"
                element={
                  <RequireRole allow={[ROLES.ADMIN, ROLES.KARYAWAN]}>
                    <Finance />
                  </RequireRole>
                }
              />
              <Route path="*" element={<DefaultRedirect />} />
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </AppDataProvider>
  );
}
