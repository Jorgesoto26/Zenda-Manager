import React, { useState, useEffect } from 'react';
import { Building2, ChevronDown, Check, Globe, RefreshCw, Menu, Smartphone } from 'lucide-react';
import { useSupport } from '@/context/SupportContext';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import { supabase } from '@/lib/supabase';
import { Badge } from '@/components/ui/Badge';

export function Topbar({ onToggleSidebar }) {
  const { selectedOrgId, setSelectedOrgId, selectedOrg } = useSupport();
  const { isInstallable, promptInstall } = usePWAInstall();
  const [orgs, setOrgs] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loadingOrgs, setLoadingOrgs] = useState(false);

  const fetchOrganizations = async () => {
    setLoadingOrgs(true);
    try {
      const { data, error } = await supabase
        .from('organizaciones')
        .select('id, nombre, nit, estado')
        .order('nombre', { ascending: true });

      if (!error && data) {
        setOrgs(data);
      }
    } catch (err) {
      console.warn('Error fetching orgs in Topbar:', err);
    } finally {
      setLoadingOrgs(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-3 sm:px-6 flex items-center justify-between z-30 shrink-0">
      {/* Lado izquierdo: Botón Menú Móvil + Selector de Organización */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 -ml-1 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
          aria-label="Abrir navegación"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Selector de Organización */}
        <div className="relative min-w-0">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-1.5 sm:gap-2.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors text-xs sm:text-sm font-medium text-slate-800 max-w-[200px] sm:max-w-xs md:max-w-md"
          >
            {selectedOrgId ? (
              <>
                <Building2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-blue-600 shrink-0" />
                <span className="truncate">{selectedOrg?.nombre || 'Organización'}</span>
                <Badge variant="outline" className="hidden sm:inline-flex text-[10px] py-0 px-1.5 bg-blue-50 text-blue-700 border-blue-200 shrink-0">
                  Filtro
                </Badge>
              </>
            ) : (
              <>
                <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-slate-500 shrink-0" />
                <span className="truncate">Todas las Orgs</span>
                <span className="text-[11px] text-slate-400 font-normal hidden sm:inline">({orgs.length})</span>
              </>
            )}
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 ml-0.5 shrink-0" />
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute left-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-white shadow-xl border border-slate-200/80 p-2 z-50 animate-in fade-in-0 zoom-in-95">
                <div className="px-3 py-2 border-b border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Seleccionar Ámbito
                  </span>
                  <button
                    onClick={fetchOrganizations}
                    title="Recargar"
                    className="text-slate-400 hover:text-slate-600"
                  >
                    <RefreshCw className={`h-3 w-3 ${loadingOrgs ? 'animate-spin' : ''}`} />
                  </button>
                </div>

                {/* Opción global */}
                <button
                  onClick={() => {
                    setSelectedOrgId(null);
                    setDropdownOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm transition-colors text-left mt-1 ${
                    !selectedOrgId
                      ? 'bg-blue-50 text-blue-700 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Globe className="h-4 w-4 text-slate-500" />
                    <span>Todas las organizaciones</span>
                  </div>
                  {!selectedOrgId && <Check className="h-4 w-4 text-blue-600" />}
                </button>

                <div className="my-1 border-t border-slate-100" />

                {/* Lista de organizaciones */}
                <div className="max-h-60 overflow-y-auto space-y-0.5">
                  {orgs.length === 0 ? (
                    <div className="px-3 py-4 text-center text-xs text-slate-400">
                      No hay organizaciones registradas
                    </div>
                  ) : (
                    orgs.map((org) => {
                      const isSelected = selectedOrgId === org.id;
                      return (
                        <button
                          key={org.id}
                          onClick={() => {
                            setSelectedOrgId(org.id);
                            setDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm transition-colors text-left ${
                            isSelected
                              ? 'bg-blue-50 text-blue-700 font-semibold'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <p className="truncate font-medium">{org.nombre}</p>
                            <p className="text-[10px] text-slate-400 truncate">
                              NIT: {org.nit || 'Sin NIT'}
                            </p>
                          </div>
                          {isSelected && <Check className="h-4 w-4 text-blue-600 shrink-0" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Indicadores del Sistema y Acceso PWA */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {isInstallable && (
          <button
            onClick={promptInstall}
            className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1.5 rounded-full border border-blue-200 transition-colors"
            title="Instalar Zenda Manager PWA"
          >
            <Smartphone className="h-3.5 w-3.5 text-blue-600" />
            <span className="hidden sm:inline">Instalar App</span>
          </button>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-medium text-slate-600 bg-slate-50 px-2 sm:px-3 py-1.5 rounded-full border border-slate-200">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
          <span className="hidden sm:inline">Supabase Conectado</span>
          <span className="sm:hidden font-mono text-[10px]">Online</span>
        </div>
      </div>
    </header>
  );
}
