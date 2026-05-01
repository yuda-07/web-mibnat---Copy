import React, { useEffect, useState } from 'react';
import { Users, LayoutDashboard, Plus, Edit, Trash2 } from 'lucide-react';
import './AdminDashboard.css';
import { apiUrl } from '../../api';

const AdminDashboard = () => {
  const [totalMembers, setTotalMembers]         = useState(0);
  const [totalAchievements, setTotalAchievements] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const [orgRes, achievementsRes] = await Promise.all([
          fetch(apiUrl('/api/organization')),
          fetch(apiUrl('/api/achievements')),
        ]);

        if (!orgRes.ok || !achievementsRes.ok) {
          throw new Error('Gagal memuat ringkasan data.');
        }

        const orgData          = await orgRes.json();
        const achievementsData = await achievementsRes.json();

        setTotalMembers(orgData.teamMembers?.length || 0);
        setTotalAchievements(achievementsData.length || 0);
      } catch (err) {
        setError(err.message || 'Terjadi kesalahan saat memuat ringkasan data.');
      } finally {
        setLoading(false);
      }
    };

    fetchCounts();
  }, []);

  return (
    <div className="dashboard-container animate-fade-in">
      <div className="dashboard-header-section">
        <h1 className="text-gradient">Selamat Datang di Admin Panel</h1>
        <p>Kelola seluruh data website Divisi Minat Bakat dari halaman ini.</p>
      </div>

      {loading ? (
        <div className="loading-state">Memuat ringkasan data...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card glass-panel">
              <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(255, 99, 71, 0.2)', color: 'var(--primary-color)' }}>
                <Users size={24} />
              </div>
              <div className="stat-info">
                <h3>Total Pengurus</h3>
                <p className="stat-value">{totalMembers}</p>
              </div>
            </div>
            
            <div className="stat-card glass-panel">
              <div className="stat-icon-wrapper" style={{ backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#10b981' }}>
                <LayoutDashboard size={24} />
              </div>
              <div className="stat-info">
                <h3>Total Penghargaan</h3>
                <p className="stat-value">{totalAchievements}</p>
              </div>
            </div>
          </div>

          <div className="quick-actions glass-panel">
            <div className="section-header">
              <h2>Tindakan Cepat</h2>
            </div>
            <div className="actions-grid">
              <button className="btn btn-primary action-btn">
                <Plus size={18} /> Tambah Pengurus
              </button>
              <button className="btn btn-primary action-btn">
                <Plus size={18} /> Tambah Penghargaan
              </button>
            </div>
          </div>

          <div className="recent-data glass-panel">
            <div className="section-header">
              <h2>Data Struktur Organisasi</h2>
              <button className="btn-link">Lihat Semua</button>
            </div>
            
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Nama Lengkap</th>
                    <th>Jabatan</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Budi Santoso</td>
                    <td>Ketua Divisi Minat Bakat</td>
                    <td>
                      <div className="action-buttons">
                        <button className="icon-btn edit"><Edit size={16} /></button>
                        <button className="icon-btn delete"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td>Siti Aminah</td>
                    <td>Wakil Ketua Divisi</td>
                    <td>
                      <div className="action-buttons">
                        <button className="icon-btn edit"><Edit size={16} /></button>
                        <button className="icon-btn delete"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
