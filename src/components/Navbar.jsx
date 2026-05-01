import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, Menu, X, Trophy } from 'lucide-react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setIsOpen(!isOpen);

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { name: 'Beranda', path: '/' },
    { name: 'Struktur', path: '/organization' },
    { name: 'Event', path: '/events' },
    { name: 'Penghargaan', path: '/achievements' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled ? 'py-3' : 'py-5'
    }`}>
      <div className="container mx-auto px-4">
        <div className={`glass-panel px-6 py-3 flex items-center justify-between border-white/10 ${
          scrolled ? 'bg-surface-light/80 shadow-2xl shadow-primary/10' : 'bg-surface-light/40'
        }`}>
          <Link to="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-primary/10 rounded-lg group-hover:bg-primary/20 transition-colors">
              <Trophy className="w-6 h-6 text-primary" />
            </div>
            <span className="text-xl font-bold font-heading tracking-tight">
              HMJ<span className="text-secondary ml-1">TI</span>
            </span>
          </Link>
          
          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link 
                key={link.path}
                to={link.path} 
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive(link.path) ? 'text-primary underline underline-offset-8 decoration-2' : 'text-slate-300'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <Link to="/admin/login" className="btn btn-orange text-sm">
              Gabung Kami
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button className="md:hidden p-2 text-slate-300 hover:text-white" onClick={toggleMenu}>
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu overlay */}
      <div className={`fixed inset-0 z-40 bg-surface/95 backdrop-blur-lg md:hidden transition-all duration-500 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}>
        <div className="flex flex-col items-center justify-center h-full gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.path}
              to={link.path} 
              className={`text-2xl font-bold font-heading transition-colors ${
                isActive(link.path) ? 'text-primary' : 'text-slate-300'
              }`}
              onClick={() => setIsOpen(false)}
            >
              {link.name}
            </Link>
          ))}
          <Link 
            to="/admin/login" 
            className="btn btn-orange px-10 py-4 text-lg"
            onClick={() => setIsOpen(false)}
          >
            Gabung Kami
          </Link>
          <button 
            className="absolute top-10 right-10 p-2 text-slate-300 hover:text-white" 
            onClick={() => setIsOpen(false)}
          >
            <X className="w-8 h-8" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
