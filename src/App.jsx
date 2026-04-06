import React, { useEffect, useMemo, useState } from 'react';

const MODULES = [
  'Dashboard',
  'Recepción',
  'Órdenes',
  'Abasto',
  'Piso',
  'Calidad',
  'Cierre',
  'Reportes',
  'Catálogos',
];

const STATUS_META = {
  RECEPCION: { label: 'Recepción', progress: 10, color: '#0f4c81' },
  VALIDACION: { label: 'Validación', progress: 20, color: '#1d6fb8' },
  ESPERA_ABASTO: { label: 'Espera de abasto', progress: 30, color: '#d97706' },
  ASIGNADA: { label: 'Asignada', progress: 40, color: '#7c3aed' },
  HOJALATERIA: { label: 'Hojalatería', progress: 55, color: '#2563eb' },
  PINTURA: { label: 'Pintura', progress: 70, color: '#db2777' },
  MECANICA: { label: 'Mecánica / Armado', progress: 82, color: '#0f766e' },
  INSPECCION: { label: 'Inspección', progress: 90, color: '#059669' },
  LISTA_ENTREGA: { label: 'Lista para entrega', progress: 96, color: '#16a34a' },
  ENTREGADA: { label: 'Entregada', progress: 100, color: '#14532d' },
};

const FLOW = ['RECEPCION','VALIDACION','ESPERA_ABASTO','ASIGNADA','HOJALATERIA','PINTURA','MECANICA','INSPECCION','LISTA_ENTREGA','ENTREGADA'];

const TECHS = ['J. Ruiz', 'L. Medina', 'C. Ortega', 'M. López', 'A. Vázquez'];
const AREAS = ['Recepción', 'Valuación', 'Hojalatería', 'Pintura', 'Mecánica', 'Calidad', 'Administración'];
const INSURERS = ['PART', 'QLTS', 'GNP', 'AXA', 'HDI'];
const USERS = [
  { user: 'admin', pass: '1234', name: 'Administrador RAI', role: 'Administrador' },
  { user: 'recepcion', pass: '1234', name: 'Recepción RAI', role: 'Recepción' },
  { user: 'jefetaller', pass: '1234', name: 'Jefe de Taller', role: 'Jefe de Taller' },
];

const INITIAL_ORDERS = [
  seedOrder({ orden: 33603, torre: 'T-29', marca: 'MG', tipo: 'RX5', color: 'BLANCO', anio: 2024, placas: 'MVE-254A', cia: 'PART', ajustador: '-', cliente: 'Cliente Demo 1', valuador: 'VL', reporte: '-', taller: 'P26M', status: 'RECEPCION', stageNote: 'Unidad recién ingresada' }),
  seedOrder({ orden: 33604, torre: 'T-77', marca: 'MAZDA', tipo: 'MAZDA 3', color: 'GRIS', anio: 2012, placas: 'AEK-280E', cia: 'QLTS', ajustador: '-', cliente: 'Cliente Demo 2', valuador: 'OR', reporte: '4252032425', taller: 'AQLS', status: 'VALIDACION', stageNote: 'Pendiente de validar expediente y autorización' }),
  seedOrder({ orden: 33605, torre: 'T-78', marca: 'SUZUKI', tipo: 'BALENO', color: 'AZUL', anio: 2023, placas: 'ABD-124F', cia: 'QLTS', ajustador: 'M.E. Zerendieta', cliente: 'Cliente Demo 3', valuador: 'VL', reporte: '4252222033', taller: 'P26M', status: 'ESPERA_ABASTO', stageNote: 'Esperando faro y fascia' }),
  seedOrder({ orden: 33606, torre: 'T-79', marca: 'CHEVROLET', tipo: 'CAPTIVA', color: 'GRIS', anio: 2008, placas: 'GTC-9688', cia: 'QLTS', ajustador: 'H.G. Muñoz', cliente: 'Cliente Demo 4', valuador: 'OR', reporte: '4251991698', taller: 'AQLS', status: 'ASIGNADA', stageNote: 'Lista para bajar a piso' }),
  seedOrder({ orden: 33607, torre: 'T-80', marca: 'RENAULT', tipo: 'MEGANE II', color: 'ALUMINIO', anio: 2005, placas: 'AFM-520A', cia: 'QLTS', ajustador: 'E. García', cliente: 'Cliente Demo 5', valuador: 'VL', reporte: '4252103523', taller: 'P26M', status: 'HOJALATERIA', stageNote: 'Trabajo estructural lateral' }),
  seedOrder({ orden: 33608, torre: 'T-81', marca: 'CHEVROLET', tipo: 'ONIX', color: 'BLANCO', anio: 2021, placas: 'ACW-767G', cia: 'QLTS', ajustador: 'E. García', cliente: 'Cliente Demo 6', valuador: 'OR', reporte: '4260001510', taller: 'AQLS', status: 'PINTURA', stageNote: 'Unidad en preparación y color' }),
  seedOrder({ orden: 33609, torre: 'T-82', marca: 'HONDA MOTO', tipo: 'CARGO 150', color: 'ROJO', anio: 2020, placas: '20CPY2', cia: 'QLTS', ajustador: 'O.E. González', cliente: 'Cliente Demo 7', valuador: 'JZ', reporte: '4252233905', taller: 'AQLS', status: 'INSPECCION', stageNote: 'Pendiente checklist final' }),
  seedOrder({ orden: 33610, torre: 'T-83', marca: 'NISSAN', tipo: 'TIIDA', color: 'TINTO', anio: 2015, placas: 'PFT-051Y', cia: 'QLTS', ajustador: '-', cliente: 'Cliente Demo 8', valuador: 'JZ', reporte: '4252245585', taller: 'AQLS', status: 'LISTA_ENTREGA', stageNote: 'Pendiente cobranza y programación' }),
  seedOrder({ orden: 33611, torre: 'T-84', marca: 'TOYOTA', tipo: 'RAIZE', color: 'GRIS', anio: 2023, placas: 'AAE-363G', cia: 'QLTS', ajustador: 'J.R. Hernández', cliente: 'Cliente Demo 9', valuador: 'OR', reporte: '4260001220', taller: 'AQLS', status: 'ENTREGADA', stageNote: 'Orden cerrada' }),
];

function seedOrder(base) {
  const progress = STATUS_META[base.status]?.progress ?? 10;
  const timeline = [
    timelineItem('Recepción física de la unidad', 'Recepción'),
    timelineItem('Captura de expediente inicial', 'Recepción'),
  ];
  if (base.status !== 'RECEPCION') timeline.push(timelineItem('Validación administrativa y técnica', 'Valuación'));
  if (['ESPERA_ABASTO','ASIGNADA','HOJALATERIA','PINTURA','MECANICA','INSPECCION','LISTA_ENTREGA','ENTREGADA'].includes(base.status)) timeline.push(timelineItem('Revisión de refacciones y materiales', 'Abasto'));
  if (['ASIGNADA','HOJALATERIA','PINTURA','MECANICA','INSPECCION','LISTA_ENTREGA','ENTREGADA'].includes(base.status)) timeline.push(timelineItem('Asignación a técnico y área', 'Jefe de Taller'));
  if (['HOJALATERIA','PINTURA','MECANICA','INSPECCION','LISTA_ENTREGA','ENTREGADA'].includes(base.status)) timeline.push(timelineItem('Inicio de reparación', 'Piso'));
  if (['PINTURA','MECANICA','INSPECCION','LISTA_ENTREGA','ENTREGADA'].includes(base.status)) timeline.push(timelineItem('Proceso de pintura', 'Pintura'));
  if (['MECANICA','INSPECCION','LISTA_ENTREGA','ENTREGADA'].includes(base.status)) timeline.push(timelineItem('Armado final / ajustes', 'Mecánica'));
  if (['INSPECCION','LISTA_ENTREGA','ENTREGADA'].includes(base.status)) timeline.push(timelineItem('Inspección y control de calidad', 'Calidad'));
  if (['LISTA_ENTREGA','ENTREGADA'].includes(base.status)) timeline.push(timelineItem('Cierre administrativo y facturación', 'Administración'));
  if (base.status === 'ENTREGADA') timeline.push(timelineItem('Entrega y firma de conformidad', 'Administración'));

  return {
    id: `RAI-${base.orden}`,
    orden: String(base.orden),
    fechaIngreso: '2026-01-02',
    ...base,
    progress,
    statusLabel: STATUS_META[base.status].label,
    assignedArea: base.status === 'ASIGNADA' ? 'Hojalatería' : inferArea(base.status),
    technician: base.status === 'ASIGNADA' || ['HOJALATERIA','PINTURA','MECANICA'].includes(base.status) ? TECHS[base.orden % TECHS.length] : '',
    materialsNeeded: base.status === 'ESPERA_ABASTO' ? ['Faro RH', 'Fascia delantera', 'Lija 400'] : ['Primer', 'Masilla', 'Lija 600'],
    materialsReady: base.status !== 'ESPERA_ABASTO',
    docs: {
      admision: base.cia !== 'PART',
      cotizacion: true,
      evidencias: true,
      factura: ['LISTA_ENTREGA','ENTREGADA'].includes(base.status),
      firmaEntrega: base.status === 'ENTREGADA',
    },
    checklist: {
      carroceria: base.status === 'INSPECCION' || base.status === 'LISTA_ENTREGA' || base.status === 'ENTREGADA',
      pintura: base.status === 'LISTA_ENTREGA' || base.status === 'ENTREGADA',
      mecanica: base.status === 'LISTA_ENTREGA' || base.status === 'ENTREGADA',
      limpieza: base.status === 'LISTA_ENTREGA' || base.status === 'ENTREGADA',
    },
    financial: {
      materialsCost: 2200 + (base.orden % 5) * 650,
      laborCost: 3800 + (base.orden % 4) * 850,
      invoiceStatus: ['LISTA_ENTREGA','ENTREGADA'].includes(base.status) ? 'Emitida' : 'Pendiente',
      paymentStatus: base.status === 'ENTREGADA' ? 'Pagado' : ['LISTA_ENTREGA'].includes(base.status) ? 'Por cobrar' : 'No aplica',
    },
    notes: base.stageNote,
    timeline,
    qualityIssue: '',
  };
}

function inferArea(status) {
  if (status === 'RECEPCION' || status === 'VALIDACION') return 'Recepción';
  if (status === 'ESPERA_ABASTO') return 'Abasto';
  if (status === 'HOJALATERIA') return 'Hojalatería';
  if (status === 'PINTURA') return 'Pintura';
  if (status === 'MECANICA') return 'Mecánica';
  if (status === 'INSPECCION') return 'Calidad';
  if (status === 'LISTA_ENTREGA' || status === 'ENTREGADA') return 'Administración';
  return 'Recepción';
}

function timelineItem(text, by) {
  const d = new Date();
  return { id: `${text}-${Math.random().toString(36).slice(2,7)}`, text, by, when: d.toLocaleString('es-MX') };
}

function nextStatus(status) {
  const idx = FLOW.indexOf(status);
  return idx >= 0 && idx < FLOW.length - 1 ? FLOW[idx + 1] : status;
}

function previousRepairStatus(status) {
  if (status === 'INSPECCION') return 'PINTURA';
  if (status === 'LISTA_ENTREGA') return 'INSPECCION';
  return 'HOJALATERIA';
}

function currency(v) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(v);
}

export default function App() {
  const [loggedUser, setLoggedUser] = useState(null);
  const [activeModule, setActiveModule] = useState('Dashboard');
  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('rai-demo-orders-v1');
    return saved ? JSON.parse(saved) : INITIAL_ORDERS;
  });
  const [selectedId, setSelectedId] = useState(() => (localStorage.getItem('rai-demo-selected-v1') || INITIAL_ORDERS[0].id));
  const [filters, setFilters] = useState({ search: '', status: 'ALL', insurer: 'ALL' });
  const [loginForm, setLoginForm] = useState({ user: 'admin', pass: '1234' });
  const [newOrder, setNewOrder] = useState({ marca: '', tipo: '', placas: '', cliente: '', cia: 'PART', torre: '', color: '', anio: '', notes: '' });
  const selectedOrder = orders.find((o) => o.id === selectedId) || orders[0];

  useEffect(() => {
    localStorage.setItem('rai-demo-orders-v1', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    if (selectedId) localStorage.setItem('rai-demo-selected-v1', selectedId);
  }, [selectedId]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const text = `${o.id} ${o.placas} ${o.marca} ${o.tipo} ${o.cliente}`.toLowerCase();
      const okSearch = !filters.search || text.includes(filters.search.toLowerCase());
      const okStatus = filters.status === 'ALL' || o.status === filters.status;
      const okInsurer = filters.insurer === 'ALL' || o.cia === filters.insurer;
      return okSearch && okStatus && okInsurer;
    });
  }, [orders, filters]);

  const stats = useMemo(() => {
    const active = orders.filter((o) => o.status !== 'ENTREGADA').length;
    const waiting = orders.filter((o) => o.status === 'ESPERA_ABASTO').length;
    const quality = orders.filter((o) => o.status === 'INSPECCION').length;
    const ready = orders.filter((o) => o.status === 'LISTA_ENTREGA').length;
    const delivered = orders.filter((o) => o.status === 'ENTREGADA').length;
    const totalBilling = orders.reduce((acc, o) => acc + o.financial.materialsCost + o.financial.laborCost, 0);
    const byStatus = FLOW.map((status) => ({ status, label: STATUS_META[status].label, count: orders.filter((o) => o.status === status).length }));
    return { active, waiting, quality, ready, delivered, totalBilling, byStatus };
  }, [orders]);

  function login(e) {
    e.preventDefault();
    const found = USERS.find((u) => u.user === loginForm.user && u.pass === loginForm.pass);
    if (found) setLoggedUser(found);
    else alert('Credenciales demo inválidas. Usa admin / 1234');
  }

  function logout() {
    setLoggedUser(null);
  }

  function updateOrder(orderId, updater) {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updater(o) : o)));
  }

  function moveOrder(orderId, targetStatus, note, extra = {}) {
    updateOrder(orderId, (o) => ({
      ...o,
      ...extra,
      status: targetStatus,
      statusLabel: STATUS_META[targetStatus].label,
      progress: STATUS_META[targetStatus].progress,
      assignedArea: extra.assignedArea || inferArea(targetStatus),
      timeline: [...o.timeline, timelineItem(note, loggedUser?.name || 'Demo')],
    }));
  }

  function createOrder(e) {
    e.preventDefault();
    if (!newOrder.marca || !newOrder.tipo || !newOrder.placas || !newOrder.cliente) {
      alert('Completa marca, tipo, placas y cliente.');
      return;
    }
    const nextOrder = String(Math.max(...orders.map((o) => Number(o.orden))) + 1);
    const created = seedOrder({
      orden: Number(nextOrder),
      torre: newOrder.torre || `T-${90 + orders.length}`,
      marca: newOrder.marca.toUpperCase(),
      tipo: newOrder.tipo.toUpperCase(),
      color: (newOrder.color || 'POR DEFINIR').toUpperCase(),
      anio: Number(newOrder.anio) || 2024,
      placas: newOrder.placas.toUpperCase(),
      cia: newOrder.cia,
      ajustador: newOrder.cia === 'PART' ? '-' : 'Ajustador Demo',
      cliente: newOrder.cliente,
      valuador: 'VL',
      reporte: newOrder.cia === 'PART' ? '-' : `${Date.now()}`.slice(-10),
      taller: 'P26M',
      status: 'RECEPCION',
      stageNote: newOrder.notes || 'Orden demo creada manualmente',
    });
    setOrders((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setActiveModule('Órdenes');
    setNewOrder({ marca: '', tipo: '', placas: '', cliente: '', cia: 'PART', torre: '', color: '', anio: '', notes: '' });
  }

  function resetDemo() {
    if (!window.confirm('Esto restaurará la demo a su estado inicial.')) return;
    localStorage.removeItem('rai-demo-orders-v1');
    setOrders(INITIAL_ORDERS);
    setSelectedId(INITIAL_ORDERS[0].id);
    setActiveModule('Dashboard');
  }

  if (!loggedUser) {
    return (
      <div className="login-shell">
        <div className="login-card">
          <img src="/rai-logo.png" alt="RAI" className="login-logo" />
          <h1>RAI Demo Integral</h1>
          <p>Simulación funcional del flujo operativo del taller.</p>
          <form onSubmit={login} className="login-form">
            <label>
              Usuario
              <input value={loginForm.user} onChange={(e) => setLoginForm({ ...loginForm, user: e.target.value })} />
            </label>
            <label>
              Contraseña
              <input type="password" value={loginForm.pass} onChange={(e) => setLoginForm({ ...loginForm, pass: e.target.value })} />
            </label>
            <button className="primary-btn">Entrar a la demo</button>
          </form>
          <div className="login-help">Usuarios demo: <strong>admin</strong>, <strong>recepcion</strong>, <strong>jefetaller</strong> · contraseña: <strong>1234</strong></div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <img src="/rai-logo.png" alt="RAI" className="sidebar-logo" />
          <div className="sidebar-title">Demo Integral</div>
          <div className="sidebar-subtitle">{loggedUser.role}</div>
        </div>
        <nav className="menu">
          {MODULES.map((module) => (
            <button key={module} className={activeModule === module ? 'menu-btn active' : 'menu-btn'} onClick={() => setActiveModule(module)}>{module}</button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <button className="ghost-btn full" onClick={resetDemo}>Reset demo</button>
          <button className="ghost-btn full" onClick={logout}>Salir</button>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <h1>{activeModule}</h1>
            <p>Cliente técnico · simulación operativa navegable para validación funcional.</p>
          </div>
          <div className="topbar-actions">
            <span className="user-pill">{loggedUser.name}</span>
          </div>
        </header>

        {activeModule === 'Dashboard' && <Dashboard stats={stats} orders={orders} setActiveModule={setActiveModule} setSelectedId={setSelectedId} />}
        {activeModule === 'Recepción' && <ReceptionModule newOrder={newOrder} setNewOrder={setNewOrder} createOrder={createOrder} recentOrders={orders.slice(0,5)} setSelectedId={setSelectedId} setActiveModule={setActiveModule} />}
        {activeModule === 'Órdenes' && <OrdersModule orders={filteredOrders} filters={filters} setFilters={setFilters} selectedOrder={selectedOrder} setSelectedId={setSelectedId} moveOrder={moveOrder} />}
        {activeModule === 'Abasto' && <AbastoModule orders={orders} setSelectedId={setSelectedId} moveOrder={moveOrder} updateOrder={updateOrder} />}
        {activeModule === 'Piso' && <PisoModule orders={orders} moveOrder={moveOrder} updateOrder={updateOrder} setSelectedId={setSelectedId} />}
        {activeModule === 'Calidad' && <CalidadModule orders={orders} moveOrder={moveOrder} updateOrder={updateOrder} setSelectedId={setSelectedId} />}
        {activeModule === 'Cierre' && <CierreModule orders={orders} moveOrder={moveOrder} updateOrder={updateOrder} setSelectedId={setSelectedId} />}
        {activeModule === 'Reportes' && <ReportesModule stats={stats} orders={orders} />}
        {activeModule === 'Catálogos' && <CatalogosModule />}
      </main>
    </div>
  );
}

function Dashboard({ stats, orders, setActiveModule, setSelectedId }) {
  return (
    <div className="page-grid">
      <section className="kpis-grid">
        <KpiCard label="Órdenes activas" value={stats.active} />
        <KpiCard label="En espera de abasto" value={stats.waiting} />
        <KpiCard label="Inspección / calidad" value={stats.quality} />
        <KpiCard label="Listas para entrega" value={stats.ready} />
        <KpiCard label="Entregadas" value={stats.delivered} />
        <KpiCard label="Importe demo" value={currency(stats.totalBilling)} />
      </section>

      <section className="panel panel-span-2">
        <div className="panel-head">
          <h2>Flujo end-to-end</h2>
          <button className="ghost-btn" onClick={() => setActiveModule('Piso')}>Ir a operación</button>
        </div>
        <div className="flow-strip">
          {stats.byStatus.map((item) => (
            <div key={item.status} className="flow-node">
              <div className="flow-label">{item.label}</div>
              <div className="flow-count">{item.count}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="panel panel-span-2">
        <div className="panel-head">
          <h2>Órdenes prioritarias</h2>
          <button className="ghost-btn" onClick={() => setActiveModule('Órdenes')}>Ver expediente</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Orden</th><th>Vehículo</th><th>Placas</th><th>Estatus</th><th>Torre</th><th></th>
              </tr>
            </thead>
            <tbody>
              {orders.filter((o) => o.status !== 'ENTREGADA').slice(0,6).map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>{o.marca} {o.tipo}</td>
                  <td>{o.placas}</td>
                  <td><StatusBadge status={o.status} /></td>
                  <td>{o.torre}</td>
                  <td><button className="link-btn" onClick={() => { setSelectedId(o.id); setActiveModule('Órdenes'); }}>Abrir</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function ReceptionModule({ newOrder, setNewOrder, createOrder, recentOrders, setSelectedId, setActiveModule }) {
  return (
    <div className="page-grid two-col">
      <section className="panel">
        <h2>Alta rápida de orden</h2>
        <form className="form-grid" onSubmit={createOrder}>
          <Input label="Marca" value={newOrder.marca} onChange={(v) => setNewOrder({ ...newOrder, marca: v })} />
          <Input label="Tipo / modelo" value={newOrder.tipo} onChange={(v) => setNewOrder({ ...newOrder, tipo: v })} />
          <Input label="Placas" value={newOrder.placas} onChange={(v) => setNewOrder({ ...newOrder, placas: v })} />
          <Input label="Cliente" value={newOrder.cliente} onChange={(v) => setNewOrder({ ...newOrder, cliente: v })} />
          <Select label="CIA" value={newOrder.cia} onChange={(v) => setNewOrder({ ...newOrder, cia: v })} options={INSURERS} />
          <Input label="Torre" value={newOrder.torre} onChange={(v) => setNewOrder({ ...newOrder, torre: v })} />
          <Input label="Color" value={newOrder.color} onChange={(v) => setNewOrder({ ...newOrder, color: v })} />
          <Input label="Año" value={newOrder.anio} onChange={(v) => setNewOrder({ ...newOrder, anio: v })} />
          <div className="full">
            <label>Observaciones
              <textarea value={newOrder.notes} onChange={(e) => setNewOrder({ ...newOrder, notes: e.target.value })} rows="4" />
            </label>
          </div>
          <div className="full form-actions">
            <button className="primary-btn">Crear orden demo</button>
          </div>
        </form>
      </section>

      <section className="panel">
        <h2>Últimos ingresos</h2>
        <div className="stack-list">
          {recentOrders.map((o) => (
            <button key={o.id} className="list-card" onClick={() => { setSelectedId(o.id); setActiveModule('Órdenes'); }}>
              <div>
                <strong>{o.id}</strong>
                <div>{o.marca} {o.tipo}</div>
              </div>
              <StatusBadge status={o.status} />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function OrdersModule({ orders, filters, setFilters, selectedOrder, setSelectedId, moveOrder }) {
  return (
    <div className="page-grid two-col-wide">
      <section className="panel">
        <div className="panel-head"><h2>Consulta de órdenes</h2></div>
        <div className="toolbar">
          <input placeholder="Buscar por orden, placas, cliente..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="ALL">Todos los estatus</option>
            {FLOW.map((s) => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
          </select>
          <select value={filters.insurer} onChange={(e) => setFilters({ ...filters, insurer: e.target.value })}>
            <option value="ALL">Todas las CIA</option>
            {INSURERS.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="table-wrap tall">
          <table>
            <thead>
              <tr><th>Orden</th><th>Vehículo</th><th>Cliente</th><th>CIA</th><th>Estatus</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className={selectedOrder?.id === o.id ? 'row-active' : ''} onClick={() => setSelectedId(o.id)}>
                  <td>{o.id}</td><td>{o.marca} {o.tipo}</td><td>{o.cliente}</td><td>{o.cia}</td><td><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        {selectedOrder ? (
          <>
            <div className="panel-head">
              <h2>Expediente técnico</h2>
              <div className="actions-inline">
                <button className="ghost-btn" onClick={() => moveOrder(selectedOrder.id, nextStatus(selectedOrder.status), `Avance manual a ${STATUS_META[nextStatus(selectedOrder.status)].label}`)}>Avanzar</button>
              </div>
            </div>
            <OrderHeader order={selectedOrder} />
            <div className="detail-grid">
              <InfoCard title="Datos generales">
                <DetailLine label="Cliente" value={selectedOrder.cliente} />
                <DetailLine label="CIA" value={selectedOrder.cia} />
                <DetailLine label="Ajustador" value={selectedOrder.ajustador || '-'} />
                <DetailLine label="Valuador" value={selectedOrder.valuador} />
                <DetailLine label="Reporte" value={selectedOrder.reporte} />
                <DetailLine label="Taller" value={selectedOrder.taller} />
              </InfoCard>
              <InfoCard title="Vehículo">
                <DetailLine label="Marca" value={selectedOrder.marca} />
                <DetailLine label="Tipo" value={selectedOrder.tipo} />
                <DetailLine label="Año" value={selectedOrder.anio} />
                <DetailLine label="Color" value={selectedOrder.color} />
                <DetailLine label="Placas" value={selectedOrder.placas} />
                <DetailLine label="Torre" value={selectedOrder.torre} />
              </InfoCard>
              <InfoCard title="Documentos">
                {Object.entries(selectedOrder.docs).map(([k,v]) => <DetailLine key={k} label={k} value={v ? 'Sí' : 'No'} />)}
              </InfoCard>
              <InfoCard title="Timeline">
                <TimelineList items={selectedOrder.timeline} />
              </InfoCard>
            </div>
          </>
        ) : <div>No hay orden seleccionada.</div>}
      </section>
    </div>
  );
}

function AbastoModule({ orders, setSelectedId, moveOrder, updateOrder }) {
  const waiting = orders.filter((o) => o.status === 'ESPERA_ABASTO' || o.status === 'VALIDACION');
  return (
    <div className="page-grid two-col">
      <section className="panel">
        <h2>Órdenes con dependencia de abasto</h2>
        <div className="stack-list">
          {waiting.map((o) => (
            <div key={o.id} className="list-card list-card-block">
              <div className="list-top">
                <div>
                  <strong>{o.id}</strong>
                  <div>{o.marca} {o.tipo} · {o.placas}</div>
                </div>
                <StatusBadge status={o.status} />
              </div>
              <div className="chips-wrap">
                {o.materialsNeeded.map((m, i) => <span key={i} className="chip">{m}</span>)}
              </div>
              <div className="actions-inline wrap">
                <button className="ghost-btn" onClick={() => setSelectedId(o.id)}>Seleccionar</button>
                <button className="primary-btn" onClick={() => moveOrder(o.id, 'ASIGNADA', 'Materiales y refacciones completas, orden liberada a piso', { materialsReady: true })}>Liberar a piso</button>
                <button className="ghost-btn" onClick={() => updateOrder(o.id, (prev) => ({ ...prev, timeline: [...prev.timeline, timelineItem('Solicitud parcial surtida', 'Abasto')] }))}>Registrar surtido parcial</button>
              </div>
            </div>
          ))}
          {waiting.length === 0 && <EmptyState text="No hay órdenes pendientes de abasto." />}
        </div>
      </section>
      <section className="panel">
        <h2>Política demo de abasto</h2>
        <ul className="bullets">
          <li>La orden no baja a piso si faltan refacciones críticas.</li>
          <li>El surtido parcial deja evidencia en timeline.</li>
          <li>Al liberar la orden, cambia a <strong>Asignada</strong>.</li>
          <li>El objetivo es mostrar lista de espera, control y liberación.</li>
        </ul>
      </section>
    </div>
  );
}

function PisoModule({ orders, moveOrder, updateOrder, setSelectedId }) {
  const pisoOrders = orders.filter((o) => ['ASIGNADA','HOJALATERIA','PINTURA','MECANICA'].includes(o.status));
  return (
    <div className="page-grid">
      <section className="panel panel-span-2">
        <div className="panel-head">
          <h2>Tablero operativo de piso</h2>
        </div>
        <div className="kanban">
          {['ASIGNADA','HOJALATERIA','PINTURA','MECANICA'].map((status) => (
            <div key={status} className="kanban-col">
              <h3>{STATUS_META[status].label}</h3>
              {pisoOrders.filter((o) => o.status === status).map((o) => (
                <div key={o.id} className="kanban-card">
                  <strong>{o.id}</strong>
                  <div>{o.marca} {o.tipo}</div>
                  <small>{o.technician || 'Sin técnico'} · {o.torre}</small>
                  <div className="actions-inline wrap">
                    <button className="ghost-btn" onClick={() => setSelectedId(o.id)}>Ver</button>
                    {status === 'ASIGNADA' && <button className="primary-btn" onClick={() => moveOrder(o.id, 'HOJALATERIA', 'Unidad iniciada en hojalatería', { technician: o.technician || TECHS[0], assignedArea: 'Hojalatería' })}>Iniciar</button>}
                    {status === 'HOJALATERIA' && <button className="primary-btn" onClick={() => moveOrder(o.id, 'PINTURA', 'Hojalatería concluida, pasa a pintura', { assignedArea: 'Pintura' })}>Enviar a pintura</button>}
                    {status === 'PINTURA' && <button className="primary-btn" onClick={() => moveOrder(o.id, 'MECANICA', 'Pintura concluida, pasa a armado / mecánica', { assignedArea: 'Mecánica' })}>Enviar a mecánica</button>}
                    {status === 'MECANICA' && <button className="primary-btn" onClick={() => moveOrder(o.id, 'INSPECCION', 'Trabajo de piso concluido, pasa a inspección', { assignedArea: 'Calidad' })}>Enviar a calidad</button>}
                    <button className="ghost-btn" onClick={() => updateOrder(o.id, (prev) => ({ ...prev, timeline: [...prev.timeline, timelineItem('Avance operativo registrado', 'Piso')] }))}>Registrar avance</button>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function CalidadModule({ orders, moveOrder, updateOrder, setSelectedId }) {
  const qualityOrders = orders.filter((o) => o.status === 'INSPECCION');
  return (
    <div className="page-grid two-col">
      <section className="panel">
        <h2>Control de calidad</h2>
        <div className="stack-list">
          {qualityOrders.map((o) => (
            <div key={o.id} className="list-card list-card-block">
              <div className="list-top"><strong>{o.id}</strong><StatusBadge status={o.status} /></div>
              <div>{o.marca} {o.tipo} · {o.placas}</div>
              <div className="check-grid compact">
                {Object.entries(o.checklist).map(([k,v]) => <label key={k} className="check-item"><input type="checkbox" checked={v} onChange={(e) => updateOrder(o.id, (prev) => ({ ...prev, checklist: { ...prev.checklist, [k]: e.target.checked } }))} /> {k}</label>)}
              </div>
              <div className="actions-inline wrap">
                <button className="ghost-btn" onClick={() => setSelectedId(o.id)}>Ver expediente</button>
                <button className="primary-btn" onClick={() => moveOrder(o.id, 'LISTA_ENTREGA', 'Inspección final aprobada, orden liberada para entrega')}>Aprobar</button>
                <button className="ghost-btn danger" onClick={() => moveOrder(o.id, previousRepairStatus(o.status), 'Inspección rechazada, retorna a reproceso', { qualityIssue: 'Detalle de acabado detectado en inspección' })}>Rechazar / reproceso</button>
              </div>
            </div>
          ))}
          {qualityOrders.length === 0 && <EmptyState text="No hay unidades en inspección." />}
        </div>
      </section>
      <section className="panel">
        <h2>Criterios demo</h2>
        <ul className="bullets">
          <li>Carrocería, pintura, mecánica y limpieza deben quedar validados.</li>
          <li>El rechazo devuelve la orden a una etapa operativa.</li>
          <li>La aprobación mueve la orden a <strong>Lista para entrega</strong>.</li>
        </ul>
      </section>
    </div>
  );
}

function CierreModule({ orders, moveOrder, updateOrder, setSelectedId }) {
  const closureOrders = orders.filter((o) => ['LISTA_ENTREGA','ENTREGADA'].includes(o.status));
  return (
    <div className="page-grid two-col">
      <section className="panel">
        <h2>Cierre administrativo</h2>
        <div className="stack-list">
          {closureOrders.map((o) => (
            <div key={o.id} className="list-card list-card-block">
              <div className="list-top"><strong>{o.id}</strong><StatusBadge status={o.status} /></div>
              <div>{o.marca} {o.tipo} · {currency(o.financial.materialsCost + o.financial.laborCost)}</div>
              <div className="detail-mini-grid">
                <span>Factura: <strong>{o.financial.invoiceStatus}</strong></span>
                <span>Cobranza: <strong>{o.financial.paymentStatus}</strong></span>
              </div>
              <div className="actions-inline wrap">
                <button className="ghost-btn" onClick={() => setSelectedId(o.id)}>Ver expediente</button>
                {o.status === 'LISTA_ENTREGA' && <button className="ghost-btn" onClick={() => updateOrder(o.id, (prev) => ({ ...prev, financial: { ...prev.financial, invoiceStatus: 'Emitida', paymentStatus: 'Pagado' }, timeline: [...prev.timeline, timelineItem('Factura emitida y cobro registrado', 'Administración')] }))}>Facturar / cobrar</button>}
                {o.status === 'LISTA_ENTREGA' && <button className="primary-btn" onClick={() => moveOrder(o.id, 'ENTREGADA', 'Unidad entregada y firma de conformidad recabada', { docs: { ...o.docs, factura: true, firmaEntrega: true }, financial: { ...o.financial, invoiceStatus: 'Emitida', paymentStatus: 'Pagado' } })}>Entregar</button>}
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>Resumen financiero demo</h2>
        <div className="stack-list plain">
          {closureOrders.map((o) => (
            <div key={o.id} className="finance-row">
              <span>{o.id}</span>
              <strong>{currency(o.financial.materialsCost + o.financial.laborCost)}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function ReportesModule({ stats, orders }) {
  return (
    <div className="page-grid two-col">
      <section className="panel">
        <h2>Distribución por estatus</h2>
        <div className="bars">
          {stats.byStatus.map((item) => (
            <div key={item.status} className="bar-row">
              <span>{item.label}</span>
              <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max(item.count * 12, 4)}%`, background: STATUS_META[item.status].color }} /></div>
              <strong>{item.count}</strong>
            </div>
          ))}
        </div>
      </section>
      <section className="panel">
        <h2>KPIs demo</h2>
        <ul className="bullets">
          <li>Vehículos activos: <strong>{stats.active}</strong></li>
          <li>En espera de abasto: <strong>{stats.waiting}</strong></li>
          <li>En calidad: <strong>{stats.quality}</strong></li>
          <li>Entregadas: <strong>{stats.delivered}</strong></li>
          <li>Importe consolidado demo: <strong>{currency(stats.totalBilling)}</strong></li>
        </ul>
      </section>
      <section className="panel panel-span-2">
        <h2>Extracto de órdenes</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Orden</th><th>Vehículo</th><th>CIA</th><th>Estatus</th><th>Importe</th></tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}><td>{o.id}</td><td>{o.marca} {o.tipo}</td><td>{o.cia}</td><td>{STATUS_META[o.status].label}</td><td>{currency(o.financial.materialsCost + o.financial.laborCost)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function CatalogosModule() {
  return (
    <div className="page-grid two-col">
      <section className="panel">
        <h2>Usuarios y roles demo</h2>
        <div className="stack-list plain">
          {USERS.map((u) => <div key={u.user} className="finance-row"><span>{u.name}</span><strong>{u.role}</strong></div>)}
        </div>
      </section>
      <section className="panel">
        <h2>Catálogos operativos</h2>
        <div className="chips-wrap">
          {AREAS.map((a) => <span key={a} className="chip">{a}</span>)}
          {INSURERS.map((a) => <span key={a} className="chip">{a}</span>)}
          {TECHS.map((a) => <span key={a} className="chip">{a}</span>)}
        </div>
      </section>
    </div>
  );
}

function KpiCard({ label, value }) {
  return <div className="panel kpi-card"><span>{label}</span><strong>{value}</strong></div>;
}

function StatusBadge({ status }) {
  return <span className="status-badge" style={{ background: `${STATUS_META[status].color}22`, color: STATUS_META[status].color }}>{STATUS_META[status].label}</span>;
}

function OrderHeader({ order }) {
  return (
    <div className="order-header">
      <div>
        <div className="order-title">{order.id} · {order.marca} {order.tipo}</div>
        <div className="order-subtitle">{order.placas} · Torre {order.torre} · {order.cliente}</div>
      </div>
      <div className="order-side">
        <StatusBadge status={order.status} />
        <div className="progress-block"><div className="progress-track"><div className="progress-fill" style={{ width: `${order.progress}%`, background: STATUS_META[order.status].color }} /></div><small>{order.progress}%</small></div>
      </div>
    </div>
  );
}

function InfoCard({ title, children }) {
  return <div className="mini-card"><h3>{title}</h3>{children}</div>;
}
function DetailLine({ label, value }) {
  return <div className="detail-line"><span>{label}</span><strong>{value}</strong></div>;
}
function TimelineList({ items }) {
  return <div className="timeline">{items.slice().reverse().map((it) => <div key={it.id} className="timeline-item"><div className="dot" /><div><strong>{it.text}</strong><small>{it.by} · {it.when}</small></div></div>)}</div>;
}
function Input({ label, value, onChange }) {
  return <label>{label}<input value={value} onChange={(e) => onChange(e.target.value)} /></label>;
}
function Select({ label, value, onChange, options }) {
  return <label>{label}<select value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => <option key={o} value={o}>{o}</option>)}</select></label>;
}
function EmptyState({ text }) {
  return <div className="empty-state">{text}</div>;
}
