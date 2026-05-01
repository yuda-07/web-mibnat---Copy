import React from 'react';
import { Activity, Mail, MapPin, Camera as Instagram, Globe, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-surface-light border-t border-white/5 pt-16 pb-8">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
        
        <div className="col-span-1 md:col-span-1 space-y-6">
          <Link to="/" className="flex items-center gap-2">
            <Trophy className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold font-heading">
              HMJ<span className="text-secondary ml-1">TI</span>
            </span>
          </Link>
          <p className="text-slate-400 leading-relaxed">
            Wadah kolaborasi dan pengembangan potensi mahasiswa Teknologi Informasi dalam bidang minat dan bakat.
          </p>
          <div className="flex gap-4">
            <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-primary/20 transition-colors">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="#" className="p-2 rounded-full bg-white/5 hover:bg-primary/20 transition-colors">
              <Globe className="w-5 h-5" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6 text-lg">Navigasi</h4>
          <ul className="space-y-4 text-slate-400">
            <li><Link to="/" className="hover:text-primary transition-colors">Beranda</Link></li>
            <li><Link to="/organization" className="hover:text-primary transition-colors">Struktur Organisasi</Link></li>
            <li><Link to="/clubs" className="hover:text-primary transition-colors">Klub & Bakat</Link></li>
            <li><Link to="/events" className="hover:text-primary transition-colors">Event Mendatang</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6 text-lg">Layanan</h4>
          <ul className="space-y-4 text-slate-400">
            <li><a href="#" className="hover:text-primary transition-colors">Pendaftaran Klub</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Pengajuan Event</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Peminjaman Alat</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Dokumentasi</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-white font-bold mb-6 text-lg">Kontak</h4>
          <ul className="space-y-4 text-slate-400">
            <li className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary shrink-0" />
              <span>Gedung Jurusan TI, Lt. 2, Kampus Utama</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-primary shrink-0" />
              <span>hmjti@universitas.ac.id</span>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="container mx-auto px-4 pt-8 border-t border-white/5 text-center text-slate-500 text-sm">
        <p>&copy; {new Date().getFullYear()} Divisi Minat Bakat HMJ TI. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
