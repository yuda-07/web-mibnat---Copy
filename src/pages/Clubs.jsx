import React, { useEffect, useState } from 'react';
import { ArrowRight, Trophy, Camera, MonitorPlay, Music, Search, Filter } from 'lucide-react';
import { apiUrl } from '../api';

const ICONS = {
  Olahraga: <Trophy className="w-6 h-6" />,
  Kesenian: <Music className="w-6 h-6" />,
  Kreatif: <Camera className="w-6 h-6" />,
  Games: <MonitorPlay className="w-6 h-6" />
};

const Clubs = () => {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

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

  const filteredClubs = clubs.filter(club => 
    club.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    club.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-slate-400">Memuat data klub...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 space-y-16">
      <header className="max-w-3xl">
        <h1 className="text-4xl lg:text-6xl font-bold mb-6">
          Loka <span className="text-primary italic">Karya</span>
        </h1>
        <p className="text-lg text-slate-400">
          Temukan klub yang sesuai dengan passion kamu. Jangan ragu untuk mencoba hal baru dan berkembang bersama kami!
        </p>
      </header>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative w-full md:max-w-md group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Cari nama klub atau kategori..." 
            className="w-full bg-surface-light border border-white/10 rounded-2xl py-4 pl-12 pr-6 focus:outline-none focus:border-primary/50 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="btn btn-secondary py-4 px-6 flex items-center gap-2">
          <Filter className="w-5 h-5" /> Filter Kategori
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredClubs.length > 0 ? filteredClubs.map((club) => (
          <div key={club.id} className="glass-panel p-8 flex flex-col group hover:border-primary/30 transition-all">
            <div className="flex justify-between items-start mb-6">
              <div 
                className="p-4 rounded-2xl"
                style={{ backgroundColor: `${club.color || '#00458e'}20`, color: club.color || '#00458e' }}
              >
                {ICONS[club.category] || <MonitorPlay className="w-6 h-6" />}
              </div>
              <span className="text-xs font-bold uppercase tracking-widest text-slate-500">{club.category}</span>
            </div>
            <h3 className="text-2xl font-bold mb-4">{club.name}</h3>
            <p className="text-slate-400 mb-8 flex-grow leading-relaxed">
              {club.description}
            </p>
            <button className="flex items-center gap-2 text-primary font-bold hover:gap-3 transition-all group-hover:text-primary-light">
              Gabung Klub <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )) : (
          <div className="col-span-full py-20 text-center glass-panel">
            <p className="text-slate-400">Tidak ada klub yang ditemukan.</p>
          </div>
        )}
      </div>

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-secondary/20 to-primary/20 border border-white/5 p-12 lg:p-16">
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-3xl font-bold mb-4">Belum Menemukan yang Cocok?</h2>
          <p className="text-slate-400 mb-8 text-lg">
            Ajukan pembentukan klub baru atau jadilah bagian dari kepanitiaan Divisi Minat Bakat! Kami selalu terbuka untuk ide-ide baru.
          </p>
          <button className="btn btn-primary px-8 py-4">Formulir Pengajuan</button>
        </div>
        <div className="absolute top-1/2 right-[-10%] -translate-y-1/2 opacity-10">
          <Trophy className="w-96 h-96" />
        </div>
      </section>
    </div>
  );
};

export default Clubs;
