import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import './App.css';
import SiteLayout from './components/SiteLayout.jsx';
import { CartProvider } from './context/CartContext.jsx';
import About from './pages/About.jsx';
import Admin, { AdminGuard } from './pages/Admin.jsx';
import Catalog from './pages/Catalog.jsx';
import { CartPage, CheckoutPage } from './pages/Cart.jsx';
import FAQ from './pages/FAQ.jsx';
import FiestaPage from './pages/FiestaPage.jsx';
import Pos from './pages/Pos.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import categories from './data/categories.js';

function ScrollAndRoutes() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <Routes>
      <Route path="/" element={<SiteLayout><Home /></SiteLayout>} />
      {categories.map(category => (
        <Route
          key={category.slug}
          path={`/${category.slug}`}
          element={<SiteLayout>{category.slug === 'fiestas' ? <FiestaPage /> : <Catalog slug={category.slug} />}</SiteLayout>}
        />
      ))}
      <Route path="/acerca-de" element={<SiteLayout><About /></SiteLayout>} />
      <Route path="/preguntas" element={<SiteLayout><FAQ /></SiteLayout>} />
      <Route path="/carrito" element={<SiteLayout><CartPage /></SiteLayout>} />
      <Route path="/checkout" element={<SiteLayout><CheckoutPage /></SiteLayout>} />
      <Route path="/login" element={<Login />} />
      <Route path="/caja" element={<Pos />} />
      <Route path="/admin" element={<AdminGuard><Admin /></AdminGuard>} />
      <Route path="/index.html" element={<Navigate to="/" replace />} />
      <Route path="/botana.html" element={<Navigate to="/botanas" replace />} />
      <Route path="/desechable.html" element={<Navigate to="/desechables" replace />} />
      <Route path="/dulces.html" element={<Navigate to="/dulces" replace />} />
      <Route path="/fiesta.html" element={<Navigate to="/fiestas" replace />} />
      <Route path="/acerca_de.html" element={<Navigate to="/acerca-de" replace />} />
      <Route path="/preguntas_frec.html" element={<Navigate to="/preguntas" replace />} />
      <Route path="/comprar.html" element={<Navigate to="/checkout" replace />} />
      <Route path="/login.html" element={<Navigate to="/login" replace />} />
      <Route path="/admin.html" element={<Navigate to="/admin" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <ScrollAndRoutes />
      </BrowserRouter>
    </CartProvider>
  );
}
