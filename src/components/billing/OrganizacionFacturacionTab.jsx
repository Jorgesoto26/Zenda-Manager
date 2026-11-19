import React, { useState, useEffect, useCallback } from 'react';
import {
  Receipt,
  Plus,
  RefreshCw,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building2,
  Calendar,
  CreditCard,
  FileText,
  DollarSign,
  TrendingUp,
  Settings,
  Edit2,
  Sparkles,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { useBillingManager } from '@/hooks/useBillingManager';
import { BillingComprobanteModal } from '@/components/billing/BillingComprobanteModal';
import { BillingManualInvoiceModal } from '@/components/billing/BillingManualInvoiceModal';
import { BillingMigrationBanner } from '@/components/billing/BillingMigrationBanner';
import {
  ESTADOS_FACTURACION_BADGES,
  ESTADOS_MOROSIDAD_BADGES,
  BILLING_CONFIG_DEFAULTS,
} from '@/lib/constants';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';

export function OrganizacionFacturacionTab({ org, usuarios = [] }) {
  const {
    loading,
    actionLoading,
    needsMigration,
    fetchFacturasOrg,
    getBillingConfig,
    updateBillingConfig,
    generarFacturaManual,
    validarPago,
  } = useBillingManager();

  const [invoices, setInvoices] = useState([]);
  const [config, setConfig] = useState(null);
  const [selectedInvoiceForReview, setSelectedInvoiceForReview] = useState(null);
  const [manualInvoiceModalOpen, setManualInvoiceModalOpen] = useState(false);

  // Modal para configurar régimen de tarifa (especial vs estándar)
  const [rateModalOpen, setRateModalOpen] = useState(false);
  const [savingRate, setSavingRate] = useState(false);
  const [rateForm, setRateForm] = useState({
    tienePrecioEspecial: false,
    precioPorRuta: '40000',
  });

  // Vendedores activos
  const vendedoresActivos = usuarios.filter((u) => u.rol === 'vendedor' && u.activo !== false);

  const loadData = useCallback(async () => {
    if (!org?.id) return;
    try {
      const [invRes, cfgRes] = await Promise.all([
        fetchFacturasOrg(org.id),
        getBillingConfig(org.id),
      ]);
      setInvoices(invRes.data || []);
      setConfig(cfgRes.data);
      if (cfgRes.data) {
        setRateForm({
          tienePrecioEspecial: Boolean(cfgRes.data.tiene_precio_especial),
          precioPorRuta: cfgRes.data.precio_por_ruta ? String(cfgRes.data.precio_por_ruta) : '40000',
        });
      }
    } catch (err) {
      console.warn('Error cargando datos de facturación de organización:', err);
    }
  }, [org?.id, fetchFacturasOrg, getBillingConfig]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleGenerateManual = async (orgId, fechaCorte) => {
    await generarFacturaManual(orgId, fechaCorte);
    await loadData();
  };

  const handleValidateReceipt = async ({ invoiceId, esValido, notas, organizacionId }) => {
    await validarPago(invoiceId, esValido, notas, organizacionId);
    setSelectedInvoiceForReview(null);
    await loadData();
  };

  const handleSaveRate = async (e) => {
    e.preventDefault();
    setSavingRate(true);
    try {
      await updateBillingConfig(org.id, {
        tiene_precio_especial: rateForm.tienePrecioEspecial,
        precio_por_ruta: rateForm.tienePrecioEspecial && rateForm.precioPorRuta ? Number(rateForm.precioPorRuta) : null,
      });
      setRateModalOpen(false);
      await loadData();
    } catch (err) {
      console.error('Error guardando tarifa:', err);
    } finally {
      setSavingRate(false);
    }
  };

  const esEspecial = Boolean(config?.tiene_precio_especial);
  const precioPorRuta = (esEspecial && config?.precio_por_ruta) ? config.precio_por_ruta : BILLING_CONFIG_DEFAULTS.PRECIO_POR_RUTA;
  const diaFacturacion = config?.dia_facturacion || BILLING_CONFIG_DEFAULTS.DIA_FACTURACION;
  const proyeccionMensual = vendedoresActivos.length * precioPorRuta;

  const ultimaFactura = invoices.length > 0 ? invoices[0] : null;

  return (
    <div className="space-y-6">
      {needsMigration && <BillingMigrationBanner />}

      {/* Top Banner: Financial Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Régimen de Tarifa
              </span>
              <button
                type="button"
                onClick={() => setRateModalOpen(true)}
                className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 hover:underline"
              >
                <Edit2 className="h-3 w-3" />
                <span>Ajustar</span>
              </button>
            </div>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-2xl font-black text-slate-900">
                {formatCurrency(precioPorRuta)}
              </span>
              <span className="text-xs text-slate-500 font-medium">/ ruta</span>
            </div>
            <div className="mt-2">
              {esEspecial ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                  <Sparkles className="h-3 w-3" /> Tarifa Especial Personalizada
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                  Tarifa Estándar Global
                </span>
              )}
            </div>
          </div>
          <span className="text-[11px] text-slate-500 mt-2 block">
            {vendedoresActivos.length} ruta(s) activa(s) actualmente
          </span>
        </Card>

        <Card className="p-4 bg-white border border-slate-200/80 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Proyección Mensual
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {formatCurrency(proyeccionMensual)}
          </span>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Corte fijado el día {diaFacturacion} de cada mes
          </span>
        </Card>

        <Card className="p-4 bg-white border border-slate-200/80 shadow-xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Estado de Factura Reciente
          </span>
          {ultimaFactura ? (
            <div className="mt-1 space-y-1">
              <span className="text-base font-bold text-slate-900 block">
                {formatCurrency(ultimaFactura.total)}
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    ESTADOS_FACTURACION_BADGES[ultimaFactura.estado]?.bg || 'bg-slate-100 text-slate-700'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      ESTADOS_FACTURACION_BADGES[ultimaFactura.estado]?.dot || 'bg-slate-400'
                    }`}
                  />
                  {ESTADOS_FACTURACION_BADGES[ultimaFactura.estado]?.label || ultimaFactura.estado}
                </span>
                <span className="text-[11px] text-slate-400">
                  Vence: {formatDate(ultimaFactura.fecha_vencimiento)}
                </span>
              </div>
            </div>
          ) : (
            <span className="text-xs text-slate-400 mt-2 block italic">
              Sin facturas generadas
            </span>
          )}
        </Card>

        <Card className="p-4 bg-slate-900 text-white rounded-xl shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Generar Corte Manual
            </span>
            <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
              Emite o actualiza de inmediato la factura correspondiente al ciclo de corte.
            </p>
          </div>
          <Button
            size="sm"
            variant="default"
            className="mt-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-xs"
            onClick={() => setManualInvoiceModalOpen(true)}
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Generar Factura
          </Button>
        </Card>
      </div>

      {/* Facturas Table Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <CardTitle className="text-base font-bold text-slate-900">
              Historial de Facturas Mensuales
            </CardTitle>
            <p className="text-xs text-slate-500 mt-0.5">
              Registro cronológico de cobros emitidos a {org.nombre}
            </p>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="text-xs gap-1.5 text-slate-600"
            onClick={loadData}
            loading={loading}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Actualizar</span>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {loading && invoices.length === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-blue-500" />
              <span className="text-xs">Cargando facturas...</span>
            </div>
          ) : invoices.length === 0 ? (
            <div className="py-12 text-center text-slate-400 bg-slate-50/50">
              <Receipt className="h-10 w-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">Sin facturas emitidas</p>
              <p className="text-xs text-slate-400 mt-0.5 max-w-sm mx-auto">
                No se han generado facturas para esta organización. Puedes emitir la factura del mes en curso usando el botón "Generar Factura".
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 min-w-[700px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px] font-semibold">
                  <tr>
                    <th className="py-3 px-4">Período</th>
                    <th className="py-3 px-4">Fecha Emisión</th>
                    <th className="py-3 px-4">Vencimiento</th>
                    <th className="py-3 px-4 text-center">Rutas Cobradas</th>
                    <th className="py-3 px-4 text-right">Total Factura</th>
                    <th className="py-3 px-4 text-center">Estado</th>
                    <th className="py-3 px-4">Detalle / Validación</th>
                    <th className="py-3 px-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map((inv) => {
                    const badge = ESTADOS_FACTURACION_BADGES[inv.estado] || {
                      label: inv.estado,
                      bg: 'bg-slate-100 text-slate-700',
                      dot: 'bg-slate-400',
                    };

                    return (
                      <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 font-bold text-slate-900">
                          Mes {inv.periodo_mes} / {inv.periodo_anio}
                        </td>
                        <td className="py-3 px-4 text-slate-600 font-medium">
                          {formatDate(inv.fecha_emision)}
                        </td>
                        <td className="py-3 px-4 text-slate-600 font-medium">
                          {formatDate(inv.fecha_vencimiento)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700">
                            {inv.num_vendedores}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-black text-slate-900">
                          {formatCurrency(inv.total)}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.bg}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${badge.dot}`} />
                            {badge.label}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {inv.estado === 'pagado' ? (
                            <div className="text-[11px]">
                              <span className="text-emerald-700 font-bold flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" /> Validada por: {inv.validado_por || 'Soporte'}
                              </span>
                              {inv.fecha_validacion && (
                                <span className="text-slate-400 text-[10px] block">
                                  {formatDateTime(inv.fecha_validacion)}
                                </span>
                              )}
                            </div>
                          ) : inv.estado === 'confirmado_cliente' ? (
                            <div className="text-[11px]">
                              <span className="text-amber-700 font-bold flex items-center gap-1">
                                <Clock className="h-3 w-3" /> Comprobante reportado
                              </span>
                              {inv.fecha_confirmacion_cliente && (
                                <span className="text-slate-400 text-[10px] block">
                                  {formatDateTime(inv.fecha_confirmacion_cliente)}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 text-[11px] italic">
                              Pendiente de pago por el cliente
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          {inv.comprobante_url ? (
                            <Button
                              size="sm"
                              variant="default"
                              className={`text-xs h-7 px-2.5 gap-1 ${
                                inv.estado === 'confirmado_cliente'
                                  ? 'bg-amber-600 hover:bg-amber-700 text-white font-bold'
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                              }`}
                              onClick={() => {
                                setSelectedInvoiceForReview({
                                  ...inv,
                                  organizacion_nombre: org.nombre,
                                  admin_nombre: org.admin ? `${org.admin.nombre || ''} ${org.admin.apellido || ''}`.trim() : 'Admin',
                                  admin_telefono: org.admin?.telefono || org.telefono || '—',
                                  admin_email: org.admin?.email || org.email_contacto || '—',
                                });
                              }}
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span>{inv.estado === 'confirmado_cliente' ? 'Revisar & Aprobar' : 'Ver Comprobante'}</span>
                            </Button>
                          ) : (
                            <span className="text-slate-300 text-xs">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal Generar Factura Manual */}
      <BillingManualInvoiceModal
        isOpen={manualInvoiceModalOpen}
        onClose={() => setManualInvoiceModalOpen(false)}
        org={org}
        onGenerate={handleGenerateManual}
        loading={actionLoading}
      />

      {/* Modal Revisión de Comprobante */}
      <BillingComprobanteModal
        isOpen={Boolean(selectedInvoiceForReview)}
        onClose={() => setSelectedInvoiceForReview(null)}
        invoice={selectedInvoiceForReview}
        onValidate={handleValidateReceipt}
        actionLoading={actionLoading}
      />

      {/* Modal Ajustar Tarifa de la Organización */}
      <Modal
        isOpen={rateModalOpen}
        onClose={() => setRateModalOpen(false)}
        title={`Régimen de Tarifa: ${org?.nombre}`}
        description="Elige si esta organización factura con la tarifa estándar global o con un precio especial pactado."
      >
        <form onSubmit={handleSaveRate} className="space-y-4">
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900 block">
                  Tarifa Especial Personalizada
                </span>
                <span className="text-[11px] text-slate-500">
                  Activa para fijar un costo por ruta mensual distinto al general
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={rateForm.tienePrecioEspecial}
                  onChange={(e) =>
                    setRateForm({
                      ...rateForm,
                      tienePrecioEspecial: e.target.checked,
                      precioPorRuta: e.target.checked ? (rateForm.precioPorRuta || '35000') : '',
                    })
                  }
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {rateForm.tienePrecioEspecial ? (
              <div className="pt-2 border-t border-slate-200/80 space-y-1">
                <label className="block text-xs font-semibold text-amber-900">
                  ⭐ Tarifa Especial por Ruta (COP / mes) *
                </label>
                <Input
                  type="number"
                  min="0"
                  step="1000"
                  value={rateForm.precioPorRuta}
                  onChange={(e) => setRateForm({ ...rateForm, precioPorRuta: e.target.value })}
                  placeholder="Ej: 35000"
                  required
                />
                <p className="text-[11px] text-amber-700">
                  Cada corte mensual se liquidará multiplicando las rutas activas por este valor específico.
                </p>
              </div>
            ) : (
              <div className="pt-2 border-t border-slate-200/80">
                <p className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Tarifa Global Estándar:</span> Se aplicará el valor configurado en el Centro de Parametrización ($40.000 COP o el valor global vigente).
                </p>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRateModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" loading={savingRate}>
              Guardar Tarifa
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
