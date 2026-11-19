import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  FileCheck2,
  Building2,
  Receipt,
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import BillingApprovalsView from './billing/BillingApprovalsView';
import BillingOrganizationsView from './billing/BillingOrganizationsView';
import { getPendingApprovals } from '@/services/billingManagerService';

export default function Facturacion() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'aprobaciones';
  const [pendingCount, setPendingCount] = useState(0);

  // Consultar conteo de pendientes para la pestaña
  useEffect(() => {
    let isMounted = true;
    getPendingApprovals()
      .then((res) => {
        if (isMounted && res?.data) {
          setPendingCount(res.data.length);
        }
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [currentTab]);

  const handleTabChange = (tab) => {
    setSearchParams({ tab });
  };

  return (
    <div className="space-y-6">
      {/* Title & Navigation Tabs */}
      <div className="border-b border-slate-200 pb-0">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
                <Receipt className="h-5 w-5" />
              </div>
              <span>Facturación de Organizaciones</span>
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Monitoreo de suscripciones mensuales ($40.000 COP / ruta activa) y validación de transferencias bancarias.
            </p>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-4 sm:gap-6 border-b border-slate-200 overflow-x-auto no-scrollbar whitespace-nowrap">
          <button
            type="button"
            onClick={() => handleTabChange('aprobaciones')}
            className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              currentTab === 'aprobaciones'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileCheck2 className="h-4 w-4 shrink-0" />
            <span>Validación de Comprobantes</span>
            {pendingCount > 0 && (
              <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleTabChange('organizaciones')}
            className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              currentTab === 'organizaciones'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Building2 className="h-4 w-4 shrink-0" />
            <span>Estado de Organizaciones</span>
          </button>
        </div>
      </div>

      {/* Tab Panels */}
      <div>
        {currentTab === 'aprobaciones' ? (
          <BillingApprovalsView />
        ) : (
          <BillingOrganizationsView />
        )}
      </div>
    </div>
  );
}
