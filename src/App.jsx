import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ScrollToTop from './utils/ScrollToTop';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Listings from './pages/Listings';
import BusinessDetail from './pages/BusinessDetail';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import BusinessForm from './pages/BusinessForm';

function App() {
  return (
    <div className="relative min-h-screen bg-ivory text-charcoal">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-grain bg-[size:18px_18px] opacity-60" />
        <div className="absolute inset-x-0 top-0 h-[32rem] bg-[radial-gradient(circle_at_top,_rgb(var(--color-loop)_/_0.28),_transparent_62%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[24rem] bg-[linear-gradient(180deg,_transparent,_rgb(var(--color-mist)_/_0.7))]" />
      </div>
      <div className="relative">
        <ScrollToTop />
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/businesses" element={<Listings />} />
            <Route path="/business/:id" element={<BusinessDetail />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/business/new"
              element={
                <ProtectedRoute>
                  <BusinessForm mode="create" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/business/:id/edit"
              element={
                <ProtectedRoute>
                  <BusinessForm mode="edit" />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default App;
