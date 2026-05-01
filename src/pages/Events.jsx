import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Clock, Users, Zap, Star, Loader2, X, Image as ImageIcon } from 'lucide-react';
import { apiUrl } from '../api';

const CATEGORY_COLORS = {
  Rekrutmen:   'from-blue-500 to-primary',
  Workshop:    'from-secondary to-orange-600',
  Kompetisi:   'from-accent to-cyan-600',
  Sosialisasi: 'from-purple-500 to-pink-500',
  Lainnya:     'from-slate-500 to-slate-700',
};

const Events = () => {
  const [events, setEvents]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [selectedDocs, setSelectedDocs] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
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
    fetchEvents();
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center py-32 gap-4">
      <Loader2 className="w-8 h-8 animate-spin text-primary" />
      <span className="text-slate-400">Memuat event...</span>
    </div>
  );

  if (error) return (
    <div className="flex items-center justify-center py-32">
      <p className="text-red-400">{error}</p>
    </div>
  );

  return (
    <div className="space-y-24 py-12">

      {/* ── Hero ───────────────────────────────────────── */}
      <section className="container mx-auto px-4">
        <div className="glass-panel p-12 lg:p-20 relative overflow-hidden">
          <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-bold uppercase tracking-widest">
                <Zap className="w-4 h-4" /> Agenda &amp; Event
              </div>
              <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                Temukan Event <br />
                <span className="text-secondary italic">Paling Menarik</span>
              </h1>
              <p className="text-lg text-slate-400 leading-relaxed">
                Nikmati rangkaian acara Divisi Minat &amp; Bakat: workshop, kompetisi, dan rekrutmen
                yang siap mengasah kemampuan dan memperluas jaringanmu.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/clubs" className="btn btn-primary px-8 py-4">
                  Jelajahi Klub <ArrowRight className="w-5 h-5" />
                </Link>
                <a href="#list" className="btn btn-secondary px-8 py-4">Lihat Jadwal</a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="glass-panel-light p-8 space-y-4 text-center hover:bg-white/10 transition-colors">
                <Calendar className="w-10 h-10 text-primary mx-auto" />
                <div className="text-3xl font-bold">50+</div>
                <div className="text-sm text-slate-500 uppercase font-bold tracking-widest">Event / Tahun</div>
              </div>
              <div className="glass-panel-light p-8 space-y-4 text-center hover:bg-white/10 transition-colors">
                <Users className="w-10 h-10 text-secondary mx-auto" />
                <div className="text-3xl font-bold">1.2K</div>
                <div className="text-sm text-slate-500 uppercase font-bold tracking-widest">Partisipan</div>
              </div>
              <div className="col-span-2 glass-panel-light p-8 flex items-center justify-between hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-4 text-left">
                  <Star className="w-10 h-10 text-yellow-400" />
                  <div>
                    <div className="text-xl font-bold italic">Top Rated</div>
                    <div className="text-sm text-slate-500">Workshop &amp; Kompetisi</div>
                  </div>
                </div>
                <ArrowRight className="w-6 h-6 text-slate-600" />
              </div>
            </div>
          </div>

          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 blur-[100px] -z-10"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/10 blur-[100px] -z-10"></div>
        </div>
      </section>

      {/* ── Events List ────────────────────────────────── */}
      <section id="list" className="container mx-auto px-4">
        <div className="mb-16">
          <h2 className="text-3xl lg:text-5xl font-bold mb-4 italic">Jadwal Event Terbaru</h2>
          <p className="text-slate-400 text-lg">Jangan lewatkan kesempatan untuk bergabung di setiap momen berharga kami.</p>
        </div>

        <div className="space-y-8">
          {events.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <p className="text-xl">Belum ada event yang dijadwalkan.</p>
            </div>
          ) : events.map((event) => {
            const color     = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Lainnya;
            const dateParts = (event.date || '').split(' ');
            return (
              <div key={event.id} className="group relative overflow-hidden rounded-3xl transition-all duration-500 hover:-translate-y-1">
                <div className="glass-panel p-8 lg:p-12 border-white/5 flex flex-col lg:flex-row gap-12 items-center">

                  {/* Date Card */}
                  <div className={`w-32 h-32 shrink-0 rounded-2xl bg-gradient-to-br ${color} flex flex-col items-center justify-center text-white shadow-xl group-hover:scale-105 transition-transform`}>
                    <div className="text-4xl font-bold">{dateParts[0]}</div>
                    <div className="text-sm font-bold uppercase tracking-widest">{dateParts[1]}</div>
                  </div>

                  {/* Content */}
                  <div className="flex-grow space-y-4 text-center lg:text-left">
                    <span className="inline-block px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-primary uppercase tracking-widest">
                      {event.category}
                    </span>
                    <h3 className="text-2xl lg:text-4xl font-bold group-hover:text-primary transition-colors">{event.title}</h3>
                    <p className="text-slate-400 text-lg leading-relaxed max-w-3xl">{event.description}</p>
                    <div className="flex flex-wrap justify-center lg:justify-start gap-6 text-slate-500 pt-4 font-medium">
                      {event.time     && <div className="flex items-center gap-2"><Clock  className="w-5 h-5 text-secondary" /> {event.time} WIB</div>}
                      {event.location && <div className="flex items-center gap-2"><MapPin className="w-5 h-5 text-secondary" /> {event.location}</div>}
                    </div>
                  </div>

                  {/* Action */}
                  <button 
                    onClick={() => setSelectedDocs(event.photos || [])}
                    className="btn btn-primary px-10 py-4 shrink-0 shadow-none hover:shadow-primary/20"
                  >
                    Arsip Dokumentasi
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Bottom CTA ─────────────────────────────────── */}
      <section className="container mx-auto px-4 pb-12">
        <div className="glass-panel p-12 text-center bg-secondary/5 border-secondary/10">
          <h3 className="text-2xl font-bold mb-4">Ingin Menyelenggarakan Event?</h3>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            Jika klub kamu memiliki ide event menarik, ajukan sekarang untuk mendapatkan dukungan fasilitas dan promosi dari kami.
          </p>
          <button className="btn btn-secondary px-8 py-3">Hubungi Divisi Minat Bakat</button>
        </div>
      </section>
      {/* Modal Dokumentasi */}
      {selectedDocs !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in" onClick={() => setSelectedDocs(null)}>
          <div className="relative w-full max-w-4xl bg-surface p-8 rounded-3xl border border-white/10 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button 
              className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/10 rounded-full transition-colors"
              onClick={() => setSelectedDocs(null)}
            >
              <X className="w-6 h-6 text-slate-300" />
            </button>
            <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <ImageIcon className="text-primary" /> Dokumentasi Acara
            </h3>
            {selectedDocs.length === 0 ? (
              <div className="text-center py-16 text-slate-500 glass-panel">
                <p>Belum ada dokumentasi untuk acara ini.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedDocs.map((photo, i) => (
                  <div key={i} className="aspect-video rounded-xl overflow-hidden bg-white/5">
                    <img src={photo} alt={`Dokumentasi ${i+1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Events;
