import React from 'react';
import { Navigate, Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, LogOut, Activity, Star, Calendar } from 'lucide-react';
import './AdminLayout.css';

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Sederhana: Cek apakah ada token login di localStorage
  const isAuthenticated = !!localStorage.getItem('adminToken');

  if (!isAuthenticated) {
    // Jika belum login, arahkan ke halaman login
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  const isActive = (path) => {
    if (path === '/admin' && location.pathname === '/admin') return 'active';
    if (path !== '/admin' && location.pathname.startsWith(path)) return 'active';
    return '';
  };

  return (
    <div className="admin-layout">
      {/* Sidebar */}
      <aside className="admin-sidebar glass-panel">
        <div className="sidebar-header">
          <Activity className="logo-icon" />
          <span className="logo-text text-gradient">Admin Panel</span>
        </div>
        
        <nav className="sidebar-nav">
          <Link to="/admin" className={`nav-item ${isActive('/admin')}`}>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </Link>
          <Link to="/admin/organization" className={`nav-item ${isActive('/admin/organization')}`}>
            <Users size={20} />
            <span>Struktur Organisasi</span>
          </Link>
          <Link to="/admin/events" className={`nav-item ${isActive('/admin/events')}`}>
            <Calendar size={20} />
            <span>Kelola Event</span>
          </Link>
          <Link to="/admin/achievements" className={`nav-item ${isActive('/admin/achievements')}`}>
            <Star size={20} />
            <span>Kelola Penghargaan</span>
          </Link>
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="btn-logout">
            <LogOut size={20} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main">
        <header className="admin-header glass-panel">
          <h2>Sistem Informasi Kelola Data</h2>
          <div className="admin-user-info">
            <div className="admin-avatar">A</div>
            <span>Administrator</span>
          </div>
        </header>
        
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
