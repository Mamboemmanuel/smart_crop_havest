import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Advisory from './pages/Advisory';
import Weather from './pages/Weather';
import SellProduce from './pages/SellProduce';
import BuyProduce from './pages/BuyProduce';
import AgriInputs from './pages/AgriInputs';
import Prices from './pages/Prices';
import Storage from './pages/Storage';
import About from './pages/About';
import Preservation from './pages/Preservation';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import AdminDashboard from './pages/AdminDashboard';
import Report from './pages/Report';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import { AuthProvider } from './context/AuthContext';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Header />
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Auth />} />
              <Route path="/about" element={<About />} />

              {/* Protected Routes */}
              <Route path="/dashboard" element={<ProtectedRoute><Home /></ProtectedRoute>} />
              <Route path="/advisory" element={<ProtectedRoute><Advisory /></ProtectedRoute>} />
              <Route path="/weather" element={<ProtectedRoute><Weather /></ProtectedRoute>} />
              <Route path="/sell-produce" element={<ProtectedRoute><SellProduce /></ProtectedRoute>} />
              <Route path="/buy-produce" element={<ProtectedRoute><BuyProduce /></ProtectedRoute>} />
              <Route path="/agri-inputs" element={<ProtectedRoute><AgriInputs /></ProtectedRoute>} />
              <Route path="/prices" element={<ProtectedRoute><Prices /></ProtectedRoute>} />
              <Route path="/storage" element={<ProtectedRoute><Storage /></ProtectedRoute>} />
              <Route path="/preservation" element={<ProtectedRoute><Preservation /></ProtectedRoute>} />
              <Route path="/report" element={<ProtectedRoute><Report /></ProtectedRoute>} />

              {/* Admin Routes */}
              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
