import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Search, X } from 'lucide-react';
import './AdminClubs.css';
import { apiUrl } from '../../api';

const AdminClubs = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clubs, setClubs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingClub, setEditingClub] = useState(null);
  const [formData, setFormData] = useState({ name: '', category: 'Olahraga', membersCount: 0, status: 'Aktif', description: '' });

  useEffect(() => {
    const fetchClubs = async () => {
      try {
        const response = await fetch(apiUrl('/api/clubs'));
        if (!response.ok) {
          throw new Error('Gagal memuat data klub.');
        }
        const data = await response.json();
        setClubs(data);
      } catch (err) {
        setError(err.message || 'Terjadi kesalahan saat memuat data.');
      } finally {
        setLoading(false);
      }
    };

    fetchClubs();
  }, []);

  const openModal = (club = null) => {
    setEditingClub(club);
    setFormData({
      name: club?.name || '',
      category: club?.category || 'Olahraga',
      membersCount: club?.membersCount ?? 0,
      status: club?.status || 'Aktif',
      description: club?.description || ''
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingClub(null);
    setFormData({ name: '', category: 'Olahraga', membersCount: 0, status: 'Aktif', description: '' });
    setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const method = editingClub ? 'PUT' : 'POST';
      const url = editingClub ? apiUrl(`/api/clubs/${editingClub.id}`) : apiUrl('/api/clubs');
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!response.ok) throw new Error('Gagal menyimpan data klub.');
      const saved = await response.json();
      setClubs((current) => {
        if (editingClub) {
          return current.map((club) => (club.id === saved.id ? saved : club));
        }
        return [...current, saved];
      });
      closeModal();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat menyimpan data.');
    }
  };

  const handleDelete = async (clubId) => {
    if (!window.confirm('Hapus klub ini?')) return;
    try {
      const response = await fetch(apiUrl(`/api/clubs/${clubId}`), {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Gagal menghapus data klub.');
      setClubs((current) => current.filter((club) => club.id !== clubId));
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat menghapus data.');
    }
  };

  const filteredClubs = clubs.filter((club) =>
    club.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    club.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="admin-page-container animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-gradient">Kelola Klub & Peminatan</h1>
          <p>Daftar seluruh klub aktif dan pengaturannya.</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} /> Tambah Klub Baru
        </button>
      </div>

      <div className="data-controls">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari nama klub..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Memuat data klub...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="clubs-cards-grid">
          {filteredClubs.map((club) => (
            <div key={club.id} className="admin-club-card glass-panel">
              <div className="club-card-header">
                <h3>{club.name}</h3>
                <span className="badge category-badge">{club.category}</span>
              </div>
              <div className="club-card-body">
                <div className="club-stat">
                  <span className="stat-label">Total Anggota</span>
                  <span className="stat-value">{club.membersCount} orang</span>
                </div>
                <div className="club-stat">
                  <span className="stat-label">Status</span>
                  <span className="badge status-badge">{club.status}</span>
                </div>
              </div>
              <div className="club-card-footer">
                <button className="btn-link edit-btn" onClick={() => openModal(club)}>
                  <Edit size={16} /> Edit Detail
                </button>
                <button className="icon-btn delete" title="Hapus Klub" onClick={() => handleDelete(club.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel animate-fade-in">
            <div className="modal-header">
              <h2>{editingClub ? 'Edit Klub' : 'Tambah Klub Baru'}</h2>
              <button className="icon-btn" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            <form className="admin-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nama Klub</label>
                <input
                  type="text"
                  placeholder="Misal: Klub Futsal"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Kategori</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                >
                  <option value="Olahraga">Olahraga</option>
                  <option value="Kesenian">Kesenian</option>
                  <option value="Kreatif">Kreatif</option>
                  <option value="Games">Games/E-Sports</option>
                </select>
              </div>
              <div className="form-group">
                <label>Jumlah Anggota</label>
                <input
                  type="number"
                  min="0"
                  value={formData.membersCount}
                  onChange={(e) => setFormData({ ...formData, membersCount: Number(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Tidak Aktif">Tidak Aktif</option>
                </select>
              </div>
              <div className="form-group">
                <label>Deskripsi Klub</label>
                <textarea
                  rows="3"
                  placeholder="Deskripsi kegiatan klub"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Batal</button>
                <button type="submit" className="btn btn-primary">Simpan Klub</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminClubs;
