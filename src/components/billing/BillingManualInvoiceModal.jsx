import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Calendar, Building2, Info, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export function BillingManualInvoiceModal({
  isOpen,
  onClose,
  org,
  onGenerate,
  loading = false,
}) {
  const getDefaultCutoff = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}-28`;
  };

  const [fechaCorte, setFechaCorte] = useState(getDefaultCutoff());

  if (!isOpen || !org) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!fechaCorte) {
      toast.error('Debe seleccionar una fecha de corte');
      return;
    }

    try {
      await onGenerate(org.organizacion_id || org.id, fechaCorte);
      onClose();
    } catch {
      // Error handled in hook/service
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Generación Manual de Factura Mensual"
      description={`Emitir o recalcular factura de cobro para ${org.organizacion_nombre || org.nombre}`}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-slate-800">
            <Building2 className="h-4 w-4 text-blue-600" />
            <span>{org.organizacion_nombre || org.nombre}</span>
          </div>
          <p className="text-slate-600">
            Rutas activas en sistema:{' '}
            <span className="font-semibold text-slate-800">
              {org.rutas_activas ?? org.num_vendedores ?? '—'} rutas
            </span>
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Fecha de Corte / Ciclo de Facturación
          </label>
          <div className="relative">
            <input
              type="date"
              value={fechaCorte}
              onChange={(e) => setFechaCorte(e.target.value)}
              required
              className="w-full text-xs rounded-xl border border-slate-300 p-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-slate-800"
            />
            <Calendar className="absolute right-3 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Por defecto el corte opera el día 28 de cada mes calendario.
          </p>
        </div>

        <div className="p-3 bg-amber-50 border border-amber-200/80 rounded-xl text-xs text-amber-800 flex items-start gap-2.5">
          <Info className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold">Regla de Facturación de Rutas:</span>
            <p className="text-[11px] leading-relaxed text-amber-700">
              Solo se facturan los vendedores creados <strong>antes del 1er día del mes en curso</strong> ($40.000 COP c/u). Los vendedores nuevos creados durante el mes actual tendrán gracia hasta el corte siguiente.
            </p>
          </div>
        </div>

        <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button type="submit" variant="default" loading={loading}>
            Generar Factura
          </Button>
        </div>
      </form>
    </Modal>
  );
}
