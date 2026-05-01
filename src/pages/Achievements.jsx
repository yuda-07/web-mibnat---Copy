import React, { useEffect, useState } from 'react';
import { Trophy, Star, Shield, Medal, Zap, Loader2 } from 'lucide-react';
import { apiUrl } from '../api';

const LEVEL_COLORS = {
  Nasional:     'from-yellow-400 to-orange-500',
  Regional:     'from-blue-400 to-primary',
  Kampus:       'from-secondary to-pink-500',
  Internasional:'from-purple-500 to-indigo-600',
};

const LEVEL_BADGE = {
  Nasional:     'bg-yellow-400/10 text-yellow-400 border-yellow-400/20',
  Regional:     'bg-blue-400/10 text-blue-400 border-blue-400/20',
  Kampus:       'bg-pink-400/10 text-pink-400 border-pink-400/20',
  Internasional:'bg-purple-400/10 text-purple-400 border-purple-400/20',
};

const CATEGORY_ICON = {
  'E-Sports':   <Zap className="w-7 h-7" />,
  Seni:         <Star className="w-7 h-7" />,
  Olahraga:     <Shield className="w-7 h-7" />,
  Akademik:     <Medal className="w-7 h-7" />,
};

const Achievements = () => {
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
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
    fetchAchievements();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-40 gap-4">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
      <span className="text-slate-400">Memuat penghargaan...</span>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center py-40">
      <p className="text-red-400">{error}</p>
    </div>
  );

  return (
    <div className="space-y-24 py-12">

      {/* ── Hero ── */}
      <section className="container mx-auto px-4">
        <div className="glass-panel p-12 lg:p-20 relative overflow-hidden">
          <div className="relative z-10 max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-400/10 border border-yellow-400/20 text-yellow-400 text-sm font-bold uppercase tracking-widest">
              <Trophy className="w-4 h-4" /> Prestasi &amp; Penghargaan
            </div>
            <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
              Bangga dengan <br />
              <span className="text-secondary italic">Pencapaian Kami</span>
            </h1>
            <p className="text-lg text-slate-400 leading-relaxed">
              Kumpulan penghargaan dan prestasi yang telah diraih oleh mahasiswa Divisi Minat &amp; Bakat
              di berbagai ajang kompetisi, mulai dari tingkat kampus hingga nasional.
            </p>
          </div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-400/5 blur-[100px] -z-10"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 blur-[100px] -z-10"></div>
          {/* Decorative trophy */}
          <Trophy className="absolute right-12 bottom-8 w-48 h-48 text-yellow-400/5 hidden lg:block" />
        </div>
      </section>

      {/* ── Daftar Penghargaan ── */}
      <section className="container mx-auto px-4">
        <div className="mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold mb-3 italic">Daftar Penghargaan</h2>
          <p className="text-slate-400">Total <span className="text-primary font-bold">{achievements.length}</span> penghargaan tercatat.</p>
        </div>

        {achievements.length === 0 ? (
          <div className="glass-panel p-20 text-center">
            <Trophy className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 text-xl">Belum ada penghargaan yang tercatat.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements.map((item) => {
              const gradient = LEVEL_COLORS[item.level] || 'from-slate-500 to-slate-700';
              const badge    = LEVEL_BADGE[item.level]  || 'bg-slate-400/10 text-slate-400 border-slate-400/20';
              const icon     = CATEGORY_ICON[item.category] || <Trophy className="w-7 h-7" />;
              return (
                <div key={item.id} className="glass-panel p-8 flex flex-col group hover:border-yellow-400/30 transition-all duration-300 hover:-translate-y-1">
                  {/* Icon + Level */}
                  <div className="flex items-start justify-between mb-6">
                    <div className={`p-4 rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg group-hover:scale-110 transition-transform`}>
                      {icon}
                    </div>
                    <span className={`text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${badge}`}>
                      {item.level || 'Kampus'}
                    </span>
                  </div>

                  {/* Photo (if any) */}
                  {item.photo && (
                    <div className="w-full aspect-video rounded-xl overflow-hidden mb-6 bg-white/5">
                      <img src={item.photo} alt="Pemenang" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                    </div>
                  )}

                  {/* Content */}
                  <div className="flex-grow space-y-2">
                    <p className="text-xs font-bold text-primary uppercase tracking-widest">{item.category}</p>
                    <h3 className="text-xl font-bold leading-snug group-hover:text-yellow-400 transition-colors">{item.title}</h3>
                    <p className="text-slate-400 text-sm">{item.event}</p>
                    {item.description && (
                      <p className="text-slate-500 text-sm leading-relaxed pt-2">{item.description}</p>
                    )}
                  </div>

                  {/* Year & Winner footer */}
                  <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-slate-400 font-semibold">
                    {item.winner_name && (
                      <span className="text-secondary">{item.winner_name}</span>
                    )}
                    {item.year && (
                      <span>Tahun {item.year}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default Achievements;
