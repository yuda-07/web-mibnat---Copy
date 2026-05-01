import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Search, X, Loader2, AlertTriangle } from 'lucide-react';
import { apiUrl } from '../../api';
import './AdminEvents.css';

const EMPTY_FORM = {
  title: '', category: 'Workshop', date: '', time: '', location: '', status: 'Terjadwal', description: '', photos: [],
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
        // Compress ke JPEG dan konversi ke Blob untuk diupload
        canvas.toBlob((blob) => {
          resolve(blob);
        }, 'image/jpeg', 0.7);
      };
    };
  });
};

const AdminEvents = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  // ── Fetch events from API ──────────────────────────────
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch(apiUrl('/api/events'));
      if (!response.ok) throw new Error('Gagal memuat data event.');
      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // ── Modal helpers ──────────────────────────────────────
  const openModal = (event = null) => {
    setEditingEvent(event);
    setFormData(event ? {
      title: event.title || '',
      category: event.category || 'Workshop',
      date: event.date || '',
      time: event.time || '',
      location: event.location || '',
      status: event.status || 'Terjadwal',
      description: event.description || '',
      photos: event.photos || [],
    } : EMPTY_FORM);
    setIsModalOpen(true);
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length + formData.photos.length > 4) {
      alert('Maksimal 4 foto per event.');
      return;
    }
    
    setUploadingPhotos(true);
    // Upload setiap file satu per satu ke Cloudinary melalui backend
    const uploadedUrls = [];
    for (const file of files) {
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

        if (!res.ok) throw new Error('Gagal unggah foto.');
        const data = await res.json();
        if (data.url) uploadedUrls.push(data.url);
      } catch (err) {
        console.error(err);
        alert('Gagal mengunggah salah satu foto.');
      }
    }

    setFormData((prev) => ({ ...prev, photos: [...prev.photos, ...uploadedUrls].slice(0, 4) }));
    setUploadingPhotos(false);
  };

  const removePhoto = (index) => {
    setFormData((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const closeModal = () => {
    setEditingEvent(null);
    setFormData(EMPTY_FORM);
    setIsModalOpen(false);
  };

  // ── Submit (Create / Update) ───────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingEvent
        ? apiUrl(`/api/events/${editingEvent.id}`)
        : apiUrl('/api/events');
      const method = editingEvent ? 'PUT' : 'POST';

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
        throw new Error(err.message || 'Gagal menyimpan event.');
      }

      await fetchEvents();
      closeModal();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // ── Delete ─────────────────────────────────────────────
  const handleDelete = async (eventId) => {
    if (!window.confirm('Hapus event ini? Tindakan tidak dapat dibatalkan.')) return;
    try {
      const response = await fetch(apiUrl(`/api/events/${eventId}`), { 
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
        throw new Error(err.message || 'Gagal menghapus event.');
      }
      setEvents((current) => current.filter((item) => item.id !== eventId));
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredEvents = events.filter((event) =>
    event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    event.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (event.location || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ── Render States ──────────────────────────────────────
  if (loading) return (
    <div className="admin-page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '12px' }}>
      <Loader2 size={28} className="animate-spin text-primary" />
      <span className="text-slate-400">Memuat data event...</span>
    </div>
  );

  if (error) return (
    <div className="admin-page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '300px', gap: '12px' }}>
      <AlertTriangle size={28} className="text-red-400" />
      <span className="text-red-400">{error}</span>
      <button className="btn btn-secondary" onClick={fetchEvents}>Coba Lagi</button>
    </div>
  );

  return (
    <div className="admin-page-container animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-gradient">Kelola Event</h1>
          <p>Tambahkan, ubah, atau hapus jadwal event kegiatan kampus.</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} /> Tambah Event Baru
        </button>
      </div>

      <div className="data-controls">
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari event..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <span className="text-slate-500 text-sm">{filteredEvents.length} event ditemukan</span>
      </div>

      {filteredEvents.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
          <p>Belum ada event. Klik <strong>"Tambah Event Baru"</strong> untuk memulai.</p>
        </div>
      ) : (
        <div className="events-cards-grid">
          {filteredEvents.map((event) => (
            <div key={event.id} className="admin-event-card glass-panel">
              <div className="event-card-header">
                <div>
                  <h3>{event.title}</h3>
                  <span className="badge category-badge">{event.category}</span>
                </div>
                <span className={`badge status-badge ${event.status === 'Selesai' ? 'status-done' : event.status === 'Dibatalkan' ? 'status-cancelled' : ''}`}>
                  {event.status}
                </span>
              </div>
              <p className="event-description">{event.description}</p>
              <div className="event-card-body">
                <div>
                  <strong>Tanggal</strong>
                  <p>{event.date} · {event.time}</p>
                </div>
                <div>
                  <strong>Lokasi</strong>
                  <p>{event.location}</p>
                </div>
              </div>
              <div className="club-card-footer">
                <button className="btn-link edit-btn" onClick={() => openModal(event)}>
                  <Edit size={16} /> Edit Event
                </button>
                <button className="icon-btn delete" title="Hapus Event" onClick={() => handleDelete(event.id)}>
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
              <h2>{editingEvent ? 'Edit Event' : 'Tambah Event Baru'}</h2>
              <button className="icon-btn" onClick={closeModal}><X size={20} /></button>
            </div>
            <form className="admin-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Judul Event *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Contoh: Workshop Desain Grafis"
                />
              </div>
              <div className="form-group">
                <label>Kategori</label>
                <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })}>
                  <option value="Rekrutmen">Rekrutmen</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Kompetisi">Kompetisi</option>
                  <option value="Sosialisasi">Sosialisasi</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div className="form-group">
                <label>Tanggal *</label>
                <input
                  type="text"
                  placeholder="Misal: 12 Jun 2026"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Waktu</label>
                <input
                  type="text"
                  placeholder="Misal: 16:00"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Lokasi</label>
                <input
                  type="text"
                  placeholder="Misal: Aula Utama"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}>
                  <option value="Terjadwal">Terjadwal</option>
                  <option value="Selesai">Selesai</option>
                  <option value="Dibatalkan">Dibatalkan</option>
                </select>
              </div>
              <div className="form-group">
                <label>Deskripsi</label>
                <textarea
                  rows="4"
                  placeholder="Deskripsikan detail event..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Dokumentasi (Max 4 Foto)</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  disabled={formData.photos?.length >= 4 || uploadingPhotos}
                />
                {uploadingPhotos && <p className="text-sm text-secondary mt-2 flex items-center gap-2"><Loader2 size={14} className="animate-spin" /> Sedang mengunggah foto...</p>}
                <div style={{ display: 'flex', gap: '10px', marginTop: '10px', flexWrap: 'wrap' }}>
                  {formData.photos?.map((photo, i) => (
                    <div key={i} style={{ position: 'relative', width: '80px', height: '80px' }}>
                      <img src={photo} alt={`doc-${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                      <button
                        type="button"
                        onClick={() => removePhoto(i)}
                        style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'red', color: 'white', borderRadius: '50%', padding: '2px', cursor: 'pointer', border: 'none' }}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal} disabled={saving || uploadingPhotos}>
                  Batal
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving || uploadingPhotos}>
                  {saving ? <><Loader2 size={16} className="animate-spin" /> Menyimpan...</> : 'Simpan Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEvents;
