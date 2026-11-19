import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';

import { AuthProvider } from '@/context/AuthContext';
import { SupportProvider } from '@/context/SupportContext';

import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';

import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';
import Organizaciones from '@/pages/Organizaciones';
import OrganizacionDetalle from '@/pages/OrganizacionDetalle';
import Facturacion from '@/pages/Facturacion';
import Administradores from '@/pages/Administradores';
import Usuarios from '@/pages/Usuarios';
import ExploradorDatos from '@/pages/ExploradorDatos';
import Parametrizacion from '@/pages/Parametrizacion';
import Auditoria from '@/pages/Auditoria';
import LogsSistema from '@/pages/LogsSistema';
import SoporteTecnico from '@/pages/SoporteTecnico';

function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Si ya está corriendo como PWA independiente o standalone, no mostrar banner
    if (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    ) {
      return;
    }

    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!showBanner || !deferredPrompt) return null;

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowBanner(false);
    }
    setDeferredPrompt(null);
  };

  return (
    <div className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-800 text-xs shadow-md sticky top-0 z-50">
      <div className="flex items-center space-x-2.5 min-w-0 pr-2">
        <img
          src="/assets/icon-192.png"
          alt="Zenda Manager"
          className="w-6 h-6 rounded-md object-contain shrink-0"
        />
        <span className="font-semibold text-slate-100 truncate">
          Instalar Zenda Manager en tu pantalla
        </span>
      </div>
      <div className="flex items-center space-x-2 shrink-0">
        <button
          type="button"
          onClick={handleInstallClick}
          className="px-3 py-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all shadow-sm active:scale-95 text-xs"
        >
          Instalar
        </button>
        <button
          type="button"
          onClick={() => setShowBanner(false)}
          className="text-slate-400 hover:text-white p-1 text-sm leading-none"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SupportProvider>
          <PwaInstallBanner />
          <Toaster richColors position="top-right" closeButton />
          <Routes>
            {/* Ruta pública de acceso */}
            <Route path="/login" element={<Login />} />

            {/* Rutas protegidas de Zenda Manager */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/organizaciones" element={<Organizaciones />} />
                <Route path="/organizaciones/:id" element={<OrganizacionDetalle />} />
                <Route path="/facturacion" element={<Facturacion />} />
                <Route path="/facturacion/aprobaciones" element={<Navigate to="/facturacion?tab=aprobaciones" replace />} />
                <Route path="/facturacion/organizaciones" element={<Navigate to="/facturacion?tab=organizaciones" replace />} />
                <Route path="/billing/approvals" element={<Navigate to="/facturacion?tab=aprobaciones" replace />} />
                <Route path="/billing/organizations" element={<Navigate to="/facturacion?tab=organizaciones" replace />} />
                <Route path="/administradores" element={<Administradores />} />
                <Route path="/usuarios" element={<Usuarios />} />
                <Route path="/explorador" element={<ExploradorDatos />} />
                <Route path="/parametrizacion" element={<Parametrizacion />} />
                <Route path="/auditoria" element={<Auditoria />} />
                <Route path="/logs" element={<LogsSistema />} />
                <Route path="/soporte" element={<SoporteTecnico />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SupportProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
