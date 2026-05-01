import React, { useEffect, useState } from 'react';
import LazyImage from '../components/LazyImage';
import { Mail, AtSign, Globe, Camera as Instagram, Briefcase as Linkedin, Users } from 'lucide-react';
import { apiUrl } from '../api';

const Organization = () => {
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrganization = async () => {
      try {
        const response = await fetch(apiUrl('/api/organization'));
        if (!response.ok) {
          throw new Error('Gagal memuat data organisasi.');
        }
        const data = await response.json();
        setOrganization(data);
      } catch (err) {
        setError(err.message || 'Terjadi kesalahan saat memuat data.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrganization();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-slate-400">Memuat data organisasi...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="glass-panel p-8 inline-block text-red-400 border-red-400/20">
          {error}
        </div>
      </div>
    );
  }

  const teamMembers = organization?.teamMembers || [];

  return (
    <div className="container mx-auto px-4 py-12 space-y-16">
      <header className="max-w-3xl text-center mx-auto mb-20">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary text-sm font-bold mb-4 uppercase tracking-widest">
          The Team
        </div>
        <h1 className="text-4xl lg:text-6xl font-bold mb-6">
          Struktur <span className="text-primary italic">Organisasi</span>
        </h1>
        <p className="text-lg text-slate-400">
          Di balik setiap kegiatan luar biasa, ada tim yang berdedikasi tinggi. Kenali para pengurus Divisi Minat Bakat HMJ TI.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {teamMembers.map((member) => (
          <div key={member.id} className="group relative">
            <div className="glass-panel p-6 overflow-hidden flex flex-col items-center text-center transition-all duration-500 hover:-translate-y-2 group-hover:border-primary/50 group-hover:shadow-2xl group-hover:shadow-primary/10">
              <div className="relative w-40 h-40 mb-6 group-hover:scale-105 transition-transform duration-500">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary to-secondary rounded-2xl rotate-6 group-hover:rotate-12 transition-transform"></div>
                <div className="relative w-full h-full rounded-2xl overflow-hidden border-2 border-white/10">
                  <LazyImage src={member.image} alt={member.name} className="w-full h-full object-cover" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-white group-hover:text-primary transition-colors">{member.name}</h3>
                <div className="text-sm font-semibold text-secondary uppercase tracking-tighter">{member.role}</div>
                <p className="text-sm text-slate-400 line-clamp-3 mt-4 leading-relaxed">
                  {member.description}
                </p>
              </div>

              <div className="flex gap-4 mt-8 pt-6 border-t border-white/5 w-full justify-center">
                {member.instagram && (
                  <a href={member.instagram} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-primary transition-colors">
                    <Instagram size={20} />
                  </a>
                )}
                {member.linkedin && (
                  <a href={member.linkedin} target="_blank" rel="noreferrer" className="text-slate-500 hover:text-primary transition-colors">
                    <Linkedin size={20} />
                  </a>
                )}
                {member.email && (
                  <a href={`mailto:${member.email}`} className="text-slate-500 hover:text-primary transition-colors">
                    <Mail size={20} />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel p-12 lg:p-20 flex flex-col lg:flex-row items-center gap-12 bg-white/5 border-white/5">
        <div className="lg:w-2/3 space-y-6">
          <h2 className="text-3xl font-bold italic">Visi & Misi Kami</h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Menjadi wadah yang inklusif, kreatif, dan inspiratif bagi setiap mahasiswa Teknologi Informasi untuk mengeksplorasi potensi diri tanpa batas. Kami percaya bahwa setiap minat layak mendapatkan panggung untuk bersinar.
          </p>
          <div className="flex flex-wrap gap-4 pt-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
              <Users className="w-5 h-5 text-primary" />
              <span className="font-semibold text-sm">Kolaborasi</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10">
              <Instagram className="w-5 h-5 text-primary" />
              <span className="font-semibold text-sm">Publikasi</span>
            </div>
          </div>
        </div>
        <div className="lg:w-1/3 flex justify-center">
          <div className="relative w-48 h-48 animate-pulse">
            <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full"></div>
            <Users className="relative w-full h-full text-primary/40" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Organization;
