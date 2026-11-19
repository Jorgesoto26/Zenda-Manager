import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Receipt,
  ShieldCheck,
  Users,
  Sliders,
  History,
  LifeBuoy,
  LogOut,
  ChevronRight,
  Database,
  Terminal,
  X,
  Download,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/utils';
import { getPendingApprovals } from '@/services/billingManagerService';

const navItems = [
  {
    label: 'Dashboard',
    path: '/',
    icon: LayoutDashboard,
  },
  {
    label: 'Organizaciones',
    path: '/organizaciones',
    icon: Building2,
  },
  {
    label: 'Facturación',
    path: '/facturacion',
    icon: Receipt,
    badgeKey: 'billing',
  },
  {
    label: 'Administradores',
    path: '/administradores',
    icon: ShieldCheck,
  },
  {
    label: 'Usuarios',
    path: '/usuarios',
    icon: Users,
  },
  {
    label: 'Explorador Datos',
    path: '/explorador',
    icon: Database,
  },
  {
    label: 'Parametrización',
    path: '/parametrizacion',
    icon: Sliders,
  },
  {
    label: 'Auditoría',
    path: '/auditoria',
    icon: History,
  },
  {
    label: 'Logs de Supabase',
    path: '/logs',
    icon: Terminal,
  },
  {
    label: 'Soporte Técnico',
    path: '/soporte',
    icon: LifeBuoy,
  },
];

export function Sidebar({ isOpen, onClose }) {
  const { soporteUser, signOut } = useAuth();
  const { isInstallable, isInstalled, promptInstall } = usePWAInstall();
  const navigate = useNavigate();
  const [pendingBillingCount, setPendingBillingCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const fetchCount = () => {
      getPendingApprovals()
        .then((res) => {
          if (isMounted && res?.data) {
            setPendingBillingCount(res.data.length);
          }
        })
        .catch(() => {});
    };

    fetchCount();
    const interval = setInterval(fetchCount, 60000); // 1 minuto
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <>
      {/* Backdrop overlay para pantallas móviles */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 max-w-[80vw] sm:w-72 bg-slate-900 text-slate-300 flex flex-col shrink-0 border-r border-slate-800 select-none transition-transform duration-300 ease-in-out lg:static lg:w-64 lg:translate-x-0',
          isOpen
            ? 'translate-x-0 shadow-2xl visible pointer-events-auto'
            : '-translate-x-full invisible pointer-events-none lg:visible lg:pointer-events-auto'
        )}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 sm:px-6 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-white p-1 flex items-center justify-center shadow-md shadow-black/20 shrink-0">
              <img src="/assets/logo.png" alt="Zenda" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-base text-white tracking-tight truncate">
                Zenda Manager
              </span>
              <span className="text-[11px] font-medium text-blue-400 uppercase tracking-wider truncate">
                Soporte Central
              </span>
            </div>
          </div>

          {/* Botón de cierre visible únicamente en móvil */}
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation List */}
        <div className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
            Módulos de Control
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group',
                    isActive
                      ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        'h-4 w-4 transition-transform group-hover:scale-110 shrink-0',
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                      )}
                    />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badgeKey === 'billing' && pendingBillingCount > 0 && (
                      <span className="bg-amber-400 text-slate-950 font-black text-[10px] px-1.5 py-0.2 rounded-full shadow-xs shrink-0">
                        {pendingBillingCount}
                      </span>
                    )}
                    {isActive && <ChevronRight className="h-3.5 w-3.5 text-blue-200 shrink-0" />}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Botón de Instalación PWA (Móvil / Escritorio) */}
        <div className="px-3 pb-2">
          {isInstalled ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800/40 border border-slate-700/60 text-xs text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span className="font-medium text-[11px]">PWA Instalada</span>
            </div>
          ) : (
            <button
              type="button"
              onClick={promptInstall}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-md shadow-blue-900/30 transition-all active:scale-[0.98]"
            >
              <Smartphone className="h-4 w-4 shrink-0" />
              <span>Instalar como App PWA</span>
            </button>
          )}
        </div>

        {/* User Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950/40">
          <div className="p-2.5 rounded-xl bg-slate-800/50 flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-slate-700 flex items-center justify-center text-white font-semibold text-sm shrink-0">
              {soporteUser?.nombre?.[0]?.toUpperCase() || 'S'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate">
                {soporteUser?.nombre || 'Operador'}
              </p>
              <p className="text-[11px] text-slate-400 truncate">{soporteUser?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Cerrar sesión"
              className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-950/30 transition-colors shrink-0"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2 px-1 flex justify-between items-center text-[10px] text-slate-500">
            <span>Versión 1.0.0 · PWA</span>
            <Badge variant="secondary" className="text-[10px] py-0 px-1.5 h-4 bg-slate-800 text-slate-300 border-slate-700">
              {soporteUser?.rol_soporte || 'soporte'}
            </Badge>
          </div>
        </div>
      </aside>
    </>
  );
}
