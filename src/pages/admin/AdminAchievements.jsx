import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Search, X, Loader2, AlertTriangle, Trophy } from 'lucide-react';
import { apiUrl } from '../../api';
import './AdminClubs.css';

const EMPTY_FORM = {
  title: '', event: '', category: 'Olahraga', year: '', level: 'Kampus', description: '', winner_name: '', photo: '',
};

// Fungsi kompresi gambar client-side agar tidak berat
const compressImage = (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scaleSize;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        // Compress ke JPEG dan konversi ke Blob
        canvas.toBlob((blob) => {
          resolve(blob);
        }, 'image/jpeg', 0.7);
      };
    };
  });
};

const AdminAchievements = () => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [saving, setSaving]             = useState(false);
  const [searchQuery, setSearchQuery]   = useState('');
  const [isModalOpen, setIsModalOpen]   = useState(false);
  const [editingItem, setEditingItem]   = useState(null);
  const [formData, setFormData]         = useState(EMPTY_FORM);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  // ── Fetch ─────────────────────────────────────────────
  const fetchAchievements = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(apiUrl('/api/achievements'));
      if (!response.ok) throw new Error('Gagal memuat data penghargaan.');
      const data = await response.json();
      setAchievements(data);
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAchievements(); }, []);

  // ── Modal ─────────────────────────────────────────────
  const openModal = (item = null) => {
    setEditingItem(item);
    setFormData(item ? {
      title:       item.title       || '',
      event:       item.event       || '',
      category:    item.category    || 'Olahraga',
      year:        item.year        || '',
      level:       item.level       || 'Kampus',
      description: item.description || '',
      winner_name: item.winner_name || '',
      photo:       item.photo       || '',
    } : EMPTY_FORM);
    setIsModalOpen(true);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploadingPhotos(true);
    try {
      const compressedBlob = await compressImage(file);
      const uploadData = new FormData();
      uploadData.append('file', compressedBlob, file.name || 'image.jpg');

      const res = await fetch(apiUrl('/api/uploads'), {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` },
        body: uploadData,
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
        return;
      }

      if (!res.ok) throw new Error('Gagal unggah foto pemenang.');
      const data = await res.json();
      if (data.url) {
        setFormData((prev) => ({ ...prev, photo: data.url }));
      }
    } catch (err) {
      console.error(err);
      alert('Gagal mengunggah foto.');
    }
    setUploadingPhotos(false);
  };

  const removePhoto = () => {
    setFormData((prev) => ({ ...prev, photo: '' }));
  };
  const closeModal = () => { setEditingItem(null); setFormData(EMPTY_FORM); setIsModalOpen(false); };

  // ── Submit ────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url    = editingItem ? apiUrl(`/api/achievements/${editingItem.id}`) : apiUrl('/api/achievements');
      const method = editingItem ? 'PUT' : 'POST';
      const response = await fetch(url, {
        method,
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        },
        body: JSON.stringify(formData),
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
        return;
      }
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Gagal menyimpan penghargaan.');
      }
      await fetchAchievements();
      closeModal();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Hapus penghargaan ini? Tindakan tidak dapat dibatalkan.')) return;
    try {
      const response = await fetch(apiUrl(`/api/achievements/${id}`), { 
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('adminToken')}` }
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('adminToken');
        window.location.href = '/admin/login';
        return;
      }

      if (!response.ok && response.status !== 204) {
        const err = await response.json();
        throw new Error(err.message || 'Gagal menghapus penghargaan.');
      }
      setAchievements((cur) => cur.filter((a) => a.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const filtered = achievements.filter((a) =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (a.event || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (a.category || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ── Loading / Error ───────────────────────────────────
  if (loading) return (
    <div className="admin-page-container" style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'300px', gap:'12px' }}>
      <Loader2 size={28} className="animate-spin text-primary" />
      <span className="text-slate-400">Memuat data penghargaan...</span>
    </div>
  );
  if (error) return (
    <div className="admin-page-container" style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'300px', gap:'12px' }}>
      <AlertTriangle size={28} className="text-red-400" />
      <span className="text-red-400">{error}</span>
      <button className="btn btn-secondary" onClick={fetchAchievements}>Coba Lagi</button>
    </div>
  );

  return (
    <div className="admin-page-container animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-gradient">Kelola Penghargaan</h1>
          <p>Tambahkan, ubah, atau hapus data prestasi dan penghargaan divisi.</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} /> Tambah Penghargaan
        </button>
      </div>

      <div className="data-controls">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari penghargaan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <span className="text-slate-500 text-sm">{filtered.length} penghargaan</span>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign:'center', padding:'60px 0', color:'#64748b' }}>
          <Trophy size={48} style={{ margin:'0 auto 16px', opacity:0.3 }} />
          <p>Belum ada penghargaan. Klik <strong>"Tambah Penghargaan"</strong> untuk memulai.</p>
        </div>
      ) : (
        <div className="events-cards-grid">
          {filtered.map((item) => (
            <div key={item.id} className="admin-event-card glass-panel">
              <div className="event-card-header">
                <div>
                  <h3>{item.title}</h3>
                  <span className="badge category-badge">{item.category}</span>
                </div>
                <span className="badge status-badge">{item.level || 'Kampus'}</span>
              </div>
              <p className="event-description">{item.event}</p>
              <div className="event-card-body">
                {item.year && <div><strong>Tahun</strong><p>{item.year}</p></div>}
                {item.winner_name && <div><strong>Pemenang</strong><p>{item.winner_name}</p></div>}
                {item.description && <div><strong>Keterangan</strong><p>{item.description}</p></div>}
              </div>
              <div className="club-card-footer">
                <button className="btn-link edit-btn" onClick={() => openModal(item)}>
                  <Edit size={16} /> Edit
                </button>
                <button className="icon-btn delete" title="Hapus" onClick={() => handleDelete(item.id)}>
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
              <h2>{editingItem ? 'Edit Penghargaan' : 'Tambah Penghargaan Baru'}</h2>
              <button className="icon-btn" onClick={closeModal}><X size={20} /></button>
            </div>
            <form className="admin-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Judul Penghargaan *</label>
                <input type="text" value={formData.title} required
                  placeholder="Contoh: Juara 1 Nasional"
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Nama Event / Kompetisi *</label>
                <input type="text" value={formData.event} required
                  placeholder="Contoh: Kompetisi E-Sports 2024"
                  onChange={(e) => setFormData({ ...formData, event: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Kategori</label>
                <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                  <option value="Olahraga">Olahraga</option>
                  <option value="E-Sports">E-Sports</option>
                  <option value="Seni">Seni</option>
                  <option value="Akademik">Akademik</option>
                  <option value="Umum">Umum</option>
                </select>
              </div>
              <div className="form-group">
                <label>Tingkat</label>
                <select value={formData.level} onChange={(e) => setFormData({ ...formData, level: e.target.value })}>
                  <option value="Kampus">Kampus</option>
                  <option value="Regional">Regional</option>
                  <option value="Nasional">Nasional</option>
                  <option value="Internasional">Internasional</option>
                </select>
              </div>
              <div className="form-group">
                <label>Tahun</label>
                <input type="text" value={formData.year}
                  placeholder="Contoh: 2024"
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Nama Pemenang</label>
                <input type="text" value={formData.winner_name}
                  placeholder="Contoh: Tim E-Sports Mibnat"
                  onChange={(e) => setFormData({ ...formData, winner_name: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Foto Pemenang (Maks 1)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhotos}
                />
                {uploadingPhotos && <p className="text-sm text-secondary mt-2 flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Sedang mengunggah foto...</p>}
                {formData.photo && (
                  <div style={{ position: 'relative', width: '120px', height: '120px', marginTop: '10px' }}>
                    <img src={formData.photo} alt="Pemenang" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                    <button
                      type="button"
                      onClick={removePhoto}
                      style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'red', color: 'white', borderRadius: '50%', padding: '2px', cursor: 'pointer', border: 'none' }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}
              </div>
              <div className="form-group">
                <label>Keterangan</label>
                <textarea rows="3" value={formData.description}
                  placeholder="Deskripsi singkat tentang penghargaan..."
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal} disabled={saving || uploadingPhotos}>Batal</button>
                <button type="submit" className="btn btn-primary" disabled={saving || uploadingPhotos}>
                  {saving ? <><Loader2 size={16} className="animate-spin" /> Menyimpan...</> : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAchievements;
