import React, { useState } from 'react';
import { AlertTriangle, Copy, Check, Terminal, ExternalLink } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { toast } from 'sonner';

export function BillingMigrationBanner() {
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const migrationPath = 'supabase/migrations/20261118000001_billing_system.sql';

  const handleCopyPath = () => {
    navigator.clipboard.writeText(migrationPath);
    setCopied(true);
    toast.success('Ruta copiada al portapapeles');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="bg-amber-50 border border-amber-200/80 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs animate-fade-in">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-amber-100 rounded-lg text-amber-700 shrink-0 mt-0.5 sm:mt-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-amber-900">
              Esquema de Base de Datos de Facturación Pendiente
            </h4>
            <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
              Las tablas <code className="bg-amber-100/70 px-1 py-0.5 rounded text-[11px] font-mono">billing_invoices</code> o las funciones RPC aún no han sido aplicadas en el proyecto Supabase conectado.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
          <Button
            size="sm"
            variant="outline"
            className="border-amber-300 text-amber-900 hover:bg-amber-100 text-xs"
            onClick={() => setModalOpen(true)}
          >
            <Terminal className="h-3.5 w-3.5 mr-1.5" />
            Ver Instrucciones
          </Button>
        </div>
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Instalación del Módulo de Facturación en Supabase"
        description="Aplica la migración SQL para habilitar las tablas de facturación, permisos de almacenamiento y RPCs."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4 text-sm text-slate-600">
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <h5 className="font-semibold text-slate-800 text-xs uppercase tracking-wider mb-2">
              Pasos para activar en Supabase:
            </h5>
            <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-700">
              <li>Abre tu consola de Supabase Dashboard en el proyecto activo.</li>
              <li>Ingresa a la sección <strong>SQL Editor</strong> en el menú lateral.</li>
              <li>Abre o copia el archivo de migración ubicado en:</li>
            </ol>
            <div className="mt-3 flex items-center justify-between bg-slate-900 text-slate-200 px-3 py-2 rounded-lg font-mono text-xs">
              <span className="truncate">{migrationPath}</span>
              <button
                onClick={handleCopyPath}
                className="ml-2 p-1 text-slate-400 hover:text-white transition-colors"
                title="Copiar ruta"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-800 space-y-1">
            <p className="font-semibold">¿Qué crea esta migración?</p>
            <ul className="list-disc list-inside space-y-0.5 text-blue-700">
              <li>Tablas <code className="font-mono">billing_config</code> y <code className="font-mono">billing_invoices</code></li>
              <li>Políticas RLS para administradores móviles y Soporte Central (Zero-Trust)</li>
              <li>Permiso en Storage bucket <code className="font-mono">Evidencias</code> para previsualizar comprobantes</li>
              <li>RPCs de validación de pago, generación de corte y bandeas de monitoreo</li>
            </ul>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="default" onClick={() => setModalOpen(false)}>
              Entendido
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
