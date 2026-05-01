import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import PublicLayout from './layouts/PublicLayout';
import Home from './pages/Home';
import Organization from './pages/Organization';
import Events from './pages/Events';
import Achievements from './pages/Achievements';

import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminOrganization from './pages/admin/AdminOrganization';
import AdminEvents from './pages/admin/AdminEvents';
import AdminAchievements from './pages/admin/AdminAchievements';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rute Publik */}
        <Route path="/" element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="organization" element={<Organization />} />
          <Route path="events" element={<Events />} />
          <Route path="achievements" element={<Achievements />} />
        </Route>

        {/* Rute Admin Login */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Rute Admin (Dilindungi) */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="organization" element={<AdminOrganization />} />
          <Route path="events" element={<AdminEvents />} />
          <Route path="achievements" element={<AdminAchievements />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
