import React, { useState, useEffect, useCallback } from 'react';
import {
  Sliders,
  Plus,
  Percent,
  Calendar,
  ArrowDownCircle,
  ArrowUpCircle,
  Globe,
  Building2,
  CheckCircle2,
  AlertCircle,
  Edit2,
  Receipt,
  Save,
  CreditCard,
  DollarSign,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import {
  getConceptos,
  createConcepto,
  updateConcepto,
  toggleConceptoActivo,
} from '@/services/parametrizacionService';
import {
  getGlobalBillingConfig,
  updateGlobalBillingConfig,
} from '@/services/billingManagerService';
import { BillingMigrationBanner } from '@/components/billing/BillingMigrationBanner';
import { useSupport } from '@/context/SupportContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

const TABS = [
  { id: 'todos', label: 'Todos los Conceptos', icon: Sliders },
  { id: 'gasto', label: 'Conceptos de Gasto', icon: ArrowDownCircle },
  { id: 'ingreso', label: 'Conceptos de Ingreso', icon: ArrowUpCircle },
  { id: 'plazo', label: 'Plazos / Cuotas', icon: Calendar },
  { id: 'interes', label: 'Tasas de Interés', icon: Percent },
  { id: 'facturacion', label: 'Tarifas y Facturación Global', icon: Receipt },
];

export default function Parametrizacion() {
  const { selectedOrgId, selectedOrg } = useSupport();
  const { isSuperAdmin, rolSoporte } = useAuth();
  const [conceptos, setConceptos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('todos');

  // Modal Crear/Editar Concepto
  const [modalOpen, setModalOpen] = useState(false);
  const [editingConcepto, setEditingConcepto] = useState(null);
  const [formData, setFormData] = useState({
    tipo: 'gasto',
    nombre: '',
    valor: '',
    orden: 0,
    esGlobal: true,
  });
  const [saving, setSaving] = useState(false);

  // Estados de Configuración Global de Facturación
  const [billingConfig, setBillingConfig] = useState({
    precio_por_ruta_defecto: 40000,
    dia_facturacion: 28,
    dias_alerta_previo: 10,
    dias_gracia_lectura: 10,
    dias_bloqueo_total: 18,
    banco: 'Bancolombia',
    tipo_cuenta: 'Ahorros',
    numero_cuenta: '123-456789-00',
    titular_cuenta: 'REACTIVA S.A.S',
    nit_titular: '901.XXX.XXX-X',
  });
  const [billingLoading, setBillingLoading] = useState(false);
  const [billingSaving, setBillingSaving] = useState(false);
  const [billingNeedsMigration, setBillingNeedsMigration] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getConceptos({
        organizacionId: selectedOrgId,
        tipo: activeTab,
      });
      setConceptos(data);
    } catch (err) {
      toast.error('Error cargando catálogo de conceptos', { description: err.message });
    } finally {
      setLoading(false);
    }
  }, [selectedOrgId, activeTab]);

  const loadBillingConfig = useCallback(async () => {
    setBillingLoading(true);
    try {
      const res = await getGlobalBillingConfig();
      if (res.needsMigration) {
        setBillingNeedsMigration(true);
      }
      if (res.data) {
        setBillingConfig(res.data);
      }
    } catch (err) {
      toast.error('Error al cargar parámetros globales de facturación', { description: err.message });
    } finally {
      setBillingLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'facturacion') {
      loadBillingConfig();
    } else {
      loadData();
    }
  }, [activeTab, loadData, loadBillingConfig]);

  const handleSaveBilling = async (e) => {
    if (e?.preventDefault) e.preventDefault();
    if (!isSuperAdmin) {
      toast.error('Permiso denegado', {
        description: `Tu cuenta tiene rol "${rolSoporte || 'desconocido'}". Solo Superadministradores de Soporte Central pueden modificar los parámetros globales de facturación.`,
      });
      return;
    }

    setBillingSaving(true);
    try {
      await updateGlobalBillingConfig({
        precioPorRuta: billingConfig.precio_por_ruta_defecto,
        diaFacturacion: billingConfig.dia_facturacion,
        diasAlertaPrevio: billingConfig.dias_alerta_previo,
        diasGraciaLectura: billingConfig.dias_gracia_lectura,
        diasBloqueoTotal: billingConfig.dias_bloqueo_total,
        banco: billingConfig.banco,
        tipoCuenta: billingConfig.tipo_cuenta,
        numeroCuenta: billingConfig.numero_cuenta,
        titularCuenta: billingConfig.titular_cuenta,
        nitTitular: billingConfig.nit_titular,
      });
      toast.success('Parámetros globales de facturación actualizados correctamente');
      loadBillingConfig();
    } catch (err) {
      toast.error('Error al guardar configuración global', { description: err.message });
    } finally {
      setBillingSaving(false);
    }
  };

  const handleOpenCreate = () => {
    setEditingConcepto(null);
    setFormData({
      tipo: activeTab !== 'todos' ? activeTab : 'gasto',
      nombre: '',
      valor: '',
      orden: 0,
      esGlobal: !selectedOrgId,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (concepto) => {
    setEditingConcepto(concepto);
    setFormData({
      tipo: concepto.tipo,
      nombre: concepto.nombre || concepto.valor || '',
      valor: concepto.valor || '',
      orden: concepto.orden || 0,
      esGlobal: !concepto.organizacion_id,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nombre.trim()) {
      toast.error('El nombre del parámetro es obligatorio');
      return;
    }

    setSaving(true);
    try {
      const orgIdToAssign = formData.esGlobal ? null : selectedOrgId;

      if (editingConcepto) {
        await updateConcepto(editingConcepto.id, {
          nombre: formData.nombre.trim(),
          valor: formData.valor ? formData.valor.trim() : formData.nombre.trim(),
          orden: parseInt(formData.orden, 10) || 0,
          organizacion_id: orgIdToAssign,
        });
        toast.success('Parámetro actualizado correctamente');
      } else {
        await createConcepto({
          tipo: formData.tipo,
          nombre: formData.nombre.trim(),
          valor: formData.valor ? formData.valor.trim() : formData.nombre.trim(),
          orden: parseInt(formData.orden, 10) || 0,
          organizacionId: orgIdToAssign,
        });
        toast.success('Parámetro creado exitosamente');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error('Error al guardar parámetro', { description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (concepto) => {
    const nuevo = concepto.activo === false;
    try {
      await toggleConceptoActivo(concepto.id, nuevo);
      toast.success(
        `Parámetro ${nuevo ? 'activado' : 'desactivado'} con éxito`
      );
      loadData();
    } catch (err) {
      toast.error('Error al cambiar estado', { description: err.message });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Centro de Parametrización
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Administración centralizada de conceptos de movimientos, plazos de crédito e intereses
          </p>
        </div>
        {activeTab !== 'facturacion' && (
          <Button onClick={handleOpenCreate} className="gap-2 bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            <span>Nuevo Parámetro</span>
          </Button>
        )}
      </div>

      {/* Tabs por Tipo de Concepto */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto no-scrollbar whitespace-nowrap">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Vista de Facturación Global vs Catálogo de Conceptos */}
      {activeTab === 'facturacion' ? (
        <div className="space-y-6">
          {billingNeedsMigration && <BillingMigrationBanner />}

          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200/80 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900">
                  Parámetros Globales de Cobro & Facturación
                </h3>
                <Badge variant="outline" className="bg-blue-100/60 text-blue-700 border-blue-300 text-[10px]">
                  Vigencia Global
                </Badge>
              </div>
              <p className="text-xs text-slate-600 mt-1 max-w-2xl leading-relaxed">
                Esta tarifa base se aplica a todas las organizaciones creadas en la plataforma.
                Las organizaciones que tengan configurada una <span className="font-semibold text-slate-900">tarifa especial personalizada</span> facturarán con su propio valor pactado.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={loadBillingConfig}
                loading={billingLoading}
                className="text-xs"
              >
                Recargar
              </Button>
              <Button
                type="button"
                onClick={handleSaveBilling}
                loading={billingSaving}
                className="gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs"
              >
                <Save className="h-4 w-4" />
                <span>Guardar Parámetros</span>
              </Button>
            </div>
          </div>

          <form onSubmit={handleSaveBilling} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Card 1: Tarifa Base y Reglas de Corte */}
            <Card className="border border-slate-200 shadow-xs">
              <CardHeader className="pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-emerald-600" />
                  <div>
                    <CardTitle className="text-base font-bold text-slate-900">
                      Tarifa Estándar y Ciclo de Cobro
                    </CardTitle>
                    <p className="text-xs text-slate-500">
                      Reglas temporales para generación y bloqueo de servicio
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Precio Base por Ruta Activa / Mes (COP) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-xs text-slate-400 font-bold">$</span>
                    <Input
                      type="number"
                      min="0"
                      step="1000"
                      required
                      value={billingConfig.precio_por_ruta_defecto}
                      onChange={(e) =>
                        setBillingConfig({ ...billingConfig, precio_por_ruta_defecto: e.target.value })
                      }
                      className="pl-7 font-bold text-slate-900"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Actualmente: <span className="font-bold text-blue-600">{formatCurrency(billingConfig.precio_por_ruta_defecto || 0)} COP</span> mensuales por cada vendedor activo.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Día de Corte Mensual *
                    </label>
                    <Input
                      type="number"
                      min="1"
                      max="28"
                      required
                      value={billingConfig.dia_facturacion}
                      onChange={(e) =>
                        setBillingConfig({ ...billingConfig, dia_facturacion: e.target.value })
                      }
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Día del mes (1 al 28)</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Días de Alerta Previa
                    </label>
                    <Input
                      type="number"
                      min="0"
                      max="30"
                      required
                      value={billingConfig.dias_alerta_previo}
                      onChange={(e) =>
                        setBillingConfig({ ...billingConfig, dias_alerta_previo: e.target.value })
                      }
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Días previos al corte (ej. 10)</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Días de Gracia (Solo Lectura)
                    </label>
                    <Input
                      type="number"
                      min="0"
                      max="60"
                      required
                      value={billingConfig.dias_gracia_lectura}
                      onChange={(e) =>
                        setBillingConfig({ ...billingConfig, dias_gracia_lectura: e.target.value })
                      }
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Posteriores al vencimiento</p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Días para Suspensión Total
                    </label>
                    <Input
                      type="number"
                      min="0"
                      max="90"
                      required
                      value={billingConfig.dias_bloqueo_total}
                      onChange={(e) =>
                        setBillingConfig({ ...billingConfig, dias_bloqueo_total: e.target.value })
                      }
                    />
                    <p className="text-[10px] text-slate-400 mt-0.5">Bloqueo de acceso completo</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Card 2: Cuentas Bancarias Oficiales de Recaudo */}
            <Card className="border border-slate-200 shadow-xs">
              <CardHeader className="pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-blue-600" />
                  <div>
                    <CardTitle className="text-base font-bold text-slate-900">
                      Datos Bancarios Oficiales (Reactiva)
                    </CardTitle>
                    <p className="text-xs text-slate-500">
                      Información presentada en Zendapp para transferencias bancarias
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Entidad Bancaria *
                    </label>
                    <Input
                      required
                      value={billingConfig.banco}
                      onChange={(e) =>
                        setBillingConfig({ ...billingConfig, banco: e.target.value })
                      }
                      placeholder="Bancolombia"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Tipo de Cuenta *
                    </label>
                    <select
                      value={billingConfig.tipo_cuenta}
                      onChange={(e) =>
                        setBillingConfig({ ...billingConfig, tipo_cuenta: e.target.value })
                      }
                      className="w-full h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Ahorros">Cuenta de Ahorros</option>
                      <option value="Corriente">Cuenta Corriente</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Número de Cuenta *
                  </label>
                  <Input
                    required
                    value={billingConfig.numero_cuenta}
                    onChange={(e) =>
                      setBillingConfig({ ...billingConfig, numero_cuenta: e.target.value })
                    }
                    placeholder="123-456789-00"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Titular de la Cuenta *
                    </label>
                    <Input
                      required
                      value={billingConfig.titular_cuenta}
                      onChange={(e) =>
                        setBillingConfig({ ...billingConfig, titular_cuenta: e.target.value })
                      }
                      placeholder="REACTIVA S.A.S"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      NIT / Documento Titular *
                    </label>
                    <Input
                      required
                      value={billingConfig.nit_titular}
                      onChange={(e) =>
                        setBillingConfig({ ...billingConfig, nit_titular: e.target.value })
                      }
                      placeholder="901.XXX.XXX-X"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <Button
                    type="submit"
                    loading={billingSaving}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs gap-2"
                  >
                    <Save className="h-4 w-4" />
                    <span>Guardar Cambios de Facturación</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </form>
        </div>
      ) : (
        /* Tabla de Conceptos */
        <Card>
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="py-16 text-center text-sm text-slate-400">
              Cargando catálogo de parámetros...
            </div>
          ) : conceptos.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              No hay parámetros registrados para esta categoría.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200/80 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Parámetro / Concepto</th>
                  <th className="px-6 py-3.5">Categoría</th>
                  <th className="px-6 py-3.5">Valor Interno</th>
                  <th className="px-6 py-3.5">Ámbito</th>
                  <th className="px-6 py-3.5">Orden</th>
                  <th className="px-6 py-3.5">Estado</th>
                  <th className="px-6 py-3.5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {conceptos.map((c) => {
                  const isGlobal = !c.organizacion_id;
                  const isActivo = c.activo !== false;
                  return (
                    <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">
                          {c.nombre || c.valor}
                        </div>
                        <div className="text-xs text-slate-400">ID: {c.id}</div>
                      </td>

                      <td className="px-6 py-4">
                        <Badge variant="outline" className="text-xs capitalize font-medium">
                          {c.tipo}
                        </Badge>
                      </td>

                      <td className="px-6 py-4 text-xs font-mono text-slate-600">
                        {c.valor || '—'}
                      </td>

                      <td className="px-6 py-4">
                        {isGlobal ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                            <Globe className="h-3.5 w-3.5 text-blue-600" />
                            <span>Global (Plataforma)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-700 font-medium">
                            <Building2 className="h-3.5 w-3.5 text-amber-600" />
                            <span>{c.organizacion?.nombre || 'Organización'}</span>
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">{c.orden || 0}</td>

                      <td className="px-6 py-4">
                        <Badge
                          variant={isActivo ? 'success' : 'secondary'}
                          className="text-xs font-semibold"
                        >
                          {isActivo ? 'Activo' : 'Desactivado'}
                        </Badge>
                      </td>

                      <td className="px-6 py-4 text-right space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 text-xs bg-white"
                          onClick={() => handleOpenEdit(c)}
                        >
                          <Edit2 className="h-3.5 w-3.5 mr-1" />
                          <span>Editar</span>
                        </Button>

                        <Button
                          size="sm"
                          variant="ghost"
                          className={`h-8 text-xs ${
                            isActivo
                              ? 'text-amber-600 hover:text-amber-700 hover:bg-amber-50'
                              : 'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50'
                          }`}
                          onClick={() => handleToggle(c)}
                        >
                          {isActivo ? 'Desactivar' : 'Activar'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
      )}

      {/* Modal: Crear / Editar Parámetro */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingConcepto ? 'Editar Parámetro' : 'Nuevo Parámetro en Catálogo'}
        description="Define conceptos de gastos, plazos comerciales o tasas de interés disponibles en Zenda."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Categoría del Parámetro *
            </label>
            <select
              value={formData.tipo}
              disabled={!!editingConcepto}
              onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
              className="w-full h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
            >
              <option value="gasto">Gasto Operativo</option>
              <option value="ingreso">Ingreso de Caja</option>
              <option value="retiro">Retiro de Caja</option>
              <option value="plazo">Plazo / Frecuencia de Crédito</option>
              <option value="interes">Tasa de Interés</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre Visible en la App *
            </label>
            <Input
              required
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              placeholder="Ej. Combustible, 24 días, 20% mensual"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Valor Interno / Numérico
              </label>
              <Input
                value={formData.valor}
                onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                placeholder="Ej. 24, 0.20, Combustible"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Orden de Visualización
              </label>
              <Input
                type="number"
                value={formData.orden}
                onChange={(e) => setFormData({ ...formData, orden: e.target.value })}
              />
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-800">Parámetro Global</p>
                <p className="text-[11px] text-slate-500">
                  Si está marcado, estará disponible para todas las organizaciones de la plataforma.
                </p>
              </div>
              <input
                type="checkbox"
                checked={formData.esGlobal}
                onChange={(e) => setFormData({ ...formData, esGlobal: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={saving}>
              {editingConcepto ? 'Guardar Cambios' : 'Crear Parámetro'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

