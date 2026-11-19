export const ROLES_SOPORTE = {
  SUPERADMIN: 'superadmin',
  SOPORTE_TECNICO: 'soporte_tecnico',
  AUDITOR: 'auditor',
};

export const ESTADOS_ORGANIZACION = {
  ACTIVA: 'activa',
  SUSPENDIDA: 'suspendida',
  ARCHIVADA: 'archivada',
};

export const ESTADOS_FACTURACION = {
  PENDIENTE: 'pendiente',
  CONFIRMADO_CLIENTE: 'confirmado_cliente',
  PAGADO: 'pagado',
  ANULADO: 'anulado',
};

export const ESTADOS_FACTURACION_BADGES = {
  pendiente: {
    label: 'Pendiente',
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
  },
  confirmado_cliente: {
    label: 'Por Validar',
    bg: 'bg-amber-100 text-amber-800 border-amber-300',
    dot: 'bg-amber-500 animate-pulse',
  },
  pagado: {
    label: 'Pagada',
    bg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    dot: 'bg-emerald-500',
  },
  anulado: {
    label: 'Anulada',
    bg: 'bg-rose-100 text-rose-700 border-rose-200',
    dot: 'bg-rose-400',
  },
};

export const ESTADOS_MOROSIDAD_BADGES = {
  al_dia: {
    label: 'Al día',
    variant: 'success',
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
    description: 'La organización se encuentra al día en su facturación.',
  },
  en_revision: {
    label: 'En Revisión',
    variant: 'warning',
    bg: 'bg-blue-50 text-blue-700 border-blue-200',
    dot: 'bg-blue-500',
    description: 'Comprobante reportado. En proceso de validación por soporte.',
  },
  alerta_previa: {
    label: 'Alerta Previa',
    variant: 'default',
    bg: 'bg-sky-50 text-sky-700 border-sky-200',
    dot: 'bg-sky-500',
    description: 'Ventana de cobro abierta (a menos de 10 días del corte del 28).',
  },
  gracia_lectura: {
    label: 'Gracia (Solo Lectura)',
    variant: 'warning',
    bg: 'bg-amber-50 text-amber-800 border-amber-300',
    dot: 'bg-amber-500',
    description: 'Período de gracia activo (días 1 a 10 de mora). Operación en solo lectura.',
  },
  mora_critica: {
    label: 'Mora Crítica',
    variant: 'destructive',
    bg: 'bg-orange-50 text-orange-800 border-orange-300',
    dot: 'bg-orange-600 animate-pulse',
    description: 'Mora avanzada (días 11 a 18 de mora). Suspensión total inminente.',
  },
  suspendido: {
    label: 'Suspendido por Falta de Pago',
    variant: 'destructive',
    bg: 'bg-red-100 text-red-900 border-red-300',
    dot: 'bg-red-600',
    description: 'Superó 18 días de mora. Acceso a la aplicación móvil completamente bloqueado.',
  },
};

export const BILLING_CONFIG_DEFAULTS = {
  PRECIO_POR_RUTA: 40000,
  DIA_FACTURACION: 28,
  DIAS_ALERTA_PREVIO: 10,
  DIAS_GRACIA_LECTURA: 10,
  DIAS_BLOQUEO_TOTAL: 18,
};

export const ROLES_APP = {
  ADMIN: 'admin',
  VENDEDOR: 'vendedor',
  CLIENTE: 'cliente',
};

export const MODOS_APERTURA = {
  ADMIN_MASIVO: 'admin_masivo',
  VENDEDOR_DIA: 'vendedor_dia',
};

export const ESTADO_BADGES = {
  activa: {
    label: 'Activa',
    bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    dot: 'bg-emerald-500',
  },
  suspendida: {
    label: 'Suspendida',
    bg: 'bg-amber-50 text-amber-700 border-amber-200',
    dot: 'bg-amber-500',
  },
  archivada: {
    label: 'Archivada',
    bg: 'bg-slate-50 text-slate-600 border-slate-200',
    dot: 'bg-slate-400',
  },
};

