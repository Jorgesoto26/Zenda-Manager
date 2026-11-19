import React, { useState, useEffect } from 'react';
import {
  X,
  Check,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  RotateCw,
  ExternalLink,
  Download,
  Building2,
  User,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  FileText,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { getComprobanteSignedUrl } from '@/services/billingManagerService';
import { formatCurrency, formatDateTime } from '@/lib/utils';
import { toast } from 'sonner';

export function BillingComprobanteModal({
  isOpen,
  onClose,
  invoice,
  onValidate,
  actionLoading = false,
}) {
  const [signedImageUrl, setSignedImageUrl] = useState(null);
  const [loadingImage, setLoadingImage] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [actionNotes, setActionNotes] = useState('');
  const [confirmReject, setConfirmReject] = useState(false);

  useEffect(() => {
    if (!isOpen || !invoice) {
      setSignedImageUrl(null);
      setZoom(1);
      setRotation(0);
      setActionNotes('');
      setConfirmReject(false);
      return;
    }

    let isMounted = true;
    setLoadingImage(true);
    setImageError(false);
    setActionNotes('');
    setConfirmReject(false);

    if (invoice.comprobante_url) {
      getComprobanteSignedUrl(invoice.comprobante_url)
        .then((url) => {
          if (isMounted) {
            setSignedImageUrl(url);
            setLoadingImage(false);
          }
        })
        .catch(() => {
          if (isMounted) {
            setImageError(true);
            setLoadingImage(false);
          }
        });
    } else {
      setLoadingImage(false);
    }

    return () => {
      isMounted = false;
    };
  }, [isOpen, invoice]);

  if (!isOpen || !invoice) return null;

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 0.25, 0.5));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);
  const handleReset = () => {
    setZoom(1);
    setRotation(0);
  };

  const handleApprove = () => {
    onValidate({
      invoiceId: invoice.invoice_id || invoice.id,
      esValido: true,
      notas: actionNotes,
      organizacionId: invoice.organizacion_id,
    });
  };

  const handleReject = () => {
    if (!confirmReject) {
      setConfirmReject(true);
      return;
    }
    onValidate({
      invoiceId: invoice.invoice_id || invoice.id,
      esValido: false,
      notas: actionNotes || 'Comprobante rechazado por soporte técnico (ilegible o monto inconsistente)',
      organizacionId: invoice.organizacion_id,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
      <div className="relative z-50 w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-100 flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/80 px-4 sm:px-6 py-3 sm:py-4 bg-slate-50/50">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2">
            <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
              <FileText className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                Verificación de Comprobante
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 truncate">
                Org: <span className="font-semibold text-slate-700">{invoice.organizacion_nombre}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={actionLoading}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-600 transition-colors shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Body: Split view (Image preview on left, details and form on right) */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-y-auto divide-y md:divide-y-0 md:divide-x divide-slate-200">
          {/* Left Column: Image Viewer */}
          <div className="md:col-span-7 bg-slate-900/95 flex flex-col justify-between p-3 sm:p-4 min-h-[260px] sm:min-h-[350px] relative select-none">
            {/* Top Toolbar */}
            <div className="flex items-center justify-between gap-2 z-10 bg-slate-800/80 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-slate-700 text-slate-300 text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleZoomIn}
                  className="p-1 hover:text-white hover:bg-slate-700 rounded transition-colors"
                  title="Acercar (+)"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  className="p-1 hover:text-white hover:bg-slate-700 rounded transition-colors"
                  title="Alejar (-)"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleRotate}
                  className="p-1 hover:text-white hover:bg-slate-700 rounded transition-colors"
                  title="Rotar 90°"
                >
                  <RotateCw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-2 py-0.5 hover:text-white hover:bg-slate-700 rounded text-[11px] transition-colors"
                  title="Restablecer"
                >
                  {Math.round(zoom * 100)}%
                </button>
              </div>

              {signedImageUrl && (
                <div className="flex items-center gap-1.5">
                  <a
                    href={signedImageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 hover:text-white hover:bg-slate-700 rounded transition-colors flex items-center gap-1 text-[11px]"
                    title="Abrir imagen en pestaña nueva"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Ver original</span>
                  </a>
                  <a
                    href={signedImageUrl}
                    download={`comprobante_${invoice.organizacion_nombre || 'factura'}.jpg`}
                    className="p-1 hover:text-white hover:bg-slate-700 rounded transition-colors"
                    title="Descargar"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>

            {/* Image Canvas */}
            <div className="flex-1 flex items-center justify-center overflow-hidden my-3 min-h-[300px]">
              {loadingImage ? (
                <div className="flex flex-col items-center gap-2 text-slate-400">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-400" />
                  <span className="text-xs">Cargando comprobante...</span>
                </div>
              ) : signedImageUrl ? (
                <div
                  className="transition-transform duration-150 ease-out flex items-center justify-center max-h-[460px] max-w-full"
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`,
                  }}
                >
                  <img
                    src={signedImageUrl}
                    alt="Comprobante de pago"
                    className="max-h-[420px] max-w-full object-contain rounded-lg shadow-lg border border-slate-800"
                    onError={() => setImageError(true)}
                  />
                </div>
              ) : imageError ? (
                <div className="text-center p-6 text-slate-400">
                  <AlertTriangle className="h-8 w-8 text-amber-400 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-slate-200">No se pudo cargar la imagen</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    El archivo podría no existir en el Storage o el formato no es compatible.
                  </p>
                </div>
              ) : (
                <div className="text-center p-6 text-slate-400">
                  <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs font-semibold text-slate-300">Sin archivo adjunto</p>
                  <p className="text-[11px] text-slate-400 mt-1">El cliente no subió imagen de comprobante.</p>
                </div>
              )}
            </div>

            <div className="text-[11px] text-slate-400 text-center z-10">
              Ruta en Storage: <span className="font-mono text-slate-300">{invoice.comprobante_url || '—'}</span>
            </div>
          </div>

          {/* Right Column: Details & Actions */}
          <div className="md:col-span-5 p-4 sm:p-6 flex flex-col justify-between bg-white space-y-4 sm:space-y-5">
            <div className="space-y-4">
              {/* Financial Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Monto a Validar en Extracto
                </span>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-2xl font-black text-slate-900 tracking-tight">
                    {formatCurrency(invoice.total)}
                  </span>
                  <span className="text-xs font-semibold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full">
                    {invoice.num_vendedores} {invoice.num_vendedores === 1 ? 'ruta' : 'rutas'}
                  </span>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-200/60 flex justify-between text-xs text-slate-600">
                  <span>Precio unitario:</span>
                  <span className="font-medium text-slate-800">
                    {formatCurrency(invoice.precio_unitario || 40000)} / ruta
                  </span>
                </div>
                <div className="flex justify-between text-xs text-slate-600 mt-1">
                  <span>Período:</span>
                  <span className="font-medium text-slate-800">
                    Mes {invoice.periodo_mes} / {invoice.periodo_anio || new Date().getFullYear()}
                  </span>
                </div>
              </div>

              {/* Client & Bank Reference */}
              <div className="space-y-2 text-xs">
                <h4 className="font-bold text-slate-800 text-[11px] uppercase tracking-wider">
                  Datos de la Organización y Contacto
                </h4>
                <div className="bg-white border border-slate-200/80 rounded-xl p-3 space-y-2">
                  <div className="flex items-center gap-2 text-slate-700">
                    <User className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="font-medium">{invoice.admin_nombre || 'Sin asignar'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{invoice.admin_email || '—'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>{invoice.admin_telefono || '—'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600 pt-1 border-t border-slate-100">
                    <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                    <span>Reportado: {formatDateTime(invoice.fecha_confirmacion_cliente)}</span>
                  </div>
                  {invoice.referencia_pago && (
                    <div className="pt-1 border-t border-slate-100 text-slate-700">
                      <span className="font-semibold text-slate-500 block text-[10px] uppercase">
                        Referencia informada por cliente:
                      </span>
                      <span className="font-mono text-xs font-bold text-blue-700">
                        {invoice.referencia_pago}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Internal Notes / Rejection Reason */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Notas de Auditoría / Motivo (Opcional si aprueba, obligatorio si rechaza)
                </label>
                <textarea
                  value={actionNotes}
                  onChange={(e) => setActionNotes(e.target.value)}
                  placeholder="Ej. Transferencia verificada en extracto Bancolombia #9872..."
                  rows={3}
                  className="w-full text-xs rounded-xl border border-slate-300 p-2.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-slate-400 text-slate-800"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 border-t border-slate-200 space-y-2">
              {confirmReject ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 space-y-2 animate-fade-in">
                  <div className="flex items-start gap-2 text-xs text-red-800">
                    <AlertTriangle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                    <p>
                      ¿Confirmas el rechazo de este comprobante? La organización volverá a estado pendiente y se le solicitará subir un nuevo comprobante.
                    </p>
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setConfirmReject(false)}
                      disabled={actionLoading}
                    >
                      Cancelar
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={handleReject}
                      loading={actionLoading}
                    >
                      Confirmar Rechazo
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    className="border-red-200 text-red-600 hover:bg-red-50 text-xs h-10 px-4"
                    disabled={actionLoading}
                    onClick={handleReject}
                  >
                    Rechazar Comprobante
                  </Button>
                  <Button
                    type="button"
                    variant="default"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-10 px-5 shadow-sm shadow-emerald-600/30"
                    disabled={actionLoading}
                    loading={actionLoading}
                    onClick={handleApprove}
                  >
                    <Check className="h-4 w-4 mr-1.5" />
                    Aprobar Pago y Reactivar
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
