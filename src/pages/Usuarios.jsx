import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  Filter,
  Building2,
  Shield,
  User,
  CheckCircle2,
  XCircle,
  Edit2,
  Key,
  Copy,
  Check,
  Eye,
  EyeOff,
  RefreshCw,
  Info,
  Mail,
  Phone,
  Crown,
  Layers,
  FolderTree,
  List,
  ChevronRight,
  ChevronDown,
  UserCheck,
  Briefcase,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Switch } from '@/components/ui/Switch';
import {
  getUsuarios,
  toggleUsuarioActivo,
  updateUsuario,
  updateUsuarioPassword,
} from '@/services/usuariosService';
import { getOrganizaciones } from '@/services/organizacionesService';
import { useSupport } from '@/context/SupportContext';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

const ROL_CONFIG = {
  admin: {
    label: 'Administrador',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    avatar: 'bg-blue-100 text-blue-700 border-blue-300',
    icon: Crown,
  },
  supervisor: {
    label: 'Supervisor',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    avatar: 'bg-amber-100 text-amber-700 border-amber-300',
    icon: Shield,
  },
  vendedor: {
    label: 'Vendedor / Ruta',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    avatar: 'bg-emerald-100 text-emerald-700 border-emerald-300',
    icon: User,
  },
  cobrador: {
    label: 'Cobrador',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    avatar: 'bg-purple-100 text-purple-700 border-purple-300',
    icon: Briefcase,
  },
  cliente: {
    label: 'Cliente',
    badge: 'bg-slate-50 text-slate-700 border-slate-200',
    avatar: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: User,
  },
};

export default function Usuarios() {
  const { selectedOrgId } = useSupport();
  const { isSuperAdmin } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [organizacionesList, setOrganizacionesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [rolFilter, setRolFilter] = useState('todos');
  const [estadoFilter, setEstadoFilter] = useState('todos');
  const [orgFilter, setOrgFilter] = useState('todos');
  const [viewMode, setViewMode] = useState('jerarquia'); // 'jerarquia' | 'plana'
  const [collapsedOrgs, setCollapsedOrgs] = useState({});

  // Modal: Editar Usuario Integral
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    nombre: '',
    apellido: '',
    rol: 'vendedor',
    superior_id: '',
    modo_apertura_caja: 'admin_masivo',
    dinero_max_caja: 0,
    dinero_max_venta: 0,
    dinero_max_gasto: 0,
    max_cuotas: 30,
    permite_borrar_venta: false,
    permite_modificar_pagos: false,
    motivo: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Modal: Gestión de Contraseña
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordUser, setPasswordUser] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Cargar lista de organizaciones para el filtro desplegable
  useEffect(() => {
    getOrganizaciones()
      .then((data) => setOrganizacionesList(data || []))
      .catch((err) => console.warn('Aviso cargando organizaciones para filtros:', err));
  }, []);

  const effectiveOrgId = selectedOrgId || (orgFilter !== 'todos' ? orgFilter : null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getUsuarios({
        organizacionId: effectiveOrgId,
        rol: rolFilter,
        estado: estadoFilter,
        search,
      });
      setUsuarios(data || []);
    } catch (err) {
      toast.error('Error cargando usuarios', { description: err.message });
    } finally {
      setLoading(false);
    }
  }, [effectiveOrgId, rolFilter, estadoFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleToggleActivo = async (user) => {
    const nuevo = user.activo === false;
    try {
      await toggleUsuarioActivo(user.id, nuevo);
      toast.success(`Usuario ${nuevo ? 'habilitado' : 'inhabilitado'} con éxito`);
      loadData();
    } catch (err) {
      toast.error('Error al actualizar estado', { description: err.message });
    }
  };

  const toggleCollapse = (orgId) => {
    setCollapsedOrgs((prev) => ({
      ...prev,
      [orgId]: !prev[orgId],
    }));
  };

  // Abrir Modal de Edición Completo
  const handleOpenEdit = (user) => {
    setEditingUser(user);
    setEditForm({
      nombre: user.nombre || '',
      apellido: user.apellido || '',
      rol: user.rol || 'vendedor',
      superior_id: user.superior_id || '',
      modo_apertura_caja: user.modo_apertura_caja || 'admin_masivo',
      dinero_max_caja: user.dinero_max_caja || 0,
      dinero_max_venta: user.dinero_max_venta || 0,
      dinero_max_gasto: user.dinero_max_gasto || 0,
      max_cuotas: user.max_cuotas || 30,
      permite_borrar_venta: !!user.permite_borrar_venta,
      permite_modificar_pagos: !!user.permite_modificar_pagos,
      motivo: '',
    });
    setEditModalOpen(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!editForm.nombre.trim()) {
      toast.error('El nombre es obligatorio');
      return;
    }

    setSavingEdit(true);
    try {
      await updateUsuario(editingUser.id, {
        nombre: editForm.nombre.trim(),
        apellido: editForm.apellido.trim(),
        rol: editForm.rol,
        superior_id: editForm.superior_id || null,
        modo_apertura_caja: editForm.modo_apertura_caja,
        dinero_max_caja: Number(editForm.dinero_max_caja) || 0,
        dinero_max_venta: Number(editForm.dinero_max_venta) || 0,
        dinero_max_gasto: Number(editForm.dinero_max_gasto) || 0,
        max_cuotas: Number(editForm.max_cuotas) || 30,
        permite_borrar_venta: Boolean(editForm.permite_borrar_venta),
        permite_modificar_pagos: Boolean(editForm.permite_modificar_pagos),
        motivo: editForm.motivo.trim() || 'Modificación de perfil y permisos desde Zenda Manager',
      });
      toast.success('Usuario actualizado con éxito');
      setEditModalOpen(false);
      loadData();
    } catch (err) {
      toast.error('Error al actualizar usuario', { description: err.message });
    } finally {
      setSavingEdit(false);
    }
  };

  // Abrir Modal de Contraseña
  const handleOpenPasswordModal = (user) => {
    setPasswordUser(user);
    setNewPassword('');
    setShowPassword(false);
    setCopiedPassword(false);
    setPasswordModalOpen(true);
  };

  const generateRandomPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
    let res = 'Zenda*';
    for (let i = 0; i < 4; i++) {
      res += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setNewPassword(res);
    setShowPassword(true);
  };

  const handleCopyPassword = () => {
    if (!newPassword) return;
    navigator.clipboard.writeText(newPassword);
    setCopiedPassword(true);
    toast.success('Contraseña copiada al portapapeles');
    setTimeout(() => setCopiedPassword(false), 2000);
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    if (!passwordUser) return;
    if (!newPassword || newPassword.length < 5) {
      toast.error('La contraseña debe tener al menos 5 caracteres');
      return;
    }

    setSavingPassword(true);
    try {
      await updateUsuarioPassword({
        userId: passwordUser.id,
        newPassword,
        motivo: `Restablecimiento de contraseña para ${passwordUser.nombre} ${passwordUser.apellido || ''}`.trim(),
      });
      toast.success('Contraseña actualizada con éxito');
      setPasswordModalOpen(false);
    } catch (err) {
      toast.error('Error al cambiar contraseña', { description: err.message });
    } finally {
      setSavingPassword(false);
    }
  };

  // Posibles superiores en la misma organización para el dropdown
  const posiblesSuperiores = usuarios.filter(
    (u) =>
      u.id !== editingUser?.id &&
      (u.rol === 'admin' || u.rol === 'supervisor') &&
      (!editingUser?.organizacion_id || u.organizacion_id === editingUser?.organizacion_id)
  );

  // KPIs resumen
  const stats = useMemo(() => {
    let admins = 0;
    let vendedores = 0;
    let activos = 0;
    let inactivos = 0;

    usuarios.forEach((u) => {
      if (u.rol === 'admin') admins++;
      if (u.rol === 'vendedor') vendedores++;
      if (u.activo !== false) activos++;
      else inactivos++;
    });

    return { total: usuarios.length, admins, vendedores, activos, inactivos };
  }, [usuarios]);

  // Estructura jerárquica: Agrupación por Organización -> Admin -> Colaboradores
  const hierarchicalData = useMemo(() => {
    const orgMap = new Map();

    organizacionesList.forEach((org) => {
      orgMap.set(org.id, {
        org,
        admins: [],
        collaborators: [],
        totalUsers: 0,
        activeRoutes: 0,
      });
    });

    const sinOrgUsers = [];

    usuarios.forEach((u) => {
      const orgId = u.organizacion_id;
      if (!orgId) {
        sinOrgUsers.push(u);
        return;
      }

      if (!orgMap.has(orgId)) {
        orgMap.set(orgId, {
          org: u.organizacion || {
            id: orgId,
            nombre: u.organizacion_nombre || 'Organización',
            estado: u.organizacion_estado || 'activa',
          },
          admins: [],
          collaborators: [],
          totalUsers: 0,
          activeRoutes: 0,
        });
      }

      const bucket = orgMap.get(orgId);
      bucket.totalUsers++;
      if (u.rol === 'vendedor' && u.activo !== false) {
        bucket.activeRoutes++;
      }

      if (u.rol === 'admin') {
        bucket.admins.push(u);
      } else {
        bucket.collaborators.push(u);
      }
    });

    let groups = Array.from(orgMap.values()).filter(
      (b) => b.totalUsers > 0 || (orgFilter !== 'todos' && b.org.id === orgFilter)
    );

    groups.sort((a, b) => (a.org.nombre || '').localeCompare(b.org.nombre || ''));

    return { groups, sinOrgUsers };
  }, [usuarios, organizacionesList, orgFilter]);

  return (
    <div className="space-y-6">
      {/* Header con Título y Switch de Modo de Vista */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Directorio de Usuarios</h1>
          <p className="text-sm text-slate-500 mt-1">
            Gestión centralizada de administradores, supervisores y vendedores organizada por estructura jerárquica
          </p>
        </div>

        {/* Selector de Vista: Jerarquía vs Lista Plana */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('jerarquia')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'jerarquia'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FolderTree className="h-3.5 w-3.5" />
            <span>Vista Jerárquica</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('plana')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              viewMode === 'plana'
                ? 'bg-white text-blue-700 shadow-xs border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Lista Plana</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Rápidos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 bg-white border border-slate-200/80 rounded-xl shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Total Usuarios
          </span>
          <span className="text-xl font-black text-slate-900 mt-0.5 block">{stats.total}</span>
        </div>
        <div className="p-3.5 bg-white border border-slate-200/80 rounded-xl shadow-2xs">
          <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider block">
            Administradores
          </span>
          <span className="text-xl font-black text-blue-700 mt-0.5 block">{stats.admins}</span>
        </div>
        <div className="p-3.5 bg-white border border-slate-200/80 rounded-xl shadow-2xs">
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider block">
            Rutas / Vendedores
          </span>
          <span className="text-xl font-black text-emerald-700 mt-0.5 block">{stats.vendedores}</span>
        </div>
        <div className="p-3.5 bg-white border border-slate-200/80 rounded-xl shadow-2xs">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            Activos en Sistema
          </span>
          <span className="text-xl font-black text-slate-800 mt-0.5 block">
            {stats.activos}{' '}
            <span className="text-xs font-normal text-slate-400">({stats.inactivos} inactivos)</span>
          </span>
        </div>
      </div>

      {/* Barra de Filtros */}
      <Card>
        <CardContent className="p-4 flex flex-col lg:flex-row items-center gap-3">
          {/* Búsqueda por texto (nombre, email, teléfono, org) */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Buscar por nombre, correo electrónico, teléfono u organización..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-slate-50 border-slate-200 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            {/* Filtro por Organización */}
            {!selectedOrgId && (
              <select
                value={orgFilter}
                onChange={(e) => setOrgFilter(e.target.value)}
                className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-[200px]"
              >
                <option value="todos">🏢 Todas las organizaciones</option>
                {organizacionesList.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.nombre}
                  </option>
                ))}
              </select>
            )}

            {/* Filtro por Rol */}
            <select
              value={rolFilter}
              onChange={(e) => setRolFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="todos">Todos los roles</option>
              <option value="admin">Administradores</option>
              <option value="vendedor">Vendedores</option>
              <option value="supervisor">Supervisores</option>
              <option value="cobrador">Cobradores</option>
              <option value="cliente">Clientes</option>
            </select>

            {/* Filtro por Estado */}
            <select
              value={estadoFilter}
              onChange={(e) => setEstadoFilter(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="todos">Todos los estados</option>
              <option value="activos">Solo activos</option>
              <option value="inactivos">Solo inhabilitados</option>
            </select>

            <Button
              size="sm"
              variant="outline"
              onClick={loadData}
              loading={loading}
              className="h-9 text-xs px-2.5 text-slate-600 gap-1"
              title="Recargar usuarios"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* VISTA 1: JERÁRQUICA POR ORGANIZACIÓN (Default) */}
      {viewMode === 'jerarquia' && (
        <div className="space-y-5">
          {loading && usuarios.length === 0 ? (
            <div className="p-16 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
              <RefreshCw className="h-7 w-7 animate-spin mx-auto mb-2 text-blue-600" />
              <span className="text-xs">Cargando estructura jerárquica de usuarios...</span>
            </div>
          ) : hierarchicalData.groups.length === 0 && hierarchicalData.sinOrgUsers.length === 0 ? (
            <div className="p-16 text-center text-slate-400 bg-white rounded-2xl border border-slate-200">
              <Users className="h-10 w-10 mx-auto mb-3 opacity-30 text-slate-400" />
              <p className="font-semibold text-slate-700 text-sm">No se encontraron usuarios</p>
              <p className="text-xs text-slate-400 mt-1">
                Prueba ajustando los filtros de búsqueda o el rol seleccionado.
              </p>
            </div>
          ) : (
            <>
              {hierarchicalData.groups.map(
                ({ org, admins, collaborators, totalUsers, activeRoutes }) => {
                  const isCollapsed = Boolean(collapsedOrgs[org.id]);
                  return (
                    <div
                      key={org.id}
                      className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden transition-all"
                    >
                      {/* Cabecera de Organización */}
                      <div className="p-4 sm:p-5 bg-slate-50/80 border-b border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-blue-600/10 border border-blue-200/60 flex items-center justify-center text-blue-600 shrink-0">
                            <Building2 className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <Link
                                to={`/organizaciones/${org.id}`}
                                className="font-bold text-slate-900 text-base hover:text-blue-600 transition-colors"
                              >
                                {org.nombre}
                              </Link>
                              {org.nit && (
                                <span className="text-[11px] text-slate-400 font-mono">
                                  NIT: {org.nit}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                {totalUsers} {totalUsers === 1 ? 'usuario' : 'usuarios'}
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                {activeRoutes} {activeRoutes === 1 ? 'ruta activa' : 'rutas activas'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-auto">
                          <Link
                            to={`/organizaciones/${org.id}`}
                            className="text-xs text-blue-600 hover:text-blue-700 font-medium px-2.5 py-1.5 rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-1"
                          >
                            <span>Detalle Org</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </Link>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toggleCollapse(org.id)}
                            className="text-xs h-8 px-2.5 text-slate-600 gap-1 bg-white"
                          >
                            {isCollapsed ? (
                              <>
                                <ChevronDown className="h-3.5 w-3.5" />
                                <span>Expandir</span>
                              </>
                            ) : (
                              <>
                                <ChevronDown className="h-3.5 w-3.5 rotate-180 transition-transform" />
                                <span>Colapsar</span>
                              </>
                            )}
                          </Button>
                        </div>
                      </div>

                      {!isCollapsed && (
                        <div className="p-4 sm:p-5 space-y-4">
                          {/* 1. Administrador Principal de la Organización */}
                          {admins.length > 0 ? (
                            <div className="space-y-2">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                👑 Administrador Principal de la Organización
                              </span>
                              {admins.map((adm) => (
                                <div
                                  key={adm.id}
                                  className="p-3.5 bg-gradient-to-r from-blue-50/70 via-indigo-50/30 to-white border border-blue-200/80 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs"
                                >
                                  <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                                      <Crown className="h-5 w-5" />
                                    </div>
                                    <div>
                                      <div className="flex items-center gap-2">
                                        <span className="font-bold text-slate-900 text-sm">
                                          {adm.nombre} {adm.apellido || ''}
                                        </span>
                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-300">
                                          Admin General
                                        </span>
                                      </div>
                                      <div className="flex flex-wrap items-center gap-3 mt-1 text-xs">
                                        {adm.email ? (
                                          <div className="flex items-center gap-1 text-blue-600 font-medium">
                                            <Mail className="h-3.5 w-3.5 text-blue-500" />
                                            <span className="font-mono">{adm.email}</span>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                navigator.clipboard.writeText(adm.email);
                                                toast.success('Correo copiado al portapapeles');
                                              }}
                                              className="text-slate-400 hover:text-slate-600 ml-0.5"
                                              title="Copiar correo"
                                            >
                                              <Copy className="h-3 w-3" />
                                            </button>
                                          </div>
                                        ) : (
                                          <span className="text-slate-400 italic">Sin correo</span>
                                        )}
                                        {adm.telefono && (
                                          <div className="flex items-center gap-1 text-slate-500">
                                            <Phone className="h-3 w-3 text-slate-400" />
                                            <span>{adm.telefono}</span>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-end gap-2 pt-2 md:pt-0 border-t md:border-t-0 border-blue-100">
                                    <Badge
                                      variant={adm.activo !== false ? 'success' : 'destructive'}
                                      className="text-xs"
                                    >
                                      {adm.activo !== false ? 'Habilitado' : 'Inhabilitado'}
                                    </Badge>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-8 text-xs bg-white text-slate-700 hover:text-blue-600"
                                      onClick={() => handleOpenEdit(adm)}
                                    >
                                      <Edit2 className="h-3.5 w-3.5 mr-1 text-slate-500" />
                                      <span>Editar</span>
                                    </Button>
                                    {isSuperAdmin && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="h-8 text-xs bg-white text-slate-700 hover:text-amber-600"
                                        onClick={() => handleOpenPasswordModal(adm)}
                                      >
                                        <Key className="h-3.5 w-3.5 mr-1 text-amber-500" />
                                        <span>Clave</span>
                                      </Button>
                                    )}
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      className={`h-8 text-xs ${
                                        adm.activo !== false
                                          ? 'text-red-600 hover:bg-red-50'
                                          : 'text-emerald-600 hover:bg-emerald-50'
                                      }`}
                                      onClick={() => handleToggleActivo(adm)}
                                    >
                                      {adm.activo !== false ? 'Inhabilitar' : 'Habilitar'}
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-xs text-amber-800 flex items-center gap-2">
                              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
                              <span>Esta organización aún no tiene un administrador principal asignado.</span>
                            </div>
                          )}

                          {/* 2. Equipo de Colaboradores (Vendedores, Supervisores, Cobradores) */}
                          <div className="space-y-2 pt-2">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                              👥 Rutas y Colaboradores Subordinados ({collaborators.length})
                            </span>

                            {collaborators.length === 0 ? (
                              <div className="p-6 text-center text-xs text-slate-400 bg-slate-50/50 rounded-xl border border-slate-100">
                                No hay vendedores ni colaboradores subordinados registrados para esta organización.
                              </div>
                            ) : (
                              <div className="border border-slate-200/80 rounded-xl overflow-x-auto shadow-2xs">
                                <table className="w-full text-left text-xs text-slate-700 min-w-[640px]">
                                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                                    <tr>
                                      <th className="py-2.5 px-4">Colaborador / Correo</th>
                                      <th className="py-2.5 px-4">Rol</th>
                                      <th className="py-2.5 px-4">Líder / Superior</th>
                                      <th className="py-2.5 px-4">Límites Clave</th>
                                      <th className="py-2.5 px-4 text-center">Estado</th>
                                      <th className="py-2.5 px-4 text-right">Acciones</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 bg-white">
                                    {collaborators.map((u) => {
                                      const isActivo = u.activo !== false;
                                      return (
                                        <tr
                                          key={u.id}
                                          className="hover:bg-slate-50/70 transition-colors"
                                        >
                                          <td className="py-3 px-4">
                                            <div className="flex items-center gap-2.5">
                                              <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 text-xs shrink-0">
                                                {u.nombre?.charAt(0) || 'U'}
                                              </div>
                                              <div>
                                                <div className="font-semibold text-slate-900 text-xs">
                                                  {u.nombre} {u.apellido || ''}
                                                </div>
                                                {u.email ? (
                                                  <div className="flex items-center gap-1 text-[11px] text-blue-600 font-medium mt-0.5">
                                                    <Mail className="h-2.5 w-2.5 text-blue-500 shrink-0" />
                                                    <span className="truncate max-w-[190px] font-mono" title={u.email}>
                                                      {u.email}
                                                    </span>
                                                    <button
                                                      type="button"
                                                      onClick={() => {
                                                        navigator.clipboard.writeText(u.email);
                                                        toast.success('Correo copiado');
                                                      }}
                                                      className="text-slate-400 hover:text-slate-600 ml-0.5"
                                                      title="Copiar correo"
                                                    >
                                                      <Copy className="h-2.5 w-2.5" />
                                                    </button>
                                                  </div>
                                                ) : u.telefono ? (
                                                  <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                                                    <Phone className="h-2.5 w-2.5 text-slate-400 shrink-0" />
                                                    <span>{u.telefono}</span>
                                                  </div>
                                                ) : (
                                                  <span className="text-[10px] text-slate-400 italic">
                                                    Sin correo
                                                  </span>
                                                )}
                                              </div>
                                            </div>
                                          </td>

                                          <td className="py-3 px-4">
                                            <Badge
                                              variant={
                                                u.rol === 'vendedor'
                                                  ? 'success'
                                                  : u.rol === 'supervisor'
                                                  ? 'warning'
                                                  : 'secondary'
                                              }
                                              className="text-[10px] capitalize font-bold"
                                            >
                                              {u.rol === 'vendedor' ? '🚚 Vendedor / Ruta' : u.rol}
                                            </Badge>
                                          </td>

                                          <td className="py-3 px-4 text-xs text-slate-600">
                                            {u.superior ? (
                                              <span className="font-medium text-slate-700">
                                                Reporta a: {u.superior.nombre}
                                              </span>
                                            ) : (
                                              <span className="text-slate-400 italic">
                                                Reporta a: Admin Principal
                                              </span>
                                            )}
                                          </td>

                                          <td className="py-3 px-4 text-[11px] text-slate-600">
                                            {u.rol === 'cliente' ? (
                                              <span className="text-slate-400 italic">N/A</span>
                                            ) : (
                                              <div className="space-y-0.5">
                                                <div>
                                                  <span className="text-slate-400">Máx Venta:</span>{' '}
                                                  <strong className="text-slate-800">
                                                    {formatCurrency(u.dinero_max_venta)}
                                                  </strong>
                                                </div>
                                                <div>
                                                  <span className="text-slate-400">Cuotas:</span>{' '}
                                                  <strong className="text-slate-800">
                                                    {u.max_cuotas || 30}
                                                  </strong>
                                                </div>
                                              </div>
                                            )}
                                          </td>

                                          <td className="py-3 px-4 text-center">
                                            <Badge
                                              variant={isActivo ? 'success' : 'destructive'}
                                              className="text-[10px]"
                                            >
                                              {isActivo ? 'Habilitado' : 'Inhabilitado'}
                                            </Badge>
                                          </td>

                                          <td className="py-3 px-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                              <Button
                                                size="sm"
                                                variant="outline"
                                                className="h-7 px-2 text-xs text-slate-700 hover:text-blue-600 bg-white"
                                                onClick={() => handleOpenEdit(u)}
                                                title="Editar información y permisos"
                                              >
                                                <Edit2 className="h-3 w-3" />
                                              </Button>
                                              {isSuperAdmin && (
                                                <Button
                                                  size="sm"
                                                  variant="outline"
                                                  className="h-7 px-2 text-xs text-slate-700 hover:text-amber-600 bg-white"
                                                  onClick={() => handleOpenPasswordModal(u)}
                                                  title="Cambiar contraseña"
                                                >
                                                  <Key className="h-3 w-3 text-amber-500" />
                                                </Button>
                                              )}
                                              <Button
                                                size="sm"
                                                variant="ghost"
                                                className={`h-7 px-2 text-xs ${
                                                  isActivo
                                                    ? 'text-red-600 hover:bg-red-50'
                                                    : 'text-emerald-600 hover:bg-emerald-50'
                                                }`}
                                                onClick={() => handleToggleActivo(u)}
                                                title={isActivo ? 'Inhabilitar' : 'Habilitar'}
                                              >
                                                {isActivo ? 'Inhabilitar' : 'Habilitar'}
                                              </Button>
                                            </div>
                                          </td>
                                        </tr>
                                      );
                                    })}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }
              )}

              {/* Usuarios Globales o Sin Organización Asignada */}
              {hierarchicalData.sinOrgUsers.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                  <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-base">🌐</span>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">
                          Usuarios Sin Organización Asignada ({hierarchicalData.sinOrgUsers.length})
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          Perfiles globales o pendientes de vinculación a una empresa
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {hierarchicalData.sinOrgUsers.map((u) => (
                      <div
                        key={u.id}
                        className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/60"
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 text-xs shrink-0">
                            {u.nombre?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 text-xs">
                              {u.nombre} {u.apellido || ''}
                            </div>
                            <div className="flex items-center gap-2 text-xs text-blue-600">
                              <Mail className="h-3 w-3 text-blue-500" />
                              <span className="font-mono">{u.email || 'Sin correo'}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs capitalize">
                            {u.rol}
                          </Badge>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs bg-white text-slate-700 hover:text-blue-600"
                            onClick={() => handleOpenEdit(u)}
                          >
                            <Edit2 className="h-3 w-3 mr-1" />
                            <span>Vincular / Editar</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* VISTA 2: LISTA PLANA (Tabla Estándar) */}
      {viewMode === 'plana' && (
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            {loading ? (
              <div className="p-12 text-center text-slate-400">
                <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-blue-600" />
                <span className="text-xs">Cargando directorio completo...</span>
              </div>
            ) : usuarios.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <Users className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium text-slate-600">No se encontraron usuarios</p>
                <p className="text-xs text-slate-400 mt-1">
                  Ajusta los filtros o comprueba la búsqueda
                </p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-6 py-3.5">Usuario / Correo Electrónico</th>
                    <th className="px-6 py-3.5">Rol</th>
                    <th className="px-6 py-3.5">Organización</th>
                    <th className="px-6 py-3.5">Líder / Superior</th>
                    <th className="px-6 py-3.5">Límites Clave</th>
                    <th className="px-6 py-3.5 text-center">Estado</th>
                    <th className="px-6 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {usuarios.map((u) => {
                    const isActivo = u.activo !== false;
                    const rolCfg = ROL_CONFIG[u.rol] || ROL_CONFIG.cliente;
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-3">
                            <div
                              className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 border ${rolCfg.avatar}`}
                            >
                              {u.rol === 'admin' ? (
                                <Crown className="h-4 w-4" />
                              ) : u.rol === 'supervisor' ? (
                                <Shield className="h-4 w-4" />
                              ) : (
                                u.nombre?.charAt(0) || 'U'
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 text-xs flex items-center gap-1.5 truncate">
                                <span>
                                  {u.nombre} {u.apellido || ''}
                                </span>
                                {u.rol === 'admin' && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-blue-100/70 text-blue-700 border border-blue-200 shrink-0">
                                    Admin
                                  </span>
                                )}
                              </div>
                              {u.email ? (
                                <div className="flex items-center gap-1 text-[11px] text-blue-600 font-medium mt-0.5">
                                  <Mail className="h-3 w-3 text-blue-500 shrink-0" />
                                  <span className="truncate max-w-[210px] font-mono" title={u.email}>
                                    {u.email}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(u.email);
                                      toast.success('Correo copiado al portapapeles');
                                    }}
                                    className="text-slate-400 hover:text-slate-600 ml-0.5"
                                    title="Copiar correo"
                                  >
                                    <Copy className="h-2.5 w-2.5" />
                                  </button>
                                </div>
                              ) : u.telefono ? (
                                <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                                  <Phone className="h-3 w-3 text-slate-400 shrink-0" />
                                  <span>{u.telefono}</span>
                                </div>
                              ) : (
                                <span className="text-[11px] text-slate-400 italic">
                                  Sin correo registrado
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${rolCfg.badge}`}
                          >
                            {u.rol === 'admin'
                              ? '👑 Admin'
                              : u.rol === 'vendedor'
                              ? '🚚 Vendedor'
                              : u.rol}
                          </span>
                        </td>

                        <td className="px-6 py-3.5 text-xs font-medium text-slate-700">
                          {u.organizacion?.nombre || (
                            <span className="text-slate-400 italic">Sin Org Asignada</span>
                          )}
                        </td>

                        <td className="px-6 py-3.5 text-xs text-slate-600">
                          {u.superior ? (
                            <span>{u.superior.nombre}</span>
                          ) : (
                            <span className="text-slate-400 italic">Raíz (Admin)</span>
                          )}
                        </td>

                        <td className="px-6 py-3.5 text-xs text-slate-600">
                          {u.rol === 'cliente' ? (
                            <span className="text-slate-400 italic">N/A</span>
                          ) : (
                            <div className="space-y-0.5 text-[11px]">
                              <div>
                                <span className="text-slate-400">Máx Venta:</span>{' '}
                                <strong>{formatCurrency(u.dinero_max_venta)}</strong>
                              </div>
                              <div>
                                <span className="text-slate-400">Cuotas:</span>{' '}
                                <strong>{u.max_cuotas || 30}</strong>
                              </div>
                            </div>
                          )}
                        </td>

                        <td className="px-6 py-3.5 text-center">
                          <Badge
                            variant={isActivo ? 'success' : 'destructive'}
                            className="text-[10px]"
                          >
                            {isActivo ? 'Habilitado' : 'Inhabilitado'}
                          </Badge>
                        </td>

                        <td className="px-6 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 text-xs bg-white text-slate-700 hover:text-blue-600"
                              onClick={() => handleOpenEdit(u)}
                              title="Editar información y permisos"
                            >
                              <Edit2 className="h-3.5 w-3.5 mr-1 text-slate-500" />
                              <span>Editar</span>
                            </Button>

                            {isSuperAdmin && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 text-xs bg-white text-slate-700 hover:text-amber-600"
                                onClick={() => handleOpenPasswordModal(u)}
                                title="Cambiar contraseña de acceso"
                              >
                                <Key className="h-3.5 w-3.5 mr-1 text-amber-500" />
                                <span>Clave</span>
                              </Button>
                            )}

                            <Button
                              size="sm"
                              variant="ghost"
                              className={`h-8 text-xs ${
                                isActivo
                                  ? 'text-red-600 hover:text-red-700 hover:bg-red-50'
                                  : 'text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50'
                              }`}
                              onClick={() => handleToggleActivo(u)}
                            >
                              {isActivo ? 'Inhabilitar' : 'Habilitar'}
                            </Button>
                          </div>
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

      {/* Modal 1: Editar Usuario Completo */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title="Editar Usuario"
        description={`Modifica datos personales, rol operativo y límites para ${editingUser?.nombre} ${editingUser?.apellido || ''}`}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre *</label>
              <Input
                required
                value={editForm.nombre}
                onChange={(e) => setEditForm({ ...editForm, nombre: e.target.value })}
                placeholder="Nombre"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Apellido</label>
              <Input
                value={editForm.apellido}
                onChange={(e) => setEditForm({ ...editForm, apellido: e.target.value })}
                placeholder="Apellido"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Rol Operativo</label>
              <select
                value={editForm.rol}
                onChange={(e) => setEditForm({ ...editForm, rol: e.target.value })}
                className="w-full h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="vendedor">Vendedor</option>
                <option value="supervisor">Supervisor</option>
                <option value="cobrador">Cobrador</option>
                <option value="admin">Administrador</option>
                <option value="cliente">Cliente</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Superior Jerárquico</label>
              <select
                value={editForm.superior_id}
                onChange={(e) => setEditForm({ ...editForm, superior_id: e.target.value })}
                className="w-full h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Sin superior (Raíz)</option>
                {posiblesSuperiores.map((sup) => (
                  <option key={sup.id} value={sup.id}>
                    {sup.nombre} {sup.apellido || ''} ({sup.rol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Modo de Apertura de Caja
            </label>
            <select
              value={editForm.modo_apertura_caja}
              onChange={(e) => setEditForm({ ...editForm, modo_apertura_caja: e.target.value })}
              className="w-full h-9 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="admin_masivo">Apertura Masiva por Administrador</option>
              <option value="vendedor_dia">Auto-apertura Diaria por Vendedor</option>
            </select>
          </div>

          <div className="border-t border-slate-100 pt-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Límites Financieros
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Dinero Máx en Caja</label>
                <Input
                  type="number"
                  value={editForm.dinero_max_caja}
                  onChange={(e) => setEditForm({ ...editForm, dinero_max_caja: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Dinero Máx Venta/Préstamo</label>
                <Input
                  type="number"
                  value={editForm.dinero_max_venta}
                  onChange={(e) => setEditForm({ ...editForm, dinero_max_venta: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Dinero Máx Gasto</label>
                <Input
                  type="number"
                  value={editForm.dinero_max_gasto}
                  onChange={(e) => setEditForm({ ...editForm, dinero_max_gasto: e.target.value })}
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500 block mb-1">Máx Cuotas Permitidas</label>
                <Input
                  type="number"
                  value={editForm.max_cuotas}
                  onChange={(e) => setEditForm({ ...editForm, max_cuotas: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
              Permisos Operativos Especiales
            </h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">Permite Borrar Ventas</span>
                  <span className="text-[11px] text-slate-500">Autorización para anular facturas registradas</span>
                </div>
                <Switch
                  checked={editForm.permite_borrar_venta}
                  onCheckedChange={(val) => setEditForm({ ...editForm, permite_borrar_venta: val })}
                />
              </div>

              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100">
                <div>
                  <span className="text-xs font-semibold text-slate-800 block">Permite Modificar Pagos</span>
                  <span className="text-[11px] text-slate-500">Autorización para rectificar abonos y comprobantes</span>
                </div>
                <Switch
                  checked={editForm.permite_modificar_pagos}
                  onCheckedChange={(val) => setEditForm({ ...editForm, permite_modificar_pagos: val })}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Motivo del Cambio (Auditoría)
            </label>
            <Input
              value={editForm.motivo}
              onChange={(e) => setEditForm({ ...editForm, motivo: e.target.value })}
              placeholder="Ej: Ajuste de límites por ascenso o nueva política"
            />
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setEditModalOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" loading={savingEdit} className="bg-blue-600 hover:bg-blue-700 text-white">
              Guardar Cambios
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Gestión de Contraseña y Recuperación Segura */}
      <Modal
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        title="Gestionar Contraseña de Usuario"
        description={`Restablece o genera una nueva credencial para ${passwordUser?.nombre} ${passwordUser?.apellido || ''}`}
      >
        <form onSubmit={handleSavePassword} className="space-y-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex gap-3 text-amber-900 text-xs">
            <Info className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-1">¿Por qué no es posible "ver" la contraseña anterior?</p>
              <p className="text-amber-800 leading-relaxed">
                Por estrictas directrices de seguridad de <strong>Supabase Auth (GoTrue)</strong>, las contraseñas se almacenan mediante <strong>hashes criptográficos irreversibles (bcrypt)</strong>. Nadie puede desencriptar la contraseña existente.
              </p>
              <p className="text-amber-800 font-medium mt-1.5">
                Genera o ingresa una contraseña temporal a continuación y cópiala con un clic para enviársela al usuario.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nueva Contraseña para el Usuario *
            </label>
            <div className="relative">
              <Input
                type={showPassword ? 'text' : 'password'}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 5 caracteres"
                className="pr-20 font-mono text-sm"
              />
              <div className="absolute right-1.5 top-1.5 flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                  title={showPassword ? 'Ocultar' : 'Mostrar'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
                {newPassword && (
                  <button
                    type="button"
                    onClick={handleCopyPassword}
                    className="p-1 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                    title="Copiar contraseña"
                  >
                    {copiedPassword ? (
                      <Check className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={generateRandomPassword}
              className="text-xs gap-1.5 bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Generar contraseña temporal segura</span>
            </Button>
            {newPassword && (
              <span className="text-[11px] text-emerald-600 font-medium">
                {copiedPassword ? '¡Copiada!' : 'Lista para copiar'}
              </span>
            )}
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <Button type="button" variant="outline" onClick={() => setPasswordModalOpen(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              loading={savingPassword}
              className="bg-amber-600 hover:bg-amber-700 text-white font-medium shadow-sm"
            >
              Establecer Nueva Contraseña
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
