import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Search, X } from 'lucide-react';
import { apiUrl } from '../../api';
import './AdminOrganization.css';

const AdminOrganization = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [members, setMembers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingMember, setEditingMember] = useState(null);
  const [formData, setFormData] = useState({ name: '', role: '', description: '', image: '', instagram: '', twitter: '', website: '', email: '' });
  const [imageFile, setImageFile] = useState(null);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        const response = await fetch(apiUrl('/api/organization'));
        if (!response.ok) {
          throw new Error('Gagal memuat data organisasi.');
        }
        const data = await response.json();
        setMembers(data.teamMembers || []);
      } catch (err) {
        setError(err.message || 'Terjadi kesalahan saat memuat data.');
      } finally {
        setLoading(false);
      }
    };

    fetchMembers();
  }, []);

  const openModal = (member = null) => {
    setEditingMember(member);
    setFormData({
      name: member?.name || '',
      role: member?.role || '',
      description: member?.description || '',
      image: member?.image || '',
      instagram: member?.instagram || '',
      twitter: member?.twitter || '',
      website: member?.website || '',
      email: member?.email || ''
    });
    setImageFile(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setEditingMember(null);
    setFormData({ name: '', role: '', description: '', image: '', instagram: '', twitter: '', website: '', email: '' });
    setImageFile(null);
    setIsModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      let imageUrl = formData.image;
      if (imageFile) {
        const uploadData = new FormData();
        uploadData.append('file', imageFile);

        const uploadResponse = await fetch(apiUrl('/api/uploads'), {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` },
          body: uploadData
        });

        if (uploadResponse.status === 401 || uploadResponse.status === 403) {
          localStorage.removeItem('adminToken');
          window.location.href = '/admin/login';
          return;
        }
        if (!uploadResponse.ok) {
          throw new Error('Gagal mengunggah foto pengurus.');
        }
        const uploadResult = await uploadResponse.json();
        imageUrl = uploadResult.url;
      }

      const payload = { ...formData, image: imageUrl };
      const method = editingMember ? 'PUT' : 'POST';
      const url = editingMember
        ? apiUrl(`/api/organization/team-members/${editingMember.id}`)
        : apiUrl('/api/organization/team-members');

      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: JSON.stringify(payload)
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
        return;
      }

      if (!response.ok) {
        throw new Error('Gagal menyimpan data pengurus.');
      }

      const saved = await response.json();
      setMembers((current) => {
        if (editingMember) {
          return current.map((member) => (member.id === saved.id ? saved : member));
        }
        return [...current, saved];
      });
      closeModal();
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat menyimpan data.');
    }
  };

  const handleDelete = async (memberId) => {
    if (!window.confirm('Hapus pengurus ini?')) return;
    try {
      const response = await fetch(apiUrl(`/api/organization/team-members/${memberId}`), { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
        return;
      }
      if (!response.ok) throw new Error('Gagal menghapus data pengurus.');
      setMembers((current) => current.filter((member) => member.id !== memberId));
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat menghapus data.');
    }
  };

  const filteredMembers = members.filter((member) =>
    member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="admin-page-container animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-gradient">Kelola Struktur Organisasi</h1>
          <p>Tambahkan, ubah, atau hapus data pengurus divisi.</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} /> Tambah Pengurus
        </button>
      </div>

      <div className="data-controls">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari nama pengurus..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading-state">Memuat data pengurus...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : (
        <div className="table-container glass-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Lengkap</th>
                <th>Jabatan</th>
                <th>Deskripsi Singkat</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredMembers.map((member, index) => (
                <tr key={member.id}>
                  <td>{index + 1}</td>
                  <td><strong>{member.name}</strong></td>
                  <td>{member.role}</td>
                  <td className="truncate-text">{member.description}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="icon-btn edit" title="Edit" onClick={() => openModal(member)}>
                        <Edit size={16} />
                      </button>
                      <button className="icon-btn delete" title="Hapus" onClick={() => handleDelete(member.id)}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel animate-fade-in">
            <div className="modal-header">
              <h2>{editingMember ? 'Edit Pengurus' : 'Tambah Pengurus Baru'}</h2>
              <button className="icon-btn" onClick={closeModal}>
                <X size={20} />
              </button>
            </div>
            <form className="admin-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nama Lengkap</label>
                <input
                  type="text"
                  placeholder="Masukkan nama"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Jabatan</label>
                <input
                  type="text"
                  placeholder="Misal: Koordinator Humas"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Foto Pengurus</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files[0] || null)}
                />
              </div>
              <div className="form-group">
                <label>Instagram</label>
                <input
                  type="text"
                  placeholder="https://instagram.com/username"
                  value={formData.instagram}
                  onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Twitter</label>
                <input
                  type="text"
                  placeholder="https://twitter.com/username"
                  value={formData.twitter}
                  onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Website</label>
                <input
                  type="text"
                  placeholder="https://example.com"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  placeholder="email@domain.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Deskripsi Tugas</label>
                <textarea
                  rows="3"
                  placeholder="Jelaskan tugas pokok secara singkat"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>Batal</button>
                <button type="submit" className="btn btn-primary">Simpan Data</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrganization;
