import GlobalProvider from "../context/global/GlobalContext";
import Login from "../pages/Login";
import Home from "../pages/Home";
import { Route, Routes } from "react-router";
import { Protected, Public, Root } from "./RouterGuard";
import Product from "../pages/Product";
import Category from "../pages/Category";
import Report from "../pages/Report";

const RouterApp = () => {
  return (
    <GlobalProvider>
      <main className='h-[100dvh] w-full'>
        <Routes>
          {/* Root route */}
          <Route path='/' element={<Root />} />

          {/* Public routes */}
          <Route element={<Public useOutlet />}>
            <Route path='/login' element={<Login />} />
          </Route>

          {/* Protected routes */}
          <Route element={<Protected useOutlet />}>
            <Route path='/home' element={<Home />}>
              <Route path='produk' element={<Product />} />
              <Route path='kategori' element={<Category />} />
              <Route path='laporan' element={<Report />} />
            </Route>
          </Route>
        </Routes>
      </main>
    </GlobalProvider>
  );
};

export default RouterApp;
