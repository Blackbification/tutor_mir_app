import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Users, ClipboardCheck, MessageSquare, FileText, BarChart3, Plus, Trash2, Edit3, Calendar, Award, AlertCircle, CheckCircle2, X, ChevronRight, Download, Search, BookOpen, Target, TrendingUp, Activity, Clock, UserCircle } from 'lucide-react';

// ============ CONFIGURACIÓN DEL DOMINIO ============

const DOMINIOS_TUTOR = [
  { id: 'I', nombre: 'Valores, profesionalismo e identidad profesional', color: '#c2410c' },
  { id: 'II', nombre: 'Buenas prácticas clínicas', color: '#0e7490' },
  { id: 'III', nombre: 'Docencia', color: '#6d28d9' },
  { id: 'IV', nombre: 'Comunicación, relación y liderazgo', color: '#15803d' },
  { id: 'V', nombre: 'Investigación', color: '#a16207' },
];

const NIVELES_SUPERVISION = [
  { nivel: 1, nombre: 'A demanda', descripcion: 'Actúa de manera independiente, excepto en situaciones puntuales donde pide ayuda', color: '#15803d', bg: '#dcfce7' },
  { nivel: 2, nombre: 'Próxima', descripcion: 'Sabe actuar pero le falta experiencia para ser completamente autónomo', color: '#a16207', bg: '#fef3c7' },
  { nivel: 3, nombre: 'Máxima', descripcion: 'Carece de práctica, ayuda al especialista o trabaja bajo supervisión directa', color: '#b91c1c', bg: '#fee2e2' },
];

const PIRAMIDE_MILLER = [
  { nivel: 4, nombre: 'Hace', descripcion: 'Actuación en la práctica real', color: '#0c4a6e' },
  { nivel: 3, nombre: 'Muestra cómo', descripcion: 'Demuestra en simulación', color: '#0369a1' },
  { nivel: 2, nombre: 'Sabe cómo', descripcion: 'Aplica el conocimiento', color: '#0ea5e9' },
  { nivel: 1, nombre: 'Sabe', descripcion: 'Conocimiento teórico', color: '#7dd3fc' },
];

// Competencias para evaluar al residente, mapeadas a dominios MIR
const COMPETENCIAS_RESIDENTE = [
  { id: 'c1', dominio: 'I', nombre: 'Profesionalismo y ética clínica' },
  { id: 'c2', dominio: 'I', nombre: 'Identidad profesional' },
  { id: 'c3', dominio: 'II', nombre: 'Anamnesis y exploración física' },
  { id: 'c4', dominio: 'II', nombre: 'Razonamiento clínico y diagnóstico diferencial' },
  { id: 'c5', dominio: 'II', nombre: 'Manejo del paciente pluripatológico' },
  { id: 'c6', dominio: 'II', nombre: 'Manejo del paciente crónico complejo' },
  { id: 'c7', dominio: 'II', nombre: 'Atención al paciente agudo y urgente' },
  { id: 'c8', dominio: 'III', nombre: 'Sesiones clínicas y docencia' },
  { id: 'c9', dominio: 'IV', nombre: 'Comunicación con pacientes y familias' },
  { id: 'c10', dominio: 'IV', nombre: 'Trabajo en equipo y comunicación interprofesional' },
  { id: 'c11', dominio: 'IV', nombre: 'Liderazgo clínico' },
  { id: 'c12', dominio: 'V', nombre: 'Lectura crítica y MBE' },
  { id: 'c13', dominio: 'V', nombre: 'Diseño y participación en investigación' },
];

// Mini-CEX (Mini Clinical Evaluation Exercise) - Norcini et al.
const ITEMS_MINICEX = [
  { id: 'm1', nombre: 'Habilidades de entrevista médica' },
  { id: 'm2', nombre: 'Habilidades de exploración física' },
  { id: 'm3', nombre: 'Cualidades humanísticas / profesionalismo' },
  { id: 'm4', nombre: 'Juicio clínico' },
  { id: 'm5', nombre: 'Habilidades de comunicación' },
  { id: 'm6', nombre: 'Organización y eficacia' },
  { id: 'm7', nombre: 'Competencia clínica global' },
];

// Evaluación 360° (multi-source feedback)
const ITEMS_360 = [
  { id: 'e1', categoria: 'Atención al paciente', nombre: 'Trato respetuoso y empático con el paciente' },
  { id: 'e2', categoria: 'Atención al paciente', nombre: 'Escucha activa de pacientes y familiares' },
  { id: 'e3', categoria: 'Atención al paciente', nombre: 'Información clínica clara y comprensible' },
  { id: 'e4', categoria: 'Trabajo en equipo', nombre: 'Colaboración con personal médico' },
  { id: 'e5', categoria: 'Trabajo en equipo', nombre: 'Colaboración con personal de enfermería' },
  { id: 'e6', categoria: 'Trabajo en equipo', nombre: 'Resolución constructiva de conflictos' },
  { id: 'e7', categoria: 'Profesionalismo', nombre: 'Puntualidad y compromiso con sus obligaciones' },
  { id: 'e8', categoria: 'Profesionalismo', nombre: 'Honestidad y transparencia profesional' },
  { id: 'e9', categoria: 'Profesionalismo', nombre: 'Aceptación de la crítica constructiva' },
  { id: 'e10', categoria: 'Competencia clínica', nombre: 'Demostración de conocimientos actualizados' },
  { id: 'e11', categoria: 'Competencia clínica', nombre: 'Toma de decisiones razonada' },
  { id: 'e12', categoria: 'Competencia clínica', nombre: 'Capacidad de autocrítica y mejora' },
];

// ============ STORAGE LAYER ============

const STORAGE_KEY = 'tutor_mir_app_v1';

const initialState = {
  tutor: {
    nombre: '',
    hospital: '',
    servicio: 'Medicina Interna',
    onboarded: false,
  },
  residentes: [],
  minicex: [],
  evaluaciones360: [],
  feedback: [],
  entrevistas: [],
  competenciasNiveles: {}, // { residenteId: { competenciaId: nivel(1-3) } }
  miller: {}, // { residenteId: { competenciaId: nivelMiller(1-4) } }
};

async function loadState() {
  try {
    const result = await window.storage.get(STORAGE_KEY);
    if (result && result.value) {
      return { ...initialState, ...JSON.parse(result.value) };
    }
  } catch (e) {
    // primera vez
  }
  return initialState;
}

async function saveState(state) {
  try {
    await window.storage.set(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Error guardando:', e);
  }
}

// ============ HELPERS ============

const uid = () => Math.random().toString(36).slice(2, 11);
const today = () => new Date().toISOString().split('T')[0];
const fmtDate = (d) => {
  if (!d) return '';
  const date = new Date(d);
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
};
const fmtDateTime = (d) => {
  if (!d) return '';
  const date = new Date(d);
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
         date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
};

// ============ COMPONENTES UI ============

function Btn({ children, onClick, variant = 'primary', size = 'md', icon: Icon, type = 'button', disabled = false, full = false }) {
  const base = "inline-flex items-center justify-center gap-2 font-medium transition-all rounded-lg disabled:opacity-40 disabled:cursor-not-allowed";
  const sizes = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2 text-sm', lg: 'px-6 py-3 text-base' };
  const variants = {
    primary: 'bg-stone-900 text-stone-50 hover:bg-stone-800 shadow-sm',
    secondary: 'bg-stone-100 text-stone-900 hover:bg-stone-200',
    ghost: 'text-stone-700 hover:bg-stone-100',
    danger: 'bg-red-600 text-white hover:bg-red-700',
    accent: 'bg-amber-600 text-white hover:bg-amber-700',
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${sizes[size]} ${variants[variant]} ${full ? 'w-full' : ''}`}>
      {Icon && <Icon size={size === 'sm' ? 14 : 16} />}
      {children}
    </button>
  );
}

function Card({ children, className = '' }) {
  return <div className={`bg-white border border-stone-200 rounded-xl ${className}`}>{children}</div>;
}

function Modal({ open, onClose, title, children, wide = false }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 backdrop-blur-sm p-4" onClick={onClose}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${wide ? 'max-w-4xl' : 'max-w-2xl'} max-h-[90vh] overflow-hidden flex flex-col`} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-stone-200">
          <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
          <button onClick={onClose} className="p-1 hover:bg-stone-100 rounded-lg"><X size={18} /></button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wide">{label}</label>
      {children}
      {hint && <p className="text-xs text-stone-500">{hint}</p>}
    </div>
  );
}

function Input(props) {
  return <input {...props} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent" />;
}

function Textarea(props) {
  return <textarea {...props} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 focus:border-transparent resize-none" />;
}

function Select({ children, ...props }) {
  return <select {...props} className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-stone-900 bg-white">{children}</select>;
}

function Badge({ children, color = 'stone' }) {
  const colors = {
    stone: 'bg-stone-100 text-stone-700',
    green: 'bg-green-100 text-green-800',
    amber: 'bg-amber-100 text-amber-800',
    red: 'bg-red-100 text-red-800',
    blue: 'bg-blue-100 text-blue-800',
    purple: 'bg-purple-100 text-purple-800',
  };
  return <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${colors[color]}`}>{children}</span>;
}

// ============ ONBOARDING ============

function Onboarding({ onComplete }) {
  const [nombre, setNombre] = useState('');
  const [hospital, setHospital] = useState('');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-stone-50 via-amber-50/30 to-stone-100 p-6">
      <div className="max-w-2xl w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-stone-900 text-stone-50 rounded-full text-xs font-medium tracking-wider uppercase mb-6">
            <Activity size={12} /> Formación basada en competencias · RD 183/2008
          </div>
          <h1 className="text-5xl font-serif text-stone-900 mb-3 leading-tight">
            Cuadro de mando<br/><span className="italic font-light text-stone-600">del tutor MIR</span>
          </h1>
          <p className="text-stone-600 text-lg max-w-lg mx-auto">
            La herramienta operativa para tutores de Medicina Interna basada en el nuevo Programa Oficial de Especialidad.
          </p>
        </div>

        <Card className="p-8 shadow-xl">
          <h2 className="font-serif text-2xl text-stone-900 mb-6">Empecemos</h2>
          <div className="space-y-4">
            <Field label="Tu nombre">
              <Input value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Dr/Dra. Nombre Apellido" />
            </Field>
            <Field label="Hospital o centro docente">
              <Input value={hospital} onChange={e => setHospital(e.target.value)} placeholder="Hospital Universitario..." />
            </Field>
            <div className="pt-4">
              <Btn onClick={() => nombre && hospital && onComplete({ nombre, hospital })} variant="primary" size="lg" full disabled={!nombre || !hospital}>
                Acceder al cuadro de mando <ChevronRight size={16} />
              </Btn>
            </div>
          </div>
        </Card>

        <p className="text-center text-xs text-stone-500 mt-6">
          Tus datos se almacenan localmente. Cumplimiento RGPD por diseño.
        </p>
      </div>
    </div>
  );
}

// ============ DASHBOARD ============

function Dashboard({ state, onNav }) {
  const totalResidentes = state.residentes.length;
  const totalMiniCEX = state.minicex.length;
  const total360 = state.evaluaciones360.length;
  const totalFeedback = state.feedback.length;
  const totalEntrevistas = state.entrevistas.length;

  // Alertas: residentes sin entrevista en >90 días, residentes sin Mini-CEX en >60 días
  const alertas = [];
  state.residentes.forEach(r => {
    const ultimaEntrevista = state.entrevistas.filter(e => e.residenteId === r.id).sort((a,b) => b.fecha.localeCompare(a.fecha))[0];
    const ultimoMiniCEX = state.minicex.filter(m => m.residenteId === r.id).sort((a,b) => b.fecha.localeCompare(a.fecha))[0];
    const daysSinceEntrevista = ultimaEntrevista ? Math.floor((Date.now() - new Date(ultimaEntrevista.fecha)) / 86400000) : 999;
    const daysSinceMiniCEX = ultimoMiniCEX ? Math.floor((Date.now() - new Date(ultimoMiniCEX.fecha)) / 86400000) : 999;

    if (daysSinceEntrevista > 90) {
      alertas.push({ tipo: 'entrevista', residente: r, mensaje: ultimaEntrevista ? `Última entrevista hace ${daysSinceEntrevista} días` : 'Sin entrevistas registradas', criticidad: daysSinceEntrevista > 120 ? 'alta' : 'media' });
    }
    if (daysSinceMiniCEX > 60) {
      alertas.push({ tipo: 'minicex', residente: r, mensaje: ultimoMiniCEX ? `Último Mini-CEX hace ${daysSinceMiniCEX} días` : 'Sin Mini-CEX registrados', criticidad: daysSinceMiniCEX > 120 ? 'alta' : 'media' });
    }
  });

  const actividadReciente = [
    ...state.minicex.map(x => ({ ...x, tipo: 'Mini-CEX', icono: ClipboardCheck })),
    ...state.feedback.map(x => ({ ...x, tipo: 'Feedback', icono: MessageSquare })),
    ...state.evaluaciones360.map(x => ({ ...x, tipo: '360°', icono: Users })),
    ...state.entrevistas.map(x => ({ ...x, tipo: 'Entrevista', icono: Calendar })),
  ].sort((a, b) => (b.fecha || b.timestamp || '').localeCompare(a.fecha || a.timestamp || '')).slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-serif text-4xl text-stone-900">Buenos días, {state.tutor.nombre.split(' ')[0]}</h1>
          <p className="text-stone-600 mt-1">{fmtDate(today())} · {state.tutor.hospital}</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: 'Residentes', value: totalResidentes, icon: Users, color: 'stone' },
          { label: 'Mini-CEX', value: totalMiniCEX, icon: ClipboardCheck, color: 'blue' },
          { label: 'Eval. 360°', value: total360, icon: Award, color: 'purple' },
          { label: 'Feedback', value: totalFeedback, icon: MessageSquare, color: 'green' },
          { label: 'Entrevistas', value: totalEntrevistas, icon: Calendar, color: 'amber' },
        ].map((k, i) => (
          <Card key={i} className="p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <k.icon size={18} className="text-stone-400" />
            </div>
            <div className="text-3xl font-serif text-stone-900">{k.value}</div>
            <div className="text-xs text-stone-500 mt-0.5 uppercase tracking-wide">{k.label}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Alertas */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl text-stone-900">Atención requerida</h2>
            <Badge color={alertas.length > 0 ? 'amber' : 'green'}>{alertas.length} alertas</Badge>
          </div>
          {alertas.length === 0 ? (
            <div className="text-center py-10 text-stone-500">
              <CheckCircle2 className="mx-auto mb-2 text-green-600" size={32} />
              <p className="text-sm">Todos tus residentes están al día</p>
            </div>
          ) : (
            <div className="space-y-2">
              {alertas.map((a, i) => (
                <div key={i} className={`flex items-start gap-3 p-3 rounded-lg border ${a.criticidad === 'alta' ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200'}`}>
                  <AlertCircle size={16} className={a.criticidad === 'alta' ? 'text-red-600 mt-0.5' : 'text-amber-600 mt-0.5'} />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-stone-900">{a.residente.nombre} · {a.tipo === 'minicex' ? 'Mini-CEX pendiente' : 'Entrevista pendiente'}</div>
                    <div className="text-xs text-stone-600 mt-0.5">{a.mensaje}</div>
                  </div>
                  <button onClick={() => onNav('residentes', a.residente.id)} className="text-xs font-medium text-stone-700 hover:text-stone-900">Ver →</button>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Actividad */}
        <Card className="p-5">
          <h2 className="font-serif text-xl text-stone-900 mb-4">Actividad reciente</h2>
          {actividadReciente.length === 0 ? (
            <p className="text-sm text-stone-500 text-center py-8">Sin actividad todavía</p>
          ) : (
            <div className="space-y-3">
              {actividadReciente.map((a, i) => {
                const res = state.residentes.find(r => r.id === a.residenteId);
                const Icon = a.icono;
                return (
                  <div key={i} className="flex items-start gap-3 text-sm">
                    <div className="w-7 h-7 rounded-full bg-stone-100 flex items-center justify-center flex-shrink-0">
                      <Icon size={12} className="text-stone-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-stone-900 truncate">{a.tipo} · {res?.nombre || 'Residente eliminado'}</div>
                      <div className="text-xs text-stone-500">{fmtDate(a.fecha || a.timestamp?.split('T')[0])}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      {/* Acciones rápidas */}
      <Card className="p-5">
        <h2 className="font-serif text-xl text-stone-900 mb-4">Acciones rápidas</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button onClick={() => onNav('feedback')} className="p-4 bg-gradient-to-br from-green-50 to-green-100 hover:from-green-100 hover:to-green-200 rounded-lg text-left transition-all border border-green-200">
            <MessageSquare size={20} className="text-green-700 mb-2" />
            <div className="font-medium text-stone-900 text-sm">Feedback rápido</div>
            <div className="text-xs text-stone-600 mt-0.5">30 segundos entre pacientes</div>
          </button>
          <button onClick={() => onNav('minicex')} className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-lg text-left transition-all border border-blue-200">
            <ClipboardCheck size={20} className="text-blue-700 mb-2" />
            <div className="font-medium text-stone-900 text-sm">Nuevo Mini-CEX</div>
            <div className="text-xs text-stone-600 mt-0.5">Evaluación clínica estructurada</div>
          </button>
          <button onClick={() => onNav('entrevistas')} className="p-4 bg-gradient-to-br from-amber-50 to-amber-100 hover:from-amber-100 hover:to-amber-200 rounded-lg text-left transition-all border border-amber-200">
            <Calendar size={20} className="text-amber-700 mb-2" />
            <div className="font-medium text-stone-900 text-sm">Registrar entrevista</div>
            <div className="text-xs text-stone-600 mt-0.5">Mínimo 4/año (RD 183/2008)</div>
          </button>
          <button onClick={() => onNav('informe')} className="p-4 bg-gradient-to-br from-stone-100 to-stone-200 hover:from-stone-200 hover:to-stone-300 rounded-lg text-left transition-all border border-stone-300">
            <FileText size={20} className="text-stone-700 mb-2" />
            <div className="font-medium text-stone-900 text-sm">Generar informe anual</div>
            <div className="text-xs text-stone-600 mt-0.5">Evaluación formativa</div>
          </button>
        </div>
      </Card>
    </div>
  );
}

// ============ RESIDENTES ============

function Residentes({ state, setState, focoInicial }) {
  const [modal, setModal] = useState(null);
  const [seleccionado, setSeleccionado] = useState(focoInicial || null);
  const [form, setForm] = useState({ nombre: '', año: 'R1', email: '', fechaInicio: today() });

  useEffect(() => { if (focoInicial) setSeleccionado(focoInicial); }, [focoInicial]);

  function handleAdd() {
    const r = { id: uid(), ...form };
    setState({ ...state, residentes: [...state.residentes, r] });
    setModal(null);
    setForm({ nombre: '', año: 'R1', email: '', fechaInicio: today() });
  }

  function handleDelete(id) {
    if (!confirm('¿Eliminar residente y todos sus datos asociados?')) return;
    setState({
      ...state,
      residentes: state.residentes.filter(r => r.id !== id),
      minicex: state.minicex.filter(m => m.residenteId !== id),
      evaluaciones360: state.evaluaciones360.filter(e => e.residenteId !== id),
      feedback: state.feedback.filter(f => f.residenteId !== id),
      entrevistas: state.entrevistas.filter(e => e.residenteId !== id),
    });
    if (seleccionado === id) setSeleccionado(null);
  }

  if (seleccionado) {
    const r = state.residentes.find(r => r.id === seleccionado);
    if (!r) { setSeleccionado(null); return null; }
    return <ResidenteDetalle residente={r} state={state} setState={setState} onBack={() => setSeleccionado(null)} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-4xl text-stone-900">Residentes</h1>
          <p className="text-stone-600 mt-1">{state.residentes.length} residentes a tu cargo</p>
        </div>
        <Btn onClick={() => setModal('add')} icon={Plus} variant="primary">Añadir residente</Btn>
      </div>

      {state.residentes.length === 0 ? (
        <Card className="p-12 text-center">
          <Users size={40} className="mx-auto text-stone-300 mb-3" />
          <p className="text-stone-600 mb-4">Todavía no has añadido residentes</p>
          <Btn onClick={() => setModal('add')} icon={Plus}>Añadir primer residente</Btn>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.residentes.map(r => {
            const numMiniCEX = state.minicex.filter(m => m.residenteId === r.id).length;
            const num360 = state.evaluaciones360.filter(e => e.residenteId === r.id).length;
            const numFB = state.feedback.filter(f => f.residenteId === r.id).length;
            const numEnt = state.entrevistas.filter(e => e.residenteId === r.id).length;

            // calcular nivel medio competencial
            const niveles = state.competenciasNiveles[r.id] || {};
            const valores = Object.values(niveles);
            const nivelMedio = valores.length ? (valores.reduce((s, v) => s + v, 0) / valores.length).toFixed(1) : '—';

            return (
              <Card key={r.id} className="p-5 hover:shadow-md transition-shadow cursor-pointer" >
                <div onClick={() => setSeleccionado(r.id)}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-stone-700 to-stone-900 rounded-full flex items-center justify-center text-white font-serif text-lg">
                        {r.nombre.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-stone-900">{r.nombre}</div>
                        <div className="text-xs text-stone-500">{r.año} · Inicio {fmtDate(r.fechaInicio)}</div>
                      </div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(r.id); }} className="text-stone-400 hover:text-red-600 p-1">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-2 mt-4 pt-4 border-t border-stone-100 text-center">
                    <div><div className="text-lg font-serif text-stone-900">{numMiniCEX}</div><div className="text-[10px] text-stone-500 uppercase">Mini-CEX</div></div>
                    <div><div className="text-lg font-serif text-stone-900">{num360}</div><div className="text-[10px] text-stone-500 uppercase">360°</div></div>
                    <div><div className="text-lg font-serif text-stone-900">{numFB}</div><div className="text-[10px] text-stone-500 uppercase">Feedback</div></div>
                    <div><div className="text-lg font-serif text-stone-900">{numEnt}</div><div className="text-[10px] text-stone-500 uppercase">Entrev.</div></div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                    <span className="text-stone-500">Nivel competencial medio</span>
                    <Badge color={nivelMedio === '—' ? 'stone' : nivelMedio < 1.5 ? 'green' : nivelMedio < 2.5 ? 'amber' : 'red'}>{nivelMedio}</Badge>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={modal === 'add'} onClose={() => setModal(null)} title="Añadir residente">
        <div className="space-y-4">
          <Field label="Nombre completo">
            <Input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} placeholder="Dr/Dra. Nombre Apellido" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Año de residencia">
              <Select value={form.año} onChange={e => setForm({ ...form, año: e.target.value })}>
                <option>R1</option><option>R2</option><option>R3</option><option>R4</option><option>R5</option>
              </Select>
            </Field>
            <Field label="Fecha de inicio">
              <Input type="date" value={form.fechaInicio} onChange={e => setForm({ ...form, fechaInicio: e.target.value })} />
            </Field>
          </div>
          <Field label="Email (opcional)">
            <Input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="residente@hospital.es" />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
            <Btn onClick={handleAdd} disabled={!form.nombre}>Añadir</Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ============ DETALLE DE RESIDENTE ============

function ResidenteDetalle({ residente, state, setState, onBack }) {
  const [tab, setTab] = useState('competencias');

  const minicex = state.minicex.filter(m => m.residenteId === residente.id);
  const evals = state.evaluaciones360.filter(e => e.residenteId === residente.id);
  const fb = state.feedback.filter(f => f.residenteId === residente.id);
  const ents = state.entrevistas.filter(e => e.residenteId === residente.id);

  const niveles = state.competenciasNiveles[residente.id] || {};
  const millerNiveles = state.miller[residente.id] || {};

  function setNivel(competenciaId, nivel) {
    const newNiveles = { ...niveles, [competenciaId]: nivel };
    setState({
      ...state,
      competenciasNiveles: { ...state.competenciasNiveles, [residente.id]: newNiveles },
    });
  }

  function setMiller(competenciaId, nivel) {
    const newMiller = { ...millerNiveles, [competenciaId]: nivel };
    setState({
      ...state,
      miller: { ...state.miller, [residente.id]: newMiller },
    });
  }

  return (
    <div className="space-y-6">
      <button onClick={onBack} className="text-sm text-stone-600 hover:text-stone-900 flex items-center gap-1">← Volver a residentes</button>

      <Card className="p-6 bg-gradient-to-br from-stone-50 to-white">
        <div className="flex items-start gap-5">
          <div className="w-20 h-20 bg-gradient-to-br from-stone-700 to-stone-900 rounded-full flex items-center justify-center text-white font-serif text-2xl">
            {residente.nombre.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()}
          </div>
          <div className="flex-1">
            <h1 className="font-serif text-3xl text-stone-900">{residente.nombre}</h1>
            <p className="text-stone-600 mt-1">{residente.año} · Inicio {fmtDate(residente.fechaInicio)} {residente.email && `· ${residente.email}`}</p>
            <div className="flex gap-2 mt-3">
              <Badge color="blue">{minicex.length} Mini-CEX</Badge>
              <Badge color="purple">{evals.length} 360°</Badge>
              <Badge color="green">{fb.length} feedback</Badge>
              <Badge color="amber">{ents.length} entrevistas</Badge>
            </div>
          </div>
        </div>
      </Card>

      <div className="border-b border-stone-200 flex gap-1 overflow-x-auto">
        {[
          { id: 'competencias', label: 'Competencias' },
          { id: 'miller', label: 'Pirámide de Miller' },
          { id: 'minicex', label: `Mini-CEX (${minicex.length})` },
          { id: 'eval360', label: `360° (${evals.length})` },
          { id: 'feedback', label: `Feedback (${fb.length})` },
          { id: 'entrevistas', label: `Entrevistas (${ents.length})` },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${tab === t.id ? 'border-stone-900 text-stone-900' : 'border-transparent text-stone-500 hover:text-stone-700'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'competencias' && (
        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="font-serif text-xl text-stone-900 mb-2">Mapa competencial · Niveles de supervisión</h2>
            <p className="text-sm text-stone-600 mb-4">Según el RD 183/2008. Escala de 3 niveles del protocolo de supervisión. Un click registra el nivel actual.</p>

            <div className="grid grid-cols-3 gap-2 mb-6">
              {NIVELES_SUPERVISION.map(n => (
                <div key={n.nivel} className="p-2 rounded-lg text-xs" style={{ backgroundColor: n.bg, color: n.color }}>
                  <div className="font-bold">Nivel {n.nivel} · {n.nombre}</div>
                  <div className="text-[10px] mt-0.5 opacity-90">{n.descripcion}</div>
                </div>
              ))}
            </div>

            {DOMINIOS_TUTOR.map(d => {
              const comps = COMPETENCIAS_RESIDENTE.filter(c => c.dominio === d.id);
              if (comps.length === 0) return null;
              return (
                <div key={d.id} className="mb-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-1 h-5 rounded-full" style={{ backgroundColor: d.color }}></div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600">Dominio {d.id} · {d.nombre}</h3>
                  </div>
                  <div className="space-y-2">
                    {comps.map(c => {
                      const nivel = niveles[c.id];
                      return (
                        <div key={c.id} className="flex items-center gap-3 p-3 bg-stone-50 rounded-lg">
                          <div className="flex-1 text-sm text-stone-900">{c.nombre}</div>
                          <div className="flex gap-1">
                            {[1, 2, 3].map(n => {
                              const n_def = NIVELES_SUPERVISION.find(x => x.nivel === n);
                              const active = nivel === n;
                              return (
                                <button
                                  key={n}
                                  onClick={() => setNivel(c.id, active ? null : n)}
                                  className={`w-8 h-8 rounded-md text-xs font-bold transition-all ${active ? 'ring-2 ring-stone-900 ring-offset-1' : 'opacity-40 hover:opacity-100'}`}
                                  style={{ backgroundColor: n_def.bg, color: n_def.color }}
                                  title={`Nivel ${n}: ${n_def.nombre}`}
                                >
                                  {n}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </Card>
        </div>
      )}

      {tab === 'miller' && (
        <Card className="p-5">
          <h2 className="font-serif text-xl text-stone-900 mb-2">Pirámide de Miller</h2>
          <p className="text-sm text-stone-600 mb-4">Nivel de adquisición competencial según el modelo de Miller (saber → saber cómo → muestra cómo → hace).</p>

          <div className="mb-6">
            <svg viewBox="0 0 400 220" className="w-full max-w-md mx-auto">
              {[
                { y: 20, w: 350, label: 'HACE', subtitle: 'práctica real', color: '#0c4a6e' },
                { y: 60, w: 280, label: 'MUESTRA CÓMO', subtitle: 'simulación', color: '#0369a1' },
                { y: 100, w: 210, label: 'SABE CÓMO', subtitle: 'aplicación', color: '#0ea5e9' },
                { y: 140, w: 140, label: 'SABE', subtitle: 'conocimiento', color: '#7dd3fc' },
              ].map((p, i) => (
                <g key={i}>
                  <polygon points={`${200 - p.w/2},${p.y} ${200 + p.w/2},${p.y} ${200 + (i === 3 ? p.w/2 : (p.w - 70) / 2)},${p.y + 40} ${200 - (i === 3 ? p.w/2 : (p.w - 70) / 2)},${p.y + 40}`} fill={p.color} />
                  <text x="200" y={p.y + 22} textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">{p.label}</text>
                  <text x="200" y={p.y + 35} textAnchor="middle" fill="white" fontSize="9" opacity="0.85">{p.subtitle}</text>
                </g>
              ))}
            </svg>
          </div>

          {DOMINIOS_TUTOR.map(d => {
            const comps = COMPETENCIAS_RESIDENTE.filter(c => c.dominio === d.id);
            if (comps.length === 0) return null;
            return (
              <div key={d.id} className="mb-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-1 h-5 rounded-full" style={{ backgroundColor: d.color }}></div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-stone-600">Dominio {d.id} · {d.nombre}</h3>
                </div>
                <div className="space-y-2">
                  {comps.map(c => {
                    const nivel = millerNiveles[c.id];
                    return (
                      <div key={c.id} className="flex items-center gap-3 p-3 bg-stone-50 rounded-lg">
                        <div className="flex-1 text-sm text-stone-900">{c.nombre}</div>
                        <div className="flex gap-1">
                          {PIRAMIDE_MILLER.slice().reverse().map(m => {
                            const active = nivel === m.nivel;
                            return (
                              <button
                                key={m.nivel}
                                onClick={() => setMiller(c.id, active ? null : m.nivel)}
                                className={`px-2 py-1.5 rounded-md text-[10px] font-bold transition-all ${active ? 'ring-2 ring-stone-900 ring-offset-1 text-white' : 'opacity-40 hover:opacity-100 text-white'}`}
                                style={{ backgroundColor: m.color }}
                                title={m.descripcion}
                              >
                                {m.nombre}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </Card>
      )}

      {tab === 'minicex' && <MiniCEXLista residente={residente} state={state} setState={setState} />}
      {tab === 'eval360' && <Eval360Lista residente={residente} state={state} setState={setState} />}
      {tab === 'feedback' && <FeedbackLista residente={residente} state={state} setState={setState} />}
      {tab === 'entrevistas' && <EntrevistasLista residente={residente} state={state} setState={setState} />}
    </div>
  );
}

// ============ MINI-CEX ============

function MiniCEXLista({ residente, state, setState }) {
  const [modal, setModal] = useState(false);
  const items = state.minicex.filter(m => m.residenteId === residente.id).sort((a,b) => b.fecha.localeCompare(a.fecha));

  function handleSave(data) {
    setState({ ...state, minicex: [...state.minicex, { id: uid(), residenteId: residente.id, ...data }] });
    setModal(false);
  }

  function handleDelete(id) {
    if (!confirm('¿Eliminar este Mini-CEX?')) return;
    setState({ ...state, minicex: state.minicex.filter(m => m.id !== id) });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-stone-600">Mini Clinical Evaluation Exercise (Norcini et al., 1995). Observación directa de un encuentro clínico real.</p>
        <Btn icon={Plus} onClick={() => setModal(true)}>Nuevo Mini-CEX</Btn>
      </div>

      {items.length === 0 ? (
        <Card className="p-8 text-center text-stone-500">
          <ClipboardCheck className="mx-auto mb-2 text-stone-300" size={32} />
          <p className="text-sm">Sin Mini-CEX registrados</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map(m => {
            const total = ITEMS_MINICEX.reduce((s, item) => s + (m.scores?.[item.id] || 0), 0);
            const max = ITEMS_MINICEX.length * 9;
            return (
              <Card key={m.id} className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-medium text-stone-900">{fmtDate(m.fecha)} · {m.escenario}</div>
                    <div className="text-xs text-stone-500 mt-1">Duración: {m.duracion} min · {m.lugar}</div>
                  </div>
                  <button onClick={() => handleDelete(m.id)} className="text-stone-400 hover:text-red-600"><Trash2 size={14} /></button>
                </div>
                <div className="grid grid-cols-7 gap-2 text-center">
                  {ITEMS_MINICEX.map(item => (
                    <div key={item.id}>
                      <div className="text-[10px] text-stone-500 mb-1 leading-tight">{item.nombre.split(' ').slice(0, 2).join(' ')}</div>
                      <div className={`text-sm font-bold py-1 rounded ${(m.scores?.[item.id] || 0) >= 7 ? 'bg-green-100 text-green-800' : (m.scores?.[item.id] || 0) >= 4 ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'}`}>
                        {m.scores?.[item.id] || '—'}
                      </div>
                    </div>
                  ))}
                </div>
                {m.comentarios && <div className="mt-3 pt-3 border-t border-stone-100 text-sm text-stone-700 italic">"{m.comentarios}"</div>}
                <div className="mt-2 text-xs text-stone-500">Total: {total}/{max}</div>
              </Card>
            );
          })}
        </div>
      )}

      {modal && <MiniCEXForm onSave={handleSave} onClose={() => setModal(false)} />}
    </div>
  );
}

function MiniCEXForm({ onSave, onClose }) {
  const [form, setForm] = useState({
    fecha: today(),
    escenario: '',
    lugar: 'Planta',
    duracion: 15,
    scores: {},
    comentarios: '',
  });

  return (
    <Modal open={true} onClose={onClose} title="Nuevo Mini-CEX" wide>
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Fecha"><Input type="date" value={form.fecha} onChange={e => setForm({...form, fecha: e.target.value})} /></Field>
          <Field label="Lugar">
            <Select value={form.lugar} onChange={e => setForm({...form, lugar: e.target.value})}>
              <option>Planta</option><option>Urgencias</option><option>Consultas</option><option>UCI</option><option>Otro</option>
            </Select>
          </Field>
        </div>
        <Field label="Escenario clínico" hint="Tipo de paciente, motivo de consulta">
          <Input value={form.escenario} onChange={e => setForm({...form, escenario: e.target.value})} placeholder="Ej: Paciente con descompensación cardíaca" />
        </Field>
        <Field label="Duración (minutos)">
          <Input type="number" value={form.duracion} onChange={e => setForm({...form, duracion: parseInt(e.target.value)})} />
        </Field>

        <div className="border-t border-stone-200 pt-4">
          <h3 className="font-medium text-stone-900 mb-2">Evaluación (1-9)</h3>
          <p className="text-xs text-stone-500 mb-4">1-3 insatisfactorio · 4-6 satisfactorio · 7-9 superior</p>
          <div className="space-y-3">
            {ITEMS_MINICEX.map(item => (
              <div key={item.id} className="flex items-center gap-3">
                <div className="flex-1 text-sm">{item.nombre}</div>
                <div className="flex gap-1">
                  {[1,2,3,4,5,6,7,8,9].map(n => (
                    <button
                      key={n}
                      onClick={() => setForm({...form, scores: {...form.scores, [item.id]: n}})}
                      className={`w-7 h-7 rounded text-xs font-medium transition-all ${form.scores[item.id] === n ? 'bg-stone-900 text-white' : 'bg-stone-100 hover:bg-stone-200'}`}
                    >{n}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <Field label="Comentarios y feedback al residente">
          <Textarea rows={3} value={form.comentarios} onChange={e => setForm({...form, comentarios: e.target.value})} placeholder="Aspectos positivos, áreas de mejora, plan de acción..." />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
          <Btn onClick={() => form.escenario && onSave(form)} disabled={!form.escenario}>Guardar Mini-CEX</Btn>
        </div>
      </div>
    </Modal>
  );
}

// ============ EVAL 360° ============

function Eval360Lista({ residente, state, setState }) {
  const [modal, setModal] = useState(false);
  const items = state.evaluaciones360.filter(e => e.residenteId === residente.id).sort((a,b) => b.fecha.localeCompare(a.fecha));

  function handleSave(data) {
    setState({ ...state, evaluaciones360: [...state.evaluaciones360, { id: uid(), residenteId: residente.id, ...data }] });
    setModal(false);
  }

  function handleDelete(id) {
    if (!confirm('¿Eliminar esta evaluación?')) return;
    setState({ ...state, evaluaciones360: state.evaluaciones360.filter(e => e.id !== id) });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-stone-600">Feedback de múltiples fuentes (multi-source feedback). Evaluación de la competencia profesional desde diferentes perspectivas.</p>
        <Btn icon={Plus} onClick={() => setModal(true)}>Nueva 360°</Btn>
      </div>

      {items.length === 0 ? (
        <Card className="p-8 text-center text-stone-500">
          <Users className="mx-auto mb-2 text-stone-300" size={32} />
          <p className="text-sm">Sin evaluaciones 360° registradas</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map(e => {
            const valores = Object.values(e.scores || {}).filter(v => typeof v === 'number');
            const promedio = valores.length ? (valores.reduce((s,v) => s+v, 0) / valores.length).toFixed(1) : '—';
            return (
              <Card key={e.id} className="p-4">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-medium text-stone-900">{fmtDate(e.fecha)} · Evaluador: {e.evaluador}</div>
                    <div className="text-xs text-stone-500 mt-1">Tipo: {e.tipoEvaluador}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge color={parseFloat(promedio) >= 4 ? 'green' : parseFloat(promedio) >= 3 ? 'amber' : 'red'}>{promedio}/5</Badge>
                    <button onClick={() => handleDelete(e.id)} className="text-stone-400 hover:text-red-600"><Trash2 size={14} /></button>
                  </div>
                </div>
                {e.comentarios && <div className="mt-2 text-sm text-stone-700 italic">"{e.comentarios}"</div>}
              </Card>
            );
          })}
        </div>
      )}

      {modal && <Eval360Form onSave={handleSave} onClose={() => setModal(false)} />}
    </div>
  );
}

function Eval360Form({ onSave, onClose }) {
  const [form, setForm] = useState({
    fecha: today(),
    evaluador: '',
    tipoEvaluador: 'Compañero médico',
    scores: {},
    comentarios: '',
  });

  return (
    <Modal open={true} onClose={onClose} title="Evaluación 360° · Multi-source feedback" wide>
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Fecha"><Input type="date" value={form.fecha} onChange={e => setForm({...form, fecha: e.target.value})} /></Field>
          <Field label="Tipo de evaluador">
            <Select value={form.tipoEvaluador} onChange={e => setForm({...form, tipoEvaluador: e.target.value})}>
              <option>Compañero médico</option>
              <option>Adjunto/a</option>
              <option>Residente menor</option>
              <option>Residente mayor</option>
              <option>Enfermería</option>
              <option>Personal no sanitario</option>
              <option>Paciente / familiar</option>
              <option>Autoevaluación</option>
            </Select>
          </Field>
        </div>
        <Field label="Nombre del evaluador (anonimizable)">
          <Input value={form.evaluador} onChange={e => setForm({...form, evaluador: e.target.value})} placeholder="Iniciales o anónimo" />
        </Field>

        <div className="border-t border-stone-200 pt-4">
          <h3 className="font-medium text-stone-900 mb-2">Evaluación · Escala Likert 1-5</h3>
          <p className="text-xs text-stone-500 mb-4">1 totalmente en desacuerdo · 5 totalmente de acuerdo · NS/NC permitido</p>

          {['Atención al paciente', 'Trabajo en equipo', 'Profesionalismo', 'Competencia clínica'].map(cat => (
            <div key={cat} className="mb-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">{cat}</h4>
              <div className="space-y-2">
                {ITEMS_360.filter(i => i.categoria === cat).map(item => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="flex-1 text-sm">{item.nombre}</div>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(n => (
                        <button
                          key={n}
                          onClick={() => setForm({...form, scores: {...form.scores, [item.id]: n}})}
                          className={`w-7 h-7 rounded text-xs font-medium ${form.scores[item.id] === n ? 'bg-stone-900 text-white' : 'bg-stone-100 hover:bg-stone-200'}`}
                        >{n}</button>
                      ))}
                      <button
                        onClick={() => setForm({...form, scores: {...form.scores, [item.id]: 'NS'}})}
                        className={`px-2 h-7 rounded text-[10px] font-medium ${form.scores[item.id] === 'NS' ? 'bg-stone-900 text-white' : 'bg-stone-100 hover:bg-stone-200'}`}
                      >NS</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <Field label="Comentarios libres">
          <Textarea rows={3} value={form.comentarios} onChange={e => setForm({...form, comentarios: e.target.value})} />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
          <Btn onClick={() => form.evaluador && onSave(form)} disabled={!form.evaluador}>Guardar evaluación</Btn>
        </div>
      </div>
    </Modal>
  );
}

// ============ FEEDBACK RÁPIDO ============

function FeedbackLista({ residente, state, setState }) {
  const [modal, setModal] = useState(false);
  const items = state.feedback.filter(f => f.residenteId === residente.id).sort((a,b) => b.timestamp.localeCompare(a.timestamp));

  function handleSave(data) {
    setState({ ...state, feedback: [...state.feedback, { id: uid(), residenteId: residente.id, timestamp: new Date().toISOString(), ...data }] });
    setModal(false);
  }

  function handleDelete(id) {
    if (!confirm('¿Eliminar este feedback?')) return;
    setState({ ...state, feedback: state.feedback.filter(f => f.id !== id) });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-stone-600">Notas formativas vinculadas a competencias. Pensado para entre paciente y paciente.</p>
        <Btn icon={Plus} onClick={() => setModal(true)} variant="accent">Feedback rápido</Btn>
      </div>

      {items.length === 0 ? (
        <Card className="p-8 text-center text-stone-500">
          <MessageSquare className="mx-auto mb-2 text-stone-300" size={32} />
          <p className="text-sm">Sin feedback registrado</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map(f => {
            const comp = COMPETENCIAS_RESIDENTE.find(c => c.id === f.competenciaId);
            const dom = comp ? DOMINIOS_TUTOR.find(d => d.id === comp.dominio) : null;
            return (
              <Card key={f.id} className="p-4 hover:shadow-sm transition-shadow">
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 ${f.tipo === 'positivo' ? 'bg-green-500' : f.tipo === 'mejora' ? 'bg-amber-500' : 'bg-red-500'}`}></div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-1">
                      <div className="text-xs text-stone-500">{fmtDateTime(f.timestamp)} · {f.contexto}</div>
                      <button onClick={() => handleDelete(f.id)} className="text-stone-400 hover:text-red-600"><Trash2 size={12} /></button>
                    </div>
                    <p className="text-sm text-stone-900 leading-relaxed">{f.contenido}</p>
                    {comp && <div className="mt-2"><Badge color="stone">{dom?.id} · {comp.nombre}</Badge></div>}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {modal && <FeedbackForm onSave={handleSave} onClose={() => setModal(false)} />}
    </div>
  );
}

function FeedbackForm({ onSave, onClose }) {
  const [form, setForm] = useState({
    contenido: '',
    competenciaId: '',
    tipo: 'positivo',
    contexto: 'Pase de planta',
  });

  return (
    <Modal open={true} onClose={onClose} title="Feedback formativo">
      <div className="space-y-4">
        <Field label="¿Qué has observado?" hint="Sé específico: situación concreta, conducta concreta, impacto.">
          <Textarea rows={4} value={form.contenido} onChange={e => setForm({...form, contenido: e.target.value})} placeholder="Ej: Durante el ingreso del paciente con DM2 descompensada, identificó correctamente la cetoacidosis y pautó la insulinoterapia siguiendo protocolo. Iniciativa propia." autoFocus />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Tipo">
            <Select value={form.tipo} onChange={e => setForm({...form, tipo: e.target.value})}>
              <option value="positivo">Refuerzo positivo</option>
              <option value="mejora">Área de mejora</option>
              <option value="critico">Crítico</option>
            </Select>
          </Field>
          <Field label="Contexto">
            <Select value={form.contexto} onChange={e => setForm({...form, contexto: e.target.value})}>
              <option>Pase de planta</option><option>Urgencias</option><option>Consulta</option>
              <option>Sesión clínica</option><option>Guardia</option><option>Otro</option>
            </Select>
          </Field>
        </div>

        <Field label="Vincular a competencia (opcional)">
          <Select value={form.competenciaId} onChange={e => setForm({...form, competenciaId: e.target.value})}>
            <option value="">— Ninguna —</option>
            {DOMINIOS_TUTOR.map(d => (
              <optgroup key={d.id} label={`${d.id}. ${d.nombre}`}>
                {COMPETENCIAS_RESIDENTE.filter(c => c.dominio === d.id).map(c => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </optgroup>
            ))}
          </Select>
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
          <Btn onClick={() => form.contenido && onSave(form)} disabled={!form.contenido}>Guardar feedback</Btn>
        </div>
      </div>
    </Modal>
  );
}

// ============ ENTREVISTAS ============

function EntrevistasLista({ residente, state, setState }) {
  const [modal, setModal] = useState(false);
  const items = state.entrevistas.filter(e => e.residenteId === residente.id).sort((a,b) => b.fecha.localeCompare(a.fecha));

  function handleSave(data) {
    setState({ ...state, entrevistas: [...state.entrevistas, { id: uid(), residenteId: residente.id, ...data }] });
    setModal(false);
  }

  function handleDelete(id) {
    if (!confirm('¿Eliminar esta entrevista?')) return;
    setState({ ...state, entrevistas: state.entrevistas.filter(e => e.id !== id) });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-sm text-stone-600">Mínimo 4 al año (RD 183/2008, Art. 11). {items.length} registradas en este año.</p>
        <Btn icon={Plus} onClick={() => setModal(true)}>Nueva entrevista</Btn>
      </div>

      {items.length === 0 ? (
        <Card className="p-8 text-center text-stone-500">
          <Calendar className="mx-auto mb-2 text-stone-300" size={32} />
          <p className="text-sm">Sin entrevistas registradas</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map(e => (
            <Card key={e.id} className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <div className="font-medium text-stone-900">{fmtDate(e.fecha)} · Entrevista {e.tipo}</div>
                  <div className="text-xs text-stone-500 mt-1">Duración: {e.duracion} min</div>
                </div>
                <button onClick={() => handleDelete(e.id)} className="text-stone-400 hover:text-red-600"><Trash2 size={14} /></button>
              </div>
              {e.objetivos && <div className="mt-2 text-sm"><span className="font-medium text-stone-700">Objetivos: </span><span className="text-stone-600">{e.objetivos}</span></div>}
              {e.acuerdos && <div className="mt-1 text-sm"><span className="font-medium text-stone-700">Acuerdos: </span><span className="text-stone-600">{e.acuerdos}</span></div>}
              {e.observaciones && <div className="mt-1 text-sm"><span className="font-medium text-stone-700">Observaciones: </span><span className="text-stone-600">{e.observaciones}</span></div>}
            </Card>
          ))}
        </div>
      )}

      {modal && <EntrevistaForm onSave={handleSave} onClose={() => setModal(false)} />}
    </div>
  );
}

function EntrevistaForm({ onSave, onClose }) {
  const [form, setForm] = useState({
    fecha: today(),
    tipo: 'estructurada',
    duracion: 30,
    objetivos: '',
    acuerdos: '',
    observaciones: '',
  });

  return (
    <Modal open={true} onClose={onClose} title="Nueva entrevista tutorial">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <Field label="Fecha"><Input type="date" value={form.fecha} onChange={e => setForm({...form, fecha: e.target.value})} /></Field>
          <Field label="Tipo">
            <Select value={form.tipo} onChange={e => setForm({...form, tipo: e.target.value})}>
              <option value="estructurada">Estructurada</option>
              <option value="formativa">Formativa</option>
              <option value="sumativa">Sumativa</option>
              <option value="puntual">Puntual</option>
            </Select>
          </Field>
          <Field label="Duración (min)"><Input type="number" value={form.duracion} onChange={e => setForm({...form, duracion: parseInt(e.target.value)})} /></Field>
        </div>
        <Field label="Objetivos de la entrevista">
          <Textarea rows={2} value={form.objetivos} onChange={e => setForm({...form, objetivos: e.target.value})} placeholder="Revisar progreso de la rotación de cardiología, identificar áreas de mejora..." />
        </Field>
        <Field label="Acuerdos y plan de acción">
          <Textarea rows={3} value={form.acuerdos} onChange={e => setForm({...form, acuerdos: e.target.value})} placeholder="Asistir a 2 sesiones de la unidad de IC, completar curso ECG, presentar 1 sesión bibliográfica..." />
        </Field>
        <Field label="Observaciones">
          <Textarea rows={2} value={form.observaciones} onChange={e => setForm({...form, observaciones: e.target.value})} />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Btn variant="ghost" onClick={onClose}>Cancelar</Btn>
          <Btn onClick={() => onSave(form)}>Guardar entrevista</Btn>
        </div>
      </div>
    </Modal>
  );
}

// ============ FEEDBACK GENERAL (entrada rápida desde dashboard) ============

function FeedbackRapido({ state, setState }) {
  const [residenteId, setResidenteId] = useState('');
  const [contenido, setContenido] = useState('');
  const [competenciaId, setCompetenciaId] = useState('');
  const [tipo, setTipo] = useState('positivo');
  const [contexto, setContexto] = useState('Pase de planta');
  const [guardado, setGuardado] = useState(false);

  function handleSave() {
    if (!residenteId || !contenido) return;
    const nuevo = {
      id: uid(),
      residenteId,
      timestamp: new Date().toISOString(),
      contenido, competenciaId, tipo, contexto,
    };
    setState({ ...state, feedback: [...state.feedback, nuevo] });
    setContenido('');
    setCompetenciaId('');
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2000);
  }

  if (state.residentes.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-stone-600">Añade primero algún residente para poder registrar feedback.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-serif text-4xl text-stone-900">Feedback rápido</h1>
        <p className="text-stone-600 mt-1">30 segundos. Entre paciente y paciente. Acumula evidencia para la evaluación anual.</p>
      </div>

      <Card className="p-6">
        <div className="space-y-4">
          <Field label="Residente">
            <Select value={residenteId} onChange={e => setResidenteId(e.target.value)}>
              <option value="">Selecciona...</option>
              {state.residentes.map(r => <option key={r.id} value={r.id}>{r.nombre} ({r.año})</option>)}
            </Select>
          </Field>

          <Field label="¿Qué has observado?">
            <Textarea rows={4} value={contenido} onChange={e => setContenido(e.target.value)} placeholder="Sé específico. Situación → Conducta → Impacto." />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Tipo">
              <div className="flex gap-2">
                {[
                  { v: 'positivo', l: 'Positivo', c: 'bg-green-100 text-green-800' },
                  { v: 'mejora', l: 'Mejora', c: 'bg-amber-100 text-amber-800' },
                  { v: 'critico', l: 'Crítico', c: 'bg-red-100 text-red-800' },
                ].map(opt => (
                  <button key={opt.v} onClick={() => setTipo(opt.v)} className={`flex-1 py-2 rounded-md text-xs font-medium ${tipo === opt.v ? opt.c + ' ring-2 ring-stone-900' : 'bg-stone-100 text-stone-600'}`}>{opt.l}</button>
                ))}
              </div>
            </Field>
            <Field label="Contexto">
              <Select value={contexto} onChange={e => setContexto(e.target.value)}>
                <option>Pase de planta</option><option>Urgencias</option><option>Consulta</option>
                <option>Sesión clínica</option><option>Guardia</option><option>Otro</option>
              </Select>
            </Field>
          </div>

          <Field label="Competencia (opcional)">
            <Select value={competenciaId} onChange={e => setCompetenciaId(e.target.value)}>
              <option value="">— Ninguna —</option>
              {DOMINIOS_TUTOR.map(d => (
                <optgroup key={d.id} label={`${d.id}. ${d.nombre}`}>
                  {COMPETENCIAS_RESIDENTE.filter(c => c.dominio === d.id).map(c => (
                    <option key={c.id} value={c.id}>{c.nombre}</option>
                  ))}
                </optgroup>
              ))}
            </Select>
          </Field>

          <Btn onClick={handleSave} disabled={!residenteId || !contenido} variant="primary" full size="lg" icon={guardado ? CheckCircle2 : MessageSquare}>
            {guardado ? '¡Guardado!' : 'Guardar feedback'}
          </Btn>
        </div>
      </Card>
    </div>
  );
}

// ============ INFORME ANUAL ============

function InformeAnual({ state }) {
  const [residenteId, setResidenteId] = useState(state.residentes[0]?.id || '');

  if (state.residentes.length === 0) {
    return <Card className="p-8 text-center"><p className="text-stone-600">Añade residentes para generar informes.</p></Card>;
  }

  const r = state.residentes.find(x => x.id === residenteId);
  if (!r) return null;

  const minicex = state.minicex.filter(m => m.residenteId === r.id);
  const evals360 = state.evaluaciones360.filter(e => e.residenteId === r.id);
  const fb = state.feedback.filter(f => f.residenteId === r.id);
  const ents = state.entrevistas.filter(e => e.residenteId === r.id);
  const niveles = state.competenciasNiveles[r.id] || {};
  const millerNiveles = state.miller[r.id] || {};

  // Promedios
  function promedioMiniCEX() {
    if (minicex.length === 0) return null;
    const todos = minicex.flatMap(m => Object.values(m.scores || {}).filter(v => typeof v === 'number'));
    return todos.length ? (todos.reduce((s, v) => s + v, 0) / todos.length).toFixed(1) : null;
  }

  function promedio360() {
    if (evals360.length === 0) return null;
    const todos = evals360.flatMap(e => Object.values(e.scores || {}).filter(v => typeof v === 'number'));
    return todos.length ? (todos.reduce((s, v) => s + v, 0) / todos.length).toFixed(1) : null;
  }

  const fbPositivos = fb.filter(f => f.tipo === 'positivo').length;
  const fbMejora = fb.filter(f => f.tipo === 'mejora').length;
  const fbCriticos = fb.filter(f => f.tipo === 'critico').length;

  function exportarHTML() {
    const win = window.open('', '_blank');
    win.document.write(`
      <!DOCTYPE html><html><head><title>Informe formativo - ${r.nombre}</title>
      <style>
        body { font-family: Georgia, serif; max-width: 800px; margin: 40px auto; padding: 20px; color: #1c1917; line-height: 1.6; }
        h1 { font-size: 28px; border-bottom: 3px solid #1c1917; padding-bottom: 10px; }
        h2 { font-size: 18px; margin-top: 30px; color: #44403c; }
        .meta { color: #78716c; font-size: 13px; margin-bottom: 30px; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { padding: 8px 12px; border-bottom: 1px solid #e7e5e4; text-align: left; font-size: 13px; }
        th { background: #f5f5f4; font-weight: 600; }
        .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; }
        .b-green { background: #dcfce7; color: #166534; }
        .b-amber { background: #fef3c7; color: #92400e; }
        .b-red { background: #fee2e2; color: #991b1b; }
        @media print { body { margin: 0; } }
      </style></head><body>
      <h1>Informe de evaluación formativa</h1>
      <div class="meta">
        <strong>Residente:</strong> ${r.nombre} (${r.año})<br>
        <strong>Tutor/a:</strong> ${state.tutor.nombre}<br>
        <strong>Centro:</strong> ${state.tutor.hospital}<br>
        <strong>Periodo:</strong> ${fmtDate(r.fechaInicio)} – ${fmtDate(today())}<br>
        <strong>Generado:</strong> ${fmtDate(today())}
      </div>

      <h2>Resumen de actividad formativa</h2>
      <table>
        <tr><th>Instrumento</th><th>Cantidad</th><th>Promedio</th></tr>
        <tr><td>Mini-CEX</td><td>${minicex.length}</td><td>${promedioMiniCEX() || '—'} / 9</td></tr>
        <tr><td>Evaluaciones 360°</td><td>${evals360.length}</td><td>${promedio360() || '—'} / 5</td></tr>
        <tr><td>Notas de feedback</td><td>${fb.length}</td><td>${fbPositivos}+ / ${fbMejora}~ / ${fbCriticos}-</td></tr>
        <tr><td>Entrevistas tutoriales</td><td>${ents.length}</td><td>Mín. 4/año (RD 183/2008)</td></tr>
      </table>

      <h2>Mapa competencial · Niveles de supervisión alcanzados</h2>
      ${DOMINIOS_TUTOR.map(d => {
        const comps = COMPETENCIAS_RESIDENTE.filter(c => c.dominio === d.id);
        return `
          <h3 style="font-size: 14px; margin-top: 20px;">Dominio ${d.id}: ${d.nombre}</h3>
          <table><tr><th>Competencia</th><th>Nivel actual</th><th>Pirámide Miller</th></tr>
          ${comps.map(c => {
            const n = niveles[c.id];
            const m = millerNiveles[c.id];
            const nivelDef = NIVELES_SUPERVISION.find(x => x.nivel === n);
            const millerDef = PIRAMIDE_MILLER.find(x => x.nivel === m);
            const cls = n === 1 ? 'b-green' : n === 2 ? 'b-amber' : n === 3 ? 'b-red' : '';
            return `<tr><td>${c.nombre}</td><td>${n ? `<span class="badge ${cls}">N${n} · ${nivelDef.nombre}</span>` : '—'}</td><td>${millerDef ? millerDef.nombre : '—'}</td></tr>`;
          }).join('')}
          </table>
        `;
      }).join('')}

      <h2>Entrevistas tutoriales realizadas</h2>
      ${ents.length === 0 ? '<p>Sin entrevistas registradas.</p>' :
        '<table><tr><th>Fecha</th><th>Tipo</th><th>Acuerdos</th></tr>' +
        ents.map(e => `<tr><td>${fmtDate(e.fecha)}</td><td>${e.tipo}</td><td>${e.acuerdos || '—'}</td></tr>`).join('') + '</table>'
      }

      <h2>Síntesis del feedback formativo</h2>
      <p><strong>Refuerzos positivos:</strong> ${fbPositivos} · <strong>Áreas de mejora:</strong> ${fbMejora} · <strong>Aspectos críticos:</strong> ${fbCriticos}</p>
      ${fb.length > 0 ? '<table><tr><th>Fecha</th><th>Tipo</th><th>Observación</th></tr>' +
        fb.slice(0, 10).map(f => `<tr><td>${fmtDate(f.timestamp.split('T')[0])}</td><td>${f.tipo}</td><td>${f.contenido}</td></tr>`).join('') + '</table>' : ''}

      <h2>Conclusión y propuesta del tutor</h2>
      <p style="background: #fafaf9; padding: 15px; border-left: 3px solid #1c1917;">[Espacio para conclusión cualitativa del tutor antes de la entrega oficial al jefe de estudios]</p>

      <p style="margin-top: 60px; font-size: 12px; color: #78716c;">
        Documento generado por Cuadro de Mando del Tutor MIR · Basado en el RD 183/2008 y el programa oficial de la especialidad · Cumplimiento RGPD por diseño.
      </p>
      </body></html>
    `);
    win.document.close();
    setTimeout(() => win.print(), 500);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-stone-900">Informe anual</h1>
        <p className="text-stone-600 mt-1">Genera la evaluación formativa con toda la evidencia acumulada del año.</p>
      </div>

      <Card className="p-5">
        <Field label="Selecciona residente">
          <Select value={residenteId} onChange={e => setResidenteId(e.target.value)}>
            {state.residentes.map(r => <option key={r.id} value={r.id}>{r.nombre} ({r.año})</option>)}
          </Select>
        </Field>
      </Card>

      <Card className="p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="font-serif text-2xl text-stone-900">{r.nombre}</h2>
            <p className="text-stone-600 text-sm">{r.año} · Inicio {fmtDate(r.fechaInicio)}</p>
          </div>
          <Btn onClick={exportarHTML} icon={Download} variant="primary">Exportar PDF</Btn>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <div className="p-4 bg-blue-50 rounded-lg">
            <ClipboardCheck size={16} className="text-blue-700 mb-2" />
            <div className="text-2xl font-serif text-stone-900">{minicex.length}</div>
            <div className="text-xs text-stone-600">Mini-CEX</div>
            {promedioMiniCEX() && <div className="text-xs text-blue-700 mt-1">Media: {promedioMiniCEX()}/9</div>}
          </div>
          <div className="p-4 bg-purple-50 rounded-lg">
            <Users size={16} className="text-purple-700 mb-2" />
            <div className="text-2xl font-serif text-stone-900">{evals360.length}</div>
            <div className="text-xs text-stone-600">Eval. 360°</div>
            {promedio360() && <div className="text-xs text-purple-700 mt-1">Media: {promedio360()}/5</div>}
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <MessageSquare size={16} className="text-green-700 mb-2" />
            <div className="text-2xl font-serif text-stone-900">{fb.length}</div>
            <div className="text-xs text-stone-600">Feedback</div>
            <div className="text-xs text-green-700 mt-1">{fbPositivos}+ {fbMejora}~ {fbCriticos}-</div>
          </div>
          <div className="p-4 bg-amber-50 rounded-lg">
            <Calendar size={16} className="text-amber-700 mb-2" />
            <div className="text-2xl font-serif text-stone-900">{ents.length}</div>
            <div className="text-xs text-stone-600">Entrevistas</div>
            <div className="text-xs text-amber-700 mt-1">{ents.length >= 4 ? '✓ Cumple RD' : `Faltan ${4 - ents.length}`}</div>
          </div>
        </div>

        <div className="border-t border-stone-200 pt-5">
          <h3 className="font-medium text-stone-900 mb-3">Síntesis competencial</h3>
          {DOMINIOS_TUTOR.map(d => {
            const comps = COMPETENCIAS_RESIDENTE.filter(c => c.dominio === d.id);
            const evaluadas = comps.filter(c => niveles[c.id]);
            const promedio = evaluadas.length ? (evaluadas.reduce((s, c) => s + niveles[c.id], 0) / evaluadas.length).toFixed(1) : null;
            return (
              <div key={d.id} className="flex items-center gap-3 py-2 border-b border-stone-100 last:border-0">
                <div className="w-1 h-6 rounded-full" style={{ backgroundColor: d.color }}></div>
                <div className="flex-1 text-sm text-stone-900">{d.id}. {d.nombre}</div>
                <div className="text-xs text-stone-500">{evaluadas.length}/{comps.length} eval.</div>
                {promedio && (
                  <Badge color={promedio < 1.5 ? 'green' : promedio < 2.5 ? 'amber' : 'red'}>
                    N{promedio}
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

// ============ ANALÍTICA GLOBAL ============

function Analitica({ state }) {
  if (state.residentes.length === 0) {
    return <Card className="p-8 text-center"><p className="text-stone-600">Añade residentes para ver analítica.</p></Card>;
  }

  // Distribución competencial promedio del servicio
  const promediosPorDominio = DOMINIOS_TUTOR.map(d => {
    const comps = COMPETENCIAS_RESIDENTE.filter(c => c.dominio === d.id);
    const valores = [];
    state.residentes.forEach(r => {
      const niv = state.competenciasNiveles[r.id] || {};
      comps.forEach(c => {
        if (niv[c.id]) valores.push(niv[c.id]);
      });
    });
    return {
      dominio: d,
      promedio: valores.length ? (valores.reduce((s, v) => s + v, 0) / valores.length) : null,
      evaluadas: valores.length,
      total: comps.length * state.residentes.length,
    };
  });

  // Heatmap de actividad por mes
  const meses = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    meses.push({ mes: d.toLocaleDateString('es-ES', { month: 'short', year: '2-digit' }), key: d.toISOString().slice(0, 7) });
  }

  const actividadPorMes = meses.map(m => {
    const minicex = state.minicex.filter(x => x.fecha?.startsWith(m.key)).length;
    const e360 = state.evaluaciones360.filter(x => x.fecha?.startsWith(m.key)).length;
    const fb = state.feedback.filter(x => x.timestamp?.startsWith(m.key)).length;
    const ent = state.entrevistas.filter(x => x.fecha?.startsWith(m.key)).length;
    return { ...m, minicex, e360, fb, ent, total: minicex + e360 + fb + ent };
  });

  const maxActividad = Math.max(...actividadPorMes.map(x => x.total), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-stone-900">Analítica del servicio</h1>
        <p className="text-stone-600 mt-1">Visión global de la formación tutorial.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <h2 className="font-serif text-xl text-stone-900 mb-4">Nivel competencial por dominio</h2>
          <p className="text-xs text-stone-500 mb-4">Promedio de niveles de supervisión (1=mejor, 3=máxima supervisión).</p>
          <div className="space-y-3">
            {promediosPorDominio.map(p => (
              <div key={p.dominio.id}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-stone-900">{p.dominio.id}. {p.dominio.nombre}</span>
                  <span className="text-xs text-stone-500">{p.promedio ? `N${p.promedio.toFixed(1)}` : 'sin datos'} · {p.evaluadas}/{p.total}</span>
                </div>
                <div className="h-2 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: p.promedio ? `${((4 - p.promedio) / 3) * 100}%` : '0%',
                      backgroundColor: p.dominio.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-serif text-xl text-stone-900 mb-4">Actividad evaluadora · 12 meses</h2>
          <p className="text-xs text-stone-500 mb-4">Volumen total de evaluaciones, feedback y entrevistas.</p>
          <div className="grid grid-cols-12 gap-1 h-32 items-end">
            {actividadPorMes.map(m => (
              <div key={m.key} className="flex flex-col items-center justify-end h-full" title={`${m.mes}: ${m.total} actividades`}>
                <div className="w-full bg-stone-900 rounded-t" style={{ height: `${(m.total / maxActividad) * 100}%`, minHeight: m.total > 0 ? '4px' : '0' }}></div>
                <div className="text-[9px] text-stone-500 mt-1 -rotate-45 origin-left whitespace-nowrap">{m.mes}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h2 className="font-serif text-xl text-stone-900 mb-4">Estado por residente</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs uppercase text-stone-500">
                <th className="text-left py-2">Residente</th>
                <th className="text-center py-2">Año</th>
                <th className="text-center py-2">Mini-CEX</th>
                <th className="text-center py-2">360°</th>
                <th className="text-center py-2">Feedback</th>
                <th className="text-center py-2">Entrev.</th>
                <th className="text-center py-2">Cumple RD</th>
                <th className="text-center py-2">Nivel medio</th>
              </tr>
            </thead>
            <tbody>
              {state.residentes.map(r => {
                const numMC = state.minicex.filter(m => m.residenteId === r.id).length;
                const num360 = state.evaluaciones360.filter(e => e.residenteId === r.id).length;
                const numFB = state.feedback.filter(f => f.residenteId === r.id).length;
                const numEnt = state.entrevistas.filter(e => e.residenteId === r.id).length;
                const niveles = state.competenciasNiveles[r.id] || {};
                const valores = Object.values(niveles);
                const promedio = valores.length ? (valores.reduce((s, v) => s + v, 0) / valores.length).toFixed(1) : '—';

                return (
                  <tr key={r.id} className="border-b border-stone-100 hover:bg-stone-50">
                    <td className="py-3 font-medium text-stone-900">{r.nombre}</td>
                    <td className="text-center"><Badge color="stone">{r.año}</Badge></td>
                    <td className="text-center">{numMC}</td>
                    <td className="text-center">{num360}</td>
                    <td className="text-center">{numFB}</td>
                    <td className="text-center">{numEnt}</td>
                    <td className="text-center">{numEnt >= 4 ? <Badge color="green">✓</Badge> : <Badge color="amber">{4 - numEnt} pdte.</Badge>}</td>
                    <td className="text-center">
                      <Badge color={promedio === '—' ? 'stone' : parseFloat(promedio) < 1.5 ? 'green' : parseFloat(promedio) < 2.5 ? 'amber' : 'red'}>{promedio}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ============ MARCO NORMATIVO (referencias públicas) ============

function MarcoTeorico() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-4xl text-stone-900">Marco normativo</h1>
        <p className="text-stone-600 mt-1">Referencias legales y metodológicas que sustentan la app.</p>
      </div>

      <Card className="p-6 bg-gradient-to-br from-amber-50 to-stone-50 border-amber-200">
        <div className="flex items-start gap-3">
          <BookOpen className="text-amber-700 mt-0.5" size={20} />
          <div>
            <h3 className="font-medium text-stone-900 mb-1">Normativa española de formación sanitaria especializada</h3>
            <ul className="text-sm text-stone-700 space-y-1 list-disc list-inside">
              <li>Real Decreto 183/2008, de 8 de febrero · Funciones del tutor (Art. 11) y deber de supervisión (Art. 14)</li>
              <li>Ley 44/2003 de Ordenación de las Profesiones Sanitarias (LOPS) · Gestión clínica (Art. 10)</li>
              <li>Programa oficial de la especialidad de Medicina Interna · Comisión Nacional</li>
              <li>Guía-itinerario formativo tipo (GIFT) y plan individual de formación del residente</li>
            </ul>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-serif text-xl text-stone-900 mb-4">Los 5 dominios competenciales del tutor</h2>
        <div className="space-y-3">
          {DOMINIOS_TUTOR.map(d => (
            <div key={d.id} className="flex items-start gap-3 p-3 bg-stone-50 rounded-lg">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm flex-shrink-0" style={{ backgroundColor: d.color }}>{d.id}</div>
              <div>
                <div className="font-medium text-stone-900">{d.nombre}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="font-serif text-xl text-stone-900 mb-4">Niveles de supervisión (RD 183/2008)</h2>
        <div className="space-y-2">
          {NIVELES_SUPERVISION.map(n => (
            <div key={n.nivel} className="p-3 rounded-lg border" style={{ backgroundColor: n.bg, borderColor: n.color + '30' }}>
              <div className="flex items-center gap-2">
                <span className="font-bold" style={{ color: n.color }}>Nivel {n.nivel}</span>
                <span className="font-medium" style={{ color: n.color }}>· {n.nombre}</span>
              </div>
              <div className="text-sm mt-1" style={{ color: n.color }}>{n.descripcion}</div>
            </div>
          ))}
        </div>
        <p className="text-xs text-stone-500 mt-3 italic">Los residentes de primer año deben tener siempre supervisión máxima.</p>
      </Card>

      <Card className="p-5">
        <h2 className="font-serif text-xl text-stone-900 mb-4">Modelos de evaluación de referencia</h2>
        <div className="space-y-3">
          <div className="p-3 bg-stone-50 rounded-lg">
            <div className="font-medium text-stone-900">Pirámide de Miller (1990)</div>
            <p className="text-sm text-stone-600 mt-1">Modelo jerárquico de evaluación de la competencia clínica: sabe, sabe cómo, muestra cómo, hace.</p>
            <p className="text-xs text-stone-500 mt-1 italic">Miller GE. The assessment of clinical skills/competence/performance. Acad Med. 1990;65(9):S63-7.</p>
          </div>
          <div className="p-3 bg-stone-50 rounded-lg">
            <div className="font-medium text-stone-900">Mini-CEX (Mini Clinical Evaluation Exercise)</div>
            <p className="text-sm text-stone-600 mt-1">Observación directa estructurada de un encuentro clínico real, con feedback inmediato.</p>
            <p className="text-xs text-stone-500 mt-1 italic">Norcini JJ, et al. The Mini-CEX: a method for assessing clinical skills. Ann Intern Med. 2003;138(6):476-81.</p>
          </div>
          <div className="p-3 bg-stone-50 rounded-lg">
            <div className="font-medium text-stone-900">Evaluación 360° · Multi-source feedback</div>
            <p className="text-sm text-stone-600 mt-1">Evaluación de la competencia profesional integrando perspectivas de pacientes, compañeros, equipo y autoevaluación.</p>
          </div>
          <div className="p-3 bg-stone-50 rounded-lg">
            <div className="font-medium text-stone-900">Actividades profesionales confiables (EPAs)</div>
            <p className="text-sm text-stone-600 mt-1">Tareas clínicas que integran múltiples competencias y permiten decisiones graduales sobre supervisión y autonomía.</p>
            <p className="text-xs text-stone-500 mt-1 italic">Ten Cate O. Nuts and bolts of entrustable professional activities. J Grad Med Educ. 2013;5(1):157-8.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ============ APP RAÍZ ============

export default function App() {
  const [state, setStateRaw] = useState(initialState);
  const [loading, setLoading] = useState(true);
  const [vista, setVista] = useState('dashboard');
  const [foco, setFoco] = useState(null);

  useEffect(() => {
    loadState().then(s => {
      setStateRaw(s);
      setLoading(false);
    });
  }, []);

  function setState(newState) {
    setStateRaw(newState);
    saveState(newState);
  }

  function navegar(v, focoId = null) {
    setVista(v);
    setFoco(focoId);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-stone-600">Cargando...</div>
      </div>
    );
  }

  if (!state.tutor.onboarded) {
    return <Onboarding onComplete={(t) => setState({ ...state, tutor: { ...state.tutor, ...t, onboarded: true } })} />;
  }

  const NAV = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'residentes', label: 'Residentes', icon: Users },
    { id: 'feedback', label: 'Feedback rápido', icon: MessageSquare },
    { id: 'analitica', label: 'Analítica', icon: BarChart3 },
    { id: 'informe', label: 'Informe anual', icon: FileText },
    { id: 'marco', label: 'Marco normativo', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-stone-50" style={{ fontFamily: '"Inter", system-ui, sans-serif' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:ital,wght@0,400;0,500;0,600;1,400&family=Inter:wght@400;500;600;700&display=swap');
        .font-serif { font-family: 'Crimson Pro', Georgia, serif; }
        body { font-family: 'Inter', system-ui, sans-serif; }
      `}</style>

      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="w-60 bg-white border-r border-stone-200 flex flex-col flex-shrink-0">
          <div className="p-5 border-b border-stone-200">
            <div className="font-serif text-xl text-stone-900 leading-tight">Tutor MIR</div>
            <div className="text-[10px] text-stone-500 uppercase tracking-widest mt-0.5">Medicina Interna · 2026</div>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            {NAV.map(n => (
              <button
                key={n.id}
                onClick={() => navegar(n.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${vista === n.id ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-100'}`}
              >
                <n.icon size={16} />
                {n.label}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-stone-200">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-stone-700 to-stone-900 flex items-center justify-center text-white text-xs font-bold">
                {state.tutor.nombre.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-stone-900 truncate">{state.tutor.nombre}</div>
                <div className="text-[10px] text-stone-500 truncate">{state.tutor.hospital}</div>
              </div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 p-8 overflow-x-hidden">
          {vista === 'dashboard' && <Dashboard state={state} onNav={navegar} />}
          {vista === 'residentes' && <Residentes state={state} setState={setState} focoInicial={foco} />}
          {vista === 'feedback' && <FeedbackRapido state={state} setState={setState} />}
          {vista === 'minicex' && <Residentes state={state} setState={setState} />}
          {vista === 'entrevistas' && <Residentes state={state} setState={setState} />}
          {vista === 'analitica' && <Analitica state={state} />}
          {vista === 'informe' && <InformeAnual state={state} />}
          {vista === 'marco' && <MarcoTeorico />}
        </main>
      </div>
    </div>
  );
}
