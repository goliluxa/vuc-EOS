import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { AuthProvider, RequireAuth } from './context/AuthContext';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { SettingPanelPage } from './pages/settingpanel/SettingPanelPage';
import { CadetPortalPage } from './pages/cadet/CadetPortalPage';
import { GuestCadetPage } from './pages/cadet/GuestCadetPage';
import { CadetLmsPage } from './pages/cadet/lms/CadetLmsPage';
import { StoragePage } from './pages/storage/StoragePage';
import { LIBRARY_EXTERNAL_URL } from './services/libraryService';

const LibraryRedirect: React.FC = () => {
  React.useEffect(() => {
    window.location.replace(LIBRARY_EXTERNAL_URL);
  }, []);
  return null;
};

export const App: React.FC = () => {
  return (
    <SiteSettingsProvider>
      <AuthProvider>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/portal" element={<RequireAuth><CadetPortalPage /></RequireAuth>} />
        <Route path="/cadet" element={<Navigate to="/portal" replace />} />
        <Route path="/cadet/guest" element={<GuestCadetPage />} />
        <Route path="/cadet/lms" element={<RequireAuth><CadetLmsPage /></RequireAuth>} />
        <Route path="/lms" element={<Navigate to="/cadet/lms" replace />} />
        <Route path="/storage" element={<RequireAuth roles={['teacher', 'admin']}><StoragePage /></RequireAuth>} />
        <Route path="/library" element={<LibraryRedirect />} />
        <Route path="/settingpanel" element={<RequireAuth roles={['admin']}><SettingPanelPage /></RequireAuth>} />
        <Route path="/settingspanel" element={<Navigate to="/settingpanel" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </AuthProvider>
    </SiteSettingsProvider>
  );
};
