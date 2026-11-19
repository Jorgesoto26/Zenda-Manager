import React, { useState, useEffect, useCallback } from 'react';
import {
  FileCheck2,
  RefreshCw,
  Building2,
  User,
  Phone,
  Mail,
  Calendar,
  AlertCircle,
  Clock,
  CheckCircle2,
  Receipt,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBillingManager } from '@/hooks/useBillingManager';
import { BillingComprobanteModal } from '@/components/billing/BillingComprobanteModal';
import { BillingMigrationBanner } from '@/components/billing/BillingMigrationBanner';
import { formatCurrency, formatDateTime } from '@/lib/utils';

export default function BillingApprovalsView() {
  const {
    loading,
    actionLoading,
    needsMigration,
    fetchPendingApprovals,
    validarPago,
  } = useBillingManager();

  const [invoices, setInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const loadData = useCallback(async () => {
    const res = await fetchPendingApprovals();
    if (res?.data) {
      setInvoices(res.data);
    }
  }, [fetchPendingApprovals]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleValidate = async ({ invoiceId, esValido, notas, organizacionId }) => {
    try {
      await validarPago(invoiceId, esValido, notas, organizacionId);
      setSelectedInvoice(null);
      await loadData();
    } catch {
      // Error is caught & alerted by hook
    }
  };

  const totalPendiente = invoices.reduce((acc, curr) => acc + Number(curr.total || 0), 0);

  return (
    <div className="space-y-6">
      {/* Banner de migración si aplica */}
      {needsMigration && <BillingMigrationBanner />}

      {/* Header & Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <span>Bandeja de Validación de Comprobantes</span>
            <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-0.5 rounded-full">
              {invoices.length} {invoices.length === 1 ? 'pendiente' : 'pendientes'}
            </span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Revisa las transferencias reportadas por los administradores de Zendapp y reactiva el servicio al instante.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {invoices.length > 0 && (
            <div className="bg-white border border-slate-200/80 rounded-xl px-4 py-2 shadow-xs text-right hidden md:block">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                Total por conciliar
              </span>
              <span className="text-base font-black text-slate-900">
                {formatCurrency(totalPendiente)}
              </span>
            </div>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={loadData}
            loading={loading}
            className="text-xs text-slate-600 gap-1.5"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Actualizar</span>
          </Button>
        </div>
      </div>

      {/* Grid of Invoices */}
      {loading && invoices.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs animate-pulse space-y-4">
              <div className="h-5 bg-slate-200 rounded-md w-3/4" />
              <div className="h-3 bg-slate-100 rounded-md w-1/2" />
              <div className="h-16 bg-slate-100 rounded-xl" />
              <div className="h-9 bg-slate-200 rounded-xl" />
            </div>
          ))}
        </div>
      ) : invoices.length === 0 ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center shadow-xs">
          <div className="h-14 w-14 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center mb-4">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="text-base font-bold text-slate-800">
            ¡Bandeja al día!
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            No hay comprobantes pendientes de validación en este momento. Todas las transferencias reportadas han sido conciliadas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {invoices.map((inv) => (
            <div
              key={inv.invoice_id}
              className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between border-t-4 border-t-amber-400 group"
            >
              <div>
                {/* Header card */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 text-base truncate group-hover:text-blue-600 transition-colors">
                      {inv.organizacion_nombre}
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      Período: Mes {inv.periodo_mes} / {inv.periodo_anio || new Date().getFullYear()}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs font-semibold bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full border border-blue-200/50">
                    {inv.num_vendedores} {inv.num_vendedores === 1 ? 'ruta' : 'rutas'}
                  </span>
                </div>

                {/* Admin metadata */}
                <div className="space-y-1.5 text-xs text-slate-600 mb-4 bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                  <div className="flex items-center gap-2">
                    <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="font-semibold text-slate-800 truncate">{inv.admin_nombre}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{inv.admin_telefono}</span>
                  </div>
                  {inv.referencia_pago && (
                    <div className="text-[11px] pt-1 border-t border-slate-200/60 font-mono text-blue-700 font-semibold truncate">
                      Ref: {inv.referencia_pago}
                    </div>
                  )}
                </div>

                {/* Price Box */}
                <div className="bg-slate-900 text-white rounded-xl p-3.5 mb-4">
                  <div className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">
                    Total a Validar en Banco
                  </div>
                  <div className="text-2xl font-black text-white tracking-tight mt-0.5">
                    {formatCurrency(inv.total)}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>Reportado {formatDateTime(inv.fecha_confirmacion_cliente)}</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <Button
                variant="default"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs h-10 shadow-sm"
                onClick={() => setSelectedInvoice(inv)}
              >
                Revisar Soporte y Validar
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Modal de Validación de Comprobante */}
      <BillingComprobanteModal
        isOpen={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        invoice={selectedInvoice}
        onValidate={handleValidate}
        actionLoading={actionLoading}
      />
    </div>
  );
}
