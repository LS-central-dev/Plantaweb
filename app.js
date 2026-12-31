// @ts-nocheck
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm";

const SUPABASE_URL = "https://vjnwmjssieootdzkqrdw.supabase.co";
const SUPABASE_KEY = "sb_publishable_x9aw1wpAG6FzUNMDDfZiCw_Ez4CvCAK";
const TABLA_ESTADO = "estado_app";
const TABLA_MIEMBROS = "miembros_clan";
const TABLA_CODIGOS_DISCORD = "codigos_vinculacion_discord";
const ID_REGISTRO = "principal";

// Edge Function de Supabase para sincronizar/verificar roles reales de Discord en servidor
const DISCORD_VERIFY_ENDPOINT = "https://vjnwmjssieootdzkqrdw.supabase.co/functions/v1/sync-discord-roles";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: "pkce"
  }
});
window.appSupabase = supabase;

const CLAVE_ESTADO = "ls_central_estado_v6_5";
const CLAVE_VINCULO_DISCORD = "ls_discord_vinculo_v1";
const MS_DIA = 24 * 60 * 60 * 1000;
const DIAS_PRUEBA_RECLUTA = 7;
const MAX_PARTICIPANTES_SALA = 16;
const MAX_ENTRENAMIENTOS_DIA = 2;
const MAX_CURSOS_DIA = 1;
const MAX_MERITO_DOCENCIA_APROBADA = 50;

const NIVEL_RANGO = {
  "Recluta": 1,
  "Soldado raso": 2,
  "Cabo segundo": 3,
  "Cabo primero": 4,
  "Sargento segundo": 5,
  "Sargento primero": 6,
  "Sargento mayor": 7,
  "Subteniente": 8,
  "Teniente": 9,
  "Capitán": 10,
  "Teniente coronel": 11,
  "Comandante": 12,
  "General": 13
};

const RANGOS_ACREDITADORES = new Set([
  "Capitán",
  "Teniente coronel",
  "Comandante",
  "General"
]);

const ESCALA_RANGOS_BASE = [
  {
    nombre: "Recluta",
    nivelMin: 1,
    metaPts: 350,
    nota: "7d prueba · techo 350",
    funcion: "Formación y adaptación",
    responsabilidades: [
      "Conocer y respetar el reglamento interno.",
      "Participar en entrenamientos y cumplir el período de prueba.",
      "Aceptar instrucciones sin emitir órdenes oficiales."
    ],
    autoridad: "Sin autoridad jerárquica (aspirante en evaluación)."
  },
  {
    nombre: "Soldado raso",
    nivelMin: 20,
    metaPts: 900,
    nota: "Nv. 20 · techo 900",
    funcion: "Integración y cumplimiento básico",
    responsabilidades: [
      "Cumplir normas, asistir a actividades y respetar la cadena de mando.",
      "Informar novedades o incidencias a superiores.",
      "Prepararse para ascensos sin administrar ni sancionar personal."
    ],
    autoridad: "Miembro oficial sin autoridad de mando."
  },
  {
    nombre: "Cabo segundo",
    nivelMin: 25,
    metaPts: 1600,
    nota: "Nv. 25 · techo 1600 · Pupilo",
    funcion: "Apoyo al reclutamiento y formación inicial",
    responsabilidades: [
      "Recibir, orientar y explicar normas básicas a reclutas.",
      "Reportar conducta y apoyar en la organización inicial.",
      "Dar ejemplo de disciplina y compromiso."
    ],
    autoridad: "Orienta y supervisa reclutas; no aprueba ascensos ni sanciones mayores."
  },
  {
    nombre: "Cabo primero",
    nivelMin: 30,
    metaPts: 2600,
    nota: "Nv. 30 · techo 2600",
    funcion: "Supervisión de integrantes",
    responsabilidades: [
      "Controlar asistencia, participación y orden en pequeños grupos.",
      "Comunicar novedades a mandos superiores.",
      "Recomendar integrantes destacados y apoyar tareas administrativas."
    ],
    autoridad: "Instrucciones en su grupo y reporte de incumplimientos."
  },
  {
    nombre: "Sargento segundo",
    nivelMin: 40,
    metaPts: 4000,
    nota: "Nv. 40 · techo 4000 · FE",
    funcion: "Instrucción y formación básica",
    responsabilidades: [
      "Impartir entrenamientos básicos e instruir a tropa.",
      "Evaluar desempeño, corregir errores y reportar progreso.",
      "Cumplir requisito base de rango para Fuerzas Especiales."
    ],
    autoridad: "Dirige instrucción básica y supervisa rangos inferiores."
  },
  {
    nombre: "Sargento primero",
    nivelMin: 45,
    metaPts: 5600,
    nota: "Nv. 45 · techo 5600",
    funcion: "Coordinación y supervisión operativa",
    responsabilidades: [
      "Coordinar entrenamientos y dirigir escuadras o grupos.",
      "Supervisar cabos y sargentos segundos.",
      "Elevar informes y recomendaciones de ascenso."
    ],
    autoridad: "Organiza y dirige tropa en su ámbito operativo."
  },
  {
    nombre: "Sargento mayor",
    nivelMin: 50,
    metaPts: 7500,
    nota: "Nv. 50 · techo 7500",
    funcion: "Supervisión general del personal e instrucción",
    responsabilidades: [
      "Supervisar sargentos y verificar cumplimiento de procedimientos.",
      "Coordinar programas de instrucción y revisar informes de tropa.",
      "Recomendar ascensos y medidas disciplinarias a oficiales."
    ],
    autoridad: "Supervisión general sobre tropa y coordinación instructiva."
  },
  {
    nombre: "Subteniente",
    nivelMin: 55,
    metaPts: 9800,
    nota: "Nv. 55 · techo 9800",
    funcion: "Dirección de unidades y administración",
    responsabilidades: [
      "Dirigir sección, escuadra o unidad y administrar su personal.",
      "Controlar disciplina, rendimiento y resolver incidencias internas.",
      "Elaborar informes y reportar novedades al teniente."
    ],
    autoridad: "Primer rango de oficiales; mando sobre su unidad."
  },
  {
    nombre: "Teniente",
    nivelMin: 60,
    metaPts: 12500,
    nota: "Nv. 60 · techo 12500 · Edita nv.",
    funcion: "Supervisar subtenientes y coordinar unidades o división menor",
    responsabilidades: [
      "Supervisar subtenientes y coordinar unidades o división menor.",
      "Revisar informes administrativos y resolver conflictos internos.",
      "Proponer ascensos y cambios administrativos al capitán."
    ],
    autoridad: "Administración y supervisión sobre unidades asignadas."
  },
  {
    nombre: "Capitán",
    nivelMin: 68,
    metaPts: 15800,
    nota: "Nv. 68 · techo 15800",
    funcion: "Dirección y administración de divisiones",
    responsabilidades: [
      "Administrar una división completa y distribuir responsabilidades.",
      "Supervisar tenientes y subtenientes, y organizar reuniones.",
      "Presentar informes periódicos y propuestas de mejora."
    ],
    autoridad: "Dirección divisional sujeta a políticas del clan."
  },
  {
    nombre: "Teniente coronel",
    nivelMin: 75,
    metaPts: 20000,
    nota: "Nv. 75 · techo 20000 · Revisa doc.",
    funcion: "Supervisión general sobre mandos y revisión de docencia",
    responsabilidades: [
      "Supervisar capitanes, cumplimiento reglamentario y gestión de mandos.",
      "Coordinar soluciones entre divisiones y revisar informes generales.",
      "Elevar propuestas a la Plana Mayor y reportar al comandante."
    ],
    autoridad: "Supervisión general sobre mandos y revisión de docencia."
  },
  {
    nombre: "Comandante",
    nivelMin: null,
    metaPts: 25000,
    nota: "Techo 25000 · Bajas",
    funcion: "Dirección ejecutiva y administración general",
    responsabilidades: [
      "Coordinar la operación diaria, tenientes coroneles y Plana Mayor.",
      "Resolver conflictos entre altos mandos y ejecutar decisiones.",
      "Asumir la dirección en ausencia del General según facultades delegadas."
    ],
    autoridad: "Autoridad ejecutiva y administrativa general (bajo el General)."
  },
  {
    nombre: "General",
    nivelMin: null,
    metaPts: null,
    nota: "Mando General",
    funcion: "Máxima dirección y estabilidad institucional",
    responsabilidades: [
      "Representar al clan y fijar políticas, objetivos y reformas.",
      "Nombrar/remover altos mandos, aprobar ascensos superiores y bajas.",
      "Resolver conflictos extraordinarios con última palabra estratégica."
    ],
    autoridad: "Máxima autoridad institucional de Legión Sombra."
  }
];

const SECCIONES_MENU = [
  { id: "inicio", label: "Inicio", grupo: "General", minRango: "Recluta" },
  { id: "personal", label: "Personal", grupo: "General", minRango: "Recluta" },
  { id: "academia", label: "Academia", grupo: "General", minRango: "Recluta" },
  { id: "legajo", label: "Legajo y Bandeja", grupo: "General", minRango: "Recluta" },
  { id: "licencias", label: "Licencias", grupo: "Operaciones", minRango: "Recluta" },
  { id: "progresion", label: "Progresión (Alumnos)", grupo: "Operaciones", minRango: "Subteniente" },
  { id: "instructores", label: "Instructores (Docencia)", grupo: "Operaciones", minRango: "Subteniente" },
  { id: "administracion", label: "Administración y Auditoría", grupo: "Mando", minRango: "Teniente coronel" },
  { id: "ayuda", label: "Reglamento y Ayuda", grupo: "General", minRango: "Recluta" }
];

const RANGOS_FE_MIN = new Set([
  "Sargento segundo",
  "Sargento primero",
  "Sargento mayor",
  "Subteniente",
  "Teniente",
  "Capitán",
  "Teniente coronel",
  "Comandante",
  "General"
]);

const RANGOS_MANDO_ADMIN = new Set([
  "Teniente",
  "Capitán",
  "Teniente coronel",
  "Comandante",
  "General"
]);

const RANGOS_REVISA_DOCENCIA = new Set([
  "Teniente coronel",
  "Comandante",
  "General"
]);

const RANGOS_BAJA_PERMITIDOS = new Set([
  "Comandante",
  "General"
]);

const MAPA_ROLES_DISCORD = {
  "general": "General",
  "comandante": "Comandante",
  "teniente coronel": "Teniente coronel",
  "teniente coronel. div. aerea": "Teniente coronel",
  "teniente coronel. div. blindada": "Teniente coronel",
  "teniente coronel. div. infanteria": "Teniente coronel",
  "teniente coronel. div. infanter...": "Teniente coronel",
  "capitan": "Capitán",
  "teniente": "Teniente",
  "subteniente": "Subteniente",
  "sub. teniente": "Subteniente",
  "sargento mayor": "Sargento mayor",
  "srt. mayor": "Sargento mayor",
  "sargento primero": "Sargento primero",
  "sargentos primero": "Sargento primero",
  "sargento segundo": "Sargento segundo",
  "cabo primero": "Cabo primero",
  "cabo segundo": "Cabo segundo",
  "soldado raso": "Soldado raso",
  "recluta": "Recluta"
};

const ROLES_NO_RANGO = new Set([
  "server booster",
  "div. infanteria",
  "div. blindada",
  "div. aerea"
]);

function normalizarClave(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/#\d+$/, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function escaparHtml(texto) {
  return String(texto ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolverApodoPrincipal(vinculo) {
  if (!vinculo) return "Operador";
  const apodo = String(
    vinculo.discordTag ||
      vinculo.apodo ||
      vinculo.username ||
      "Operador"
  ).trim();
  return apodo || "Operador";
}

function derivarCargoPorRango(rango) {
  if (rango === "General" || rango === "Comandante") return "Mando";
  const idx = ESCALA_RANGOS_BASE.findIndex((r) => r.nombre === rango);
  const idxSargento2 = ESCALA_RANGOS_BASE.findIndex((r) => r.nombre === "Sargento segundo");
  const idxTteCnl = ESCALA_RANGOS_BASE.findIndex((r) => r.nombre === "Teniente coronel");
  if (idx >= idxSargento2 && idx <= idxTteCnl) return "Instructor";
  return "Operador";
}

function resolverRangoDesdeRolesDiscord(rolesDiscord = []) {
  let mejorIdx = 0;
  for (const rol of rolesDiscord) {
    const raw = typeof rol === "string" ? rol : rol?.name || rol?.role_name || rol?.id || "";
    const clave = normalizarClave(raw);
    if (!clave || ROLES_NO_RANGO.has(clave)) continue;

    let rangoMap = MAPA_ROLES_DISCORD[clave];

    if (!rangoMap) {
      if (clave.includes("general")) rangoMap = "General";
      else if (clave.includes("comandante")) rangoMap = "Comandante";
      else if (clave.includes("teniente coronel")) rangoMap = "Teniente coronel";
      else if (clave.includes("capitan")) rangoMap = "Capitán";
      else if (clave.includes("sub. teniente") || clave.includes("subteniente")) rangoMap = "Subteniente";
      else if (clave.includes("teniente")) rangoMap = "Teniente";
      else if (clave.includes("srt. mayor") || clave.includes("sargento mayor")) rangoMap = "Sargento mayor";
      else if (clave.includes("sargento primero") || clave.includes("sargentos primero")) rangoMap = "Sargento primero";
      else if (clave.includes("sargento segundo")) rangoMap = "Sargento segundo";
      else if (clave.includes("cabo primero")) rangoMap = "Cabo primero";
      else if (clave.includes("cabo segundo")) rangoMap = "Cabo segundo";
      else if (clave.includes("soldado raso")) rangoMap = "Soldado raso";
      else if (clave.includes("recluta")) rangoMap = "Recluta";
    }

    if (!rangoMap) continue;
    const idx = ESCALA_RANGOS_BASE.findIndex((r) => r.nombre === rangoMap);
    if (idx > mejorIdx) mejorIdx = idx;
  }
  return ESCALA_RANGOS_BASE[mejorIdx].nombre;
}

function claveHoy() {
  return new Date().toISOString().slice(0, 10);
}

function formatearRestante(ms) {
  if (ms <= 0) return "Vencido";
  const totalHoras = Math.floor(ms / (1000 * 60 * 60));
  const dias = Math.floor(totalHoras / 24);
  const horas = totalHoras % 24;
  if (dias > 0) return `${dias}d ${horas}h restantes`;
  const minutos = Math.max(1, Math.floor((ms / (1000 * 60)) % 60));
  return `${horas}h ${minutos}m restantes`;
}

const estadoInicial = {
  version: 0,
  resetEpoch: 0,
  cursos: [
    { titulo: "CQB (Combate en espacios cerrados)", nivel: "Base · G.T.I.", categoria: "General", bono: 35 },
    { titulo: "Asalto urbano", nivel: "Intermedio · G.T.I.", categoria: "General", bono: 40 },
    { titulo: "Paracaidismo", nivel: "Especialidad · Aérea", categoria: "General", bono: 45 },
    { titulo: "Formaciones de convoy", nivel: "Operativo · Clan", categoria: "General", bono: 35 },
    { titulo: "Operador titular PvP", nivel: "Destacamento FE", categoria: "Fuerzas Especiales", bono: 50 }
  ],
  personal: [],
  escalaRangos: ESCALA_RANGOS_BASE,
  docencia: [],
  auditoria: [],
  vistaLegajo: "publico"
};

let vinculoDiscord = {
  vinculado: false,
  discordId: "",
  discordTag: "",
  username: "",
  roles: [],
  rangoVerificado: "Recluta",
  cargoVerificado: "Operador",
  verificadoEnServidor: false,
  metodoVinculo: ""
};

let providerTokenActual = "";
let estadoValidacionCodigo = { tipo: "", mensaje: "" };
let validandoCodigo = false;
let reverificandoRoles = false;
let ultimoErrorSQL = "";

// Doble confirmación para bajas y cambios de título FE
let accionArmada = null;
let timerAccionArmada = null;

let seccionActual = "inicio";
let filasDocencia = [
  { filtro: "", efectivoId: "", asis: true, cond: true, ejec: true, fe: false }
];
let guardandoSupabase = false;
let pendienteGuardarSupabase = false;
let pendienteForzarRemoto = false;
let pendienteMiembrosAfectados = [];
let timerRender = null;
let ultimoAuditoriaOAuthId = "";
let canalRealtimeEstado = null;
let canalRealtimeMiembros = null;

// Mapa en memoria indexado por discord_id para acceso rápido y sincronización por fila
const mapaMiembrosPorDiscordId = new Map();

function obtenerClaveDiscordMiembro(ef) {
  if (ef?.discordId) return String(ef.discordId).trim();
  const base = normalizarClave(ef?.discordTag) || normalizarClave(ef?.nombre) || ef?.id || `local-${Date.now()}`;
  return `sin-id:${base}`;
}

function filaSQLAMiembro(row) {
  const extra = row?.datos_extra && typeof row.datos_extra === "object" ? row.datos_extra : {};
  const discordId = String(row?.discord_id || extra.discordId || "").trim();
  return {
    id: extra.id || (discordId ? `p-${discordId}` : `p-${Math.random().toString(36).slice(2, 8)}`),
    nombre: row?.nombre ?? extra.nombre ?? "Operador",
    nickJuego: row?.nick_juego ?? extra.nickJuego ?? "",
    discordTag: row?.discord_tag ?? extra.discordTag ?? row?.nombre ?? "",
    usernameDiscord: row?.username_discord ?? extra.usernameDiscord ?? "",
    discordId,
    nivelJuego: Number(row?.nivel_juego ?? extra.nivelJuego ?? 1),
    cargo: row?.cargo ?? extra.cargo ?? derivarCargoPorRango(row?.rango || "Recluta"),
    rango: row?.rango ?? extra.rango ?? "Recluta",
    division: row?.division ?? extra.division ?? "General",
    estado: row?.estado_operativo ?? extra.estado ?? "Activo",
    esFE: Boolean(row?.es_fe ?? extra.esFE ?? false),
    excepcionFE: Boolean(extra.excepcionFE ?? false),
    merito: Number(row?.merito ?? extra.merito ?? 0),
    entrenamientosRealizados: Number(row?.entrenamientos_realizados ?? extra.entrenamientosRealizados ?? 0),
    altaEn: typeof extra.altaEn === "number" ? extra.altaEn : Date.now(),
    claveDiaEntreno: extra.claveDiaEntreno || claveHoy(),
    entrenosHoy: Number(extra.entrenosHoy ?? 0),
    claveDiaCurso: extra.claveDiaCurso || claveHoy(),
    cursosHoy: Number(extra.cursosHoy ?? 0),
    pupiloId: extra.pupiloId || "",
    recomendacion: extra.recomendacion || "Sin recomendar",
    instructorRec: extra.instructorRec || "",
    cursosAprobados: Array.isArray(extra.cursosAprobados) ? extra.cursosAprobados : [],
    historial: Array.isArray(extra.historial) ? extra.historial : [],
    sanciones: Array.isArray(extra.sanciones) ? extra.sanciones : [],
    licencias: Array.isArray(extra.licencias) ? extra.licencias : [],
    notificaciones: Array.isArray(extra.notificaciones) ? extra.notificaciones : []
  };
}

function miembroAFilaSQL(ef) {
  const discordId = obtenerClaveDiscordMiembro(ef);
  return {
    discord_id: discordId,
    nombre: String(ef.nombre || "Operador"),
    discord_tag: String(ef.discordTag || ef.nombre || ""),
    username_discord: String(ef.usernameDiscord || ""),
    nick_juego: String(ef.nickJuego || ""),
    nivel_juego: Math.max(1, Math.min(100, Number(ef.nivelJuego) || 1)),
    rango: String(ef.rango || "Recluta"),
    cargo: String(ef.cargo || derivarCargoPorRango(ef.rango || "Recluta")),
    division: String(ef.division || "General"),
    estado_operativo: String(ef.estado || "Activo"),
    es_fe: Boolean(ef.esFE),
    merito: Math.max(0, Math.round(Number(ef.merito) || 0)),
    entrenamientos_realizados: Math.max(0, Math.round(Number(ef.entrenamientosRealizados) || 0)),
    datos_extra: {
      id: ef.id,
      discordId: ef.discordId || "",
      excepcionFE: Boolean(ef.excepcionFE),
      altaEn: ef.altaEn,
      claveDiaEntreno: ef.claveDiaEntreno,
      entrenosHoy: ef.entrenosHoy,
      claveDiaCurso: ef.claveDiaCurso,
      cursosHoy: ef.cursosHoy,
      pupiloId: ef.pupiloId || "",
      recomendacion: ef.recomendacion || "Sin recomendar",
      instructorRec: ef.instructorRec || "",
      cursosAprobados: ef.cursosAprobados || [],
      historial: ef.historial || [],
      sanciones: ef.sanciones || [],
      licencias: ef.licencias || [],
      notificaciones: ef.notificaciones || []
    },
    actualizado_en: new Date().toISOString()
  };
}

function reconstruirMapaDesdePersonal() {
  mapaMiembrosPorDiscordId.clear();
  for (const ef of estado.personal || []) {
    mapaMiembrosPorDiscordId.set(obtenerClaveDiscordMiembro(ef), ef);
  }
}

async function upsertMiembroEnSQL(ef) {
  if (!ef) return { ok: false, error: "Ficha vacía" };
  const fila = miembroAFilaSQL(ef);
  mapaMiembrosPorDiscordId.set(fila.discord_id, ef);
  try {
    const { error } = await supabase
      .from(TABLA_MIEMBROS)
      .upsert(fila, { onConflict: "discord_id" });
    if (error) {
      ultimoErrorSQL = `miembros_clan upsert: ${error.message}`;
      console.warn("Supabase miembros_clan upsert:", error);
      return { ok: false, error: error.message };
    }
    ultimoErrorSQL = "";
    return { ok: true };
  } catch (err) {
    ultimoErrorSQL = `miembros_clan red: ${err?.message || err}`;
    console.warn("Supabase miembros_clan upsert (red):", err);
    return { ok: false, error: err?.message || "Error de red" };
  }
}

async function eliminarMiembroEnSQL(ef) {
  if (!ef) return { ok: false, error: "Ficha vacía" };
  const clave = obtenerClaveDiscordMiembro(ef);
  mapaMiembrosPorDiscordId.delete(clave);
  try {
    const { error } = await supabase
      .from(TABLA_MIEMBROS)
      .delete()
      .eq("discord_id", clave);
    if (error) {
      ultimoErrorSQL = `miembros_clan delete: ${error.message}`;
      console.warn("Supabase miembros_clan delete:", error);
      return { ok: false, error: error.message };
    }
    ultimoErrorSQL = "";
    return { ok: true };
  } catch (err) {
    ultimoErrorSQL = `miembros_clan delete red: ${err?.message || err}`;
    console.warn("Supabase miembros_clan delete (red):", err);
    return { ok: false, error: err?.message || "Error de red" };
  }
}

async function sincronizarTodosLosMiembrosEnSQL(lista = estado.personal) {
  if (!Array.isArray(lista) || !lista.length) return { ok: true };
  const filas = lista.map(miembroAFilaSQL);
  for (const ef of lista) {
    mapaMiembrosPorDiscordId.set(obtenerClaveDiscordMiembro(ef), ef);
  }
  try {
    const { error } = await supabase
      .from(TABLA_MIEMBROS)
      .upsert(filas, { onConflict: "discord_id" });
    if (error) {
      ultimoErrorSQL = `miembros_clan batch: ${error.message}`;
      console.warn("Supabase miembros_clan batch upsert:", error);
      return { ok: false, error: error.message };
    }
    ultimoErrorSQL = "";
    return { ok: true };
  } catch (err) {
    ultimoErrorSQL = `miembros_clan batch red: ${err?.message || err}`;
    console.warn("Supabase miembros_clan batch upsert (red):", err);
    return { ok: false, error: err?.message || "Error de red" };
  }
}

async function cargarMiembrosDesdeSQL() {
  try {
    const { data, error } = await supabase
      .from(TABLA_MIEMBROS)
      .select("*")
      .order("nombre", { ascending: true });
    if (error) {
      ultimoErrorSQL = `miembros_clan leer: ${error.message}`;
      console.warn("Supabase miembros_clan leer:", error);
      return false;
    }
    ultimoErrorSQL = "";
    if (!Array.isArray(data) || !data.length) return false;

    const filasConvertidas = data.map(filaSQLAMiembro);
    estado.personal = fusionarPersonal(filasConvertidas, estado.personal);
    deduplicarPersonal();
    reconstruirMapaDesdePersonal();
    try {
      localStorage.setItem(CLAVE_ESTADO, JSON.stringify(estado));
    } catch {}
    return true;
  } catch (err) {
    ultimoErrorSQL = `miembros_clan leer red: ${err?.message || err}`;
    console.warn("Supabase miembros_clan leer (red):", err);
    return false;
  }
}

function tieneFocoEnFormulario() {
  const active = document.activeElement;
  if (!active) return false;
  return Boolean(
    active.closest("form") ||
      active.tagName === "INPUT" ||
      active.tagName === "TEXTAREA" ||
      active.tagName === "SELECT"
  );
}

function programarRender(delay = 20) {
  if (timerRender) clearTimeout(timerRender);
  timerRender = setTimeout(() => {
    timerRender = null;
    if (tieneFocoEnFormulario()) return;
    renderizarTodo();
  }, delay);
}

function obtenerUsuarioActual() {
  if (!vinculoDiscord.vinculado) return null;
  const apodo = resolverApodoPrincipal(vinculoDiscord);
  const usuario = String(vinculoDiscord.username || apodo).trim();
  return {
    id: vinculoDiscord.discordId || normalizarClave(usuario) || "discord-user",
    nombre: apodo,
    apodo,
    username: usuario,
    rango: vinculoDiscord.rangoVerificado || "Recluta",
    fuente: "discord"
  };
}

function tieneSesionActiva() {
  return Boolean(vinculoDiscord.vinculado);
}

function puedeAcreditarCursos(usuario, alumno = null) {
  if (!usuario || !usuario.id || !usuario.rango || !vinculoDiscord.vinculado) {
    return { ok: false, motivo: "Requiere vinculación activa con Discord." };
  }
  const nivelUsuario = NIVEL_RANGO[usuario.rango] || 0;
  const nivelTeniente = NIVEL_RANGO["Teniente"] || 9;
  if (nivelUsuario <= nivelTeniente || !RANGOS_ACREDITADORES.has(usuario.rango)) {
    return { ok: false, motivo: "Solo rangos mayores a Teniente pueden acreditar cursos." };
  }
  if (alumno) {
    const mismoId =
      vinculoDiscord.discordId &&
      alumno.discordId &&
      String(alumno.discordId) === String(vinculoDiscord.discordId);
    const mismoNombre =
      !vinculoDiscord.discordId &&
      !alumno.discordId &&
      normalizarClave(alumno.nombre) &&
      (normalizarClave(alumno.nombre) === normalizarClave(usuario.nombre) ||
        normalizarClave(alumno.nombre) === normalizarClave(usuario.username));
    if (mismoId || mismoNombre) {
      return { ok: false, motivo: "No podés auto-acreditarte un curso." };
    }
  }
  return { ok: true, motivo: "Autorizado" };
}

function puedeVerPanelPrivado(usuario, perfilObjetivo) {
  if (!usuario || !usuario.id || !perfilObjetivo || !vinculoDiscord.vinculado) return false;
  const nivelUsuario = NIVEL_RANGO[usuario.rango] || 0;
  const esMandoSuperior = nivelUsuario >= (NIVEL_RANGO["Comandante"] || 12);
  if (esMandoSuperior) return true;

  if (vinculoDiscord.discordId && perfilObjetivo.discordId) {
    return String(perfilObjetivo.discordId) === String(vinculoDiscord.discordId);
  }
  return (
    (normalizarClave(perfilObjetivo.nombre) &&
      (normalizarClave(perfilObjetivo.nombre) === normalizarClave(usuario.nombre) ||
        normalizarClave(perfilObjetivo.nombre) === normalizarClave(usuario.username))) ||
    (normalizarClave(perfilObjetivo.discordTag) &&
      normalizarClave(perfilObjetivo.discordTag) === normalizarClave(vinculoDiscord.discordTag))
  );
}

function cargarVinculoLocal() {
  try {
    const raw = localStorage.getItem(CLAVE_VINCULO_DISCORD);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      vinculoDiscord = { ...vinculoDiscord, ...parsed };
    }
  } catch {
    // ignorar
  }
}

function guardarVinculoLocal() {
  try {
    const copiaSegura = {
      vinculado: vinculoDiscord.vinculado,
      discordId: vinculoDiscord.discordId,
      discordTag: vinculoDiscord.discordTag,
      username: vinculoDiscord.username,
      roles: vinculoDiscord.roles,
      rangoVerificado: vinculoDiscord.rangoVerificado,
      cargoVerificado: vinculoDiscord.cargoVerificado,
      verificadoEnServidor: vinculoDiscord.verificadoEnServidor,
      metodoVinculo: vinculoDiscord.metodoVinculo
    };
    localStorage.setItem(CLAVE_VINCULO_DISCORD, JSON.stringify(copiaSegura));
  } catch {
    // ignorar
  }
}

window.lsLimpiarTodoLocal = function () {
  localStorage.removeItem(CLAVE_ESTADO);
  localStorage.removeItem(CLAVE_VINCULO_DISCORD);
  supabase.auth.signOut().catch(() => {});
  window.location.reload();
};

function obtenerRangoEfectivo() {
  return vinculoDiscord.vinculado ? (vinculoDiscord.rangoVerificado || "Recluta") : "Recluta";
}

function obtenerCargoEfectivo() {
  if (vinculoDiscord.vinculado) {
    return vinculoDiscord.cargoVerificado || derivarCargoPorRango(obtenerRangoEfectivo());
  }
  return "Operador";
}

function buscarEfectivoPorIdentidad({ discordId = "", discordTag = "", username = "" } = {}) {
  if (discordId && mapaMiembrosPorDiscordId.has(String(discordId).trim())) {
    return mapaMiembrosPorDiscordId.get(String(discordId).trim());
  }
  if (discordId) {
    const porId = estado.personal.find((p) => p.discordId && String(p.discordId) === String(discordId));
    if (porId) return porId;
  }
  const tagNorm = normalizarClave(discordTag);
  if (tagNorm) {
    const porTag = estado.personal.find(
      (p) => normalizarClave(p.discordTag) === tagNorm || normalizarClave(p.nombre) === tagNorm
    );
    if (porTag) return porTag;
  }
  const userNorm = normalizarClave(username);
  if (userNorm) {
    const porNombre = estado.personal.find(
      (p) =>
        normalizarClave(p.nombre) === userNorm ||
        normalizarClave(p.discordTag) === userNorm ||
        normalizarClave(p.usernameDiscord) === userNorm
    );
    if (porNombre) return porNombre;
  }
  return null;
}

function obtenerEfectivoVinculado() {
  if (!vinculoDiscord.vinculado) return null;
  return buscarEfectivoPorIdentidad({
    discordId: vinculoDiscord.discordId,
    discordTag: vinculoDiscord.discordTag,
    username: vinculoDiscord.username
  });
}

function deduplicarListaPorClave(lista = [], getClave) {
  if (!Array.isArray(lista) || lista.length < 2) return Array.isArray(lista) ? lista : [];
  const vistas = new Set();
  const out = [];
  for (const item of lista) {
    const clave = getClave(item);
    if (clave && vistas.has(clave)) continue;
    if (clave) vistas.add(clave);
    out.push(item);
  }
  return out;
}

function deduplicarPersonal() {
  if (!Array.isArray(estado.personal) || estado.personal.length < 2) {
    reconstruirMapaDesdePersonal();
    return;
  }
  const mapa = new Map();
  const resultado = [];

  for (const ef of estado.personal) {
    const key = ef.discordId
      ? `id:${String(ef.discordId)}`
      : `name:${normalizarClave(ef.discordTag) || normalizarClave(ef.nombre) || ef.id}`;
    const existente = mapa.get(key);
    if (!existente) {
      mapa.set(key, ef);
      resultado.push(ef);
    } else {
      existente.discordId = existente.discordId || ef.discordId || "";
      existente.discordTag = existente.discordTag || ef.discordTag || "";
      existente.usernameDiscord = existente.usernameDiscord || ef.usernameDiscord || "";
      if (ef.discordTag && normalizarClave(ef.discordTag) !== normalizarClave(existente.usernameDiscord)) {
        existente.nombre = ef.discordTag;
      } else {
        existente.nombre = existente.nombre || ef.nombre;
      }
      existente.nickJuego = existente.nickJuego || ef.nickJuego || "";
      existente.nivelJuego = Math.max(Number(existente.nivelJuego || 1), Number(ef.nivelJuego || 1));
      existente.merito = Math.max(Number(existente.merito || 0), Number(ef.merito || 0));
      existente.entrenamientosRealizados = Math.max(
        Number(existente.entrenamientosRealizados || 0),
        Number(ef.entrenamientosRealizados || 0)
      );
      if (indiceRango(ef.rango) > indiceRango(existente.rango)) {
        existente.rango = ef.rango;
        existente.cargo = ef.cargo || derivarCargoPorRango(ef.rango);
      }
      existente.esFE = Boolean(existente.esFE || ef.esFE);
      existente.cursosAprobados = Array.from(
        new Set([...(existente.cursosAprobados || []), ...(ef.cursosAprobados || [])])
      );
      existente.historial = deduplicarListaPorClave(
        [...(existente.historial || []), ...(ef.historial || [])],
        (h) => h?.id || `${h?.fecha || ""}|${h?.detalle || ""}`
      );
      existente.sanciones = deduplicarListaPorClave(
        [...(existente.sanciones || []), ...(ef.sanciones || [])],
        (s) => s?.id || `${s?.acta || ""}|${s?.fecha || ""}|${s?.motivo || ""}`
      );
      existente.licencias = deduplicarListaPorClave(
        [...(existente.licencias || []), ...(ef.licencias || [])],
        (l) => l?.id || `${l?.acta || ""}|${l?.inicioEn || ""}|${l?.motivo || ""}`
      );
      existente.notificaciones = deduplicarListaPorClave(
        [...(existente.notificaciones || []), ...(ef.notificaciones || [])],
        (n) => n?.id || `${n?.tipo || ""}|${n?.fecha || ""}|${n?.titulo || ""}`
      );
    }
  }
  estado.personal = resultado;
  reconstruirMapaDesdePersonal();
}

function fusionarPersonal(listaA = [], listaB = []) {
  const mapa = new Map();
  const out = [];

  for (const ef of [...listaA, ...listaB]) {
    if (!ef) continue;

    const key = ef.discordId
      ? `id:${String(ef.discordId)}`
      : `name:${normalizarClave(ef.discordTag) || normalizarClave(ef.nombre) || ef.id}`;

    const prev = mapa.get(key);
    if (!prev) {
      const copia = JSON.parse(JSON.stringify(ef));
      mapa.set(key, copia);
      out.push(copia);
    } else {
      prev.discordId = prev.discordId || ef.discordId || "";
      prev.discordTag = prev.discordTag || ef.discordTag || "";
      prev.usernameDiscord = prev.usernameDiscord || ef.usernameDiscord || "";
      prev.nombre = ef.discordTag || prev.nombre || ef.nombre;
      prev.nickJuego = prev.nickJuego || ef.nickJuego || "";
      prev.nivelJuego = Math.max(Number(prev.nivelJuego || 1), Number(ef.nivelJuego || 1));
      prev.merito = Math.max(Number(prev.merito || 0), Number(ef.merito || 0));
      prev.entrenamientosRealizados = Math.max(
        Number(prev.entrenamientosRealizados || 0),
        Number(ef.entrenamientosRealizados || 0)
      );
      if (indiceRango(ef.rango) > indiceRango(prev.rango)) {
        prev.rango = ef.rango;
        prev.cargo = ef.cargo || derivarCargoPorRango(ef.rango);
      }
      prev.esFE = Boolean(prev.esFE || ef.esFE);
      prev.cursosAprobados = Array.from(
        new Set([...(prev.cursosAprobados || []), ...(ef.cursosAprobados || [])])
      );
      prev.historial = deduplicarListaPorClave(
        [...(prev.historial || []), ...(ef.historial || [])],
        (h) => h?.id || `${h?.fecha || ""}|${h?.detalle || ""}`
      );
      prev.sanciones = deduplicarListaPorClave(
        [...(prev.sanciones || []), ...(ef.sanciones || [])],
        (s) => s?.id || `${s?.acta || ""}|${s?.fecha || ""}|${s?.motivo || ""}`
      );
      prev.licencias = deduplicarListaPorClave(
        [...(prev.licencias || []), ...(ef.licencias || [])],
        (l) => l?.id || `${l?.acta || ""}|${l?.inicioEn || ""}|${l?.motivo || ""}`
      );
      prev.notificaciones = deduplicarListaPorClave(
        [...(prev.notificaciones || []), ...(ef.notificaciones || [])],
        (n) => n?.id || `${n?.tipo || ""}|${n?.fecha || ""}|${n?.titulo || ""}`
      );
    }
  }

  return out;
}

function asegurarFichaVinculada(vinculo) {
  if (!vinculo?.vinculado) return null;
  deduplicarPersonal();
  let ef = buscarEfectivoPorIdentidad({
    discordId: vinculo.discordId,
    discordTag: vinculo.discordTag,
    username: vinculo.username
  });

  const apodoPrincipal = resolverApodoPrincipal(vinculo);
  const cumpleFE = validarFuerzasEspeciales(vinculo.rangoVerificado, ef?.nivelJuego || 1, false).ok;

  if (!ef) {
    ef = {
      id: `p-${vinculo.discordId || Date.now()}`,
      nombre: apodoPrincipal,
      nickJuego: "",
      discordTag: vinculo.discordTag || apodoPrincipal,
      usernameDiscord: vinculo.username || "",
      discordId: vinculo.discordId || "",
      nivelJuego: 1,
      cargo: vinculo.cargoVerificado || derivarCargoPorRango(vinculo.rangoVerificado),
      rango: vinculo.rangoVerificado || "Recluta",
      division: "General",
      estado: "Activo",
      esFE: cumpleFE && (vinculo.rangoVerificado === "General" || vinculo.rangoVerificado === "Comandante"),
      excepcionFE: false,
      merito: 0,
      entrenamientosRealizados: 0,
      altaEn: Date.now(),
      claveDiaEntreno: claveHoy(),
      entrenosHoy: 0,
      claveDiaCurso: claveHoy(),
      cursosHoy: 0,
      pupiloId: "",
      recomendacion: "Sin recomendar",
      instructorRec: "",
      cursosAprobados: [],
      historial: [],
      sanciones: [],
      licencias: [],
      notificaciones: []
    };
    estado.personal.unshift(ef);
  } else {
    ef.discordId = vinculo.discordId || ef.discordId;
    if (vinculo.discordTag) ef.discordTag = vinculo.discordTag;
    if (vinculo.username) ef.usernameDiscord = vinculo.username;

    const eraUsernameAnterior =
      ef.usernameDiscord && normalizarClave(ef.nombre) === normalizarClave(ef.usernameDiscord);
    if (
      apodoPrincipal &&
      (!ef.nombre ||
        eraUsernameAnterior ||
        normalizarClave(ef.nombre) === normalizarClave(vinculo.username))
    ) {
      ef.nombre = apodoPrincipal;
    }

    if (vinculo.verificadoEnServidor || vinculo.metodoVinculo === "codigo_bot") {
      ef.rango = vinculo.rangoVerificado;
      ef.cargo = vinculo.cargoVerificado;
    }
  }
  reconstruirMapaDesdePersonal();
  return ef;
}

function obtenerRedirectLimpio() {
  const url = new URL(window.location.href);
  ["code", "state", "error", "error_code", "error_description"].forEach((k) => url.searchParams.delete(k));
  url.hash = "";
  return url.toString();
}

function limpiarParametrosCallbackEnUrl() {
  const url = new URL(window.location.href);
  const paramsCallback = ["code", "state", "error", "error_code", "error_description"];
  const teniaQuery = paramsCallback.some((k) => url.searchParams.has(k));
  const teniaHashAuth =
    url.hash.includes("access_token=") ||
    url.hash.includes("refresh_token=") ||
    url.hash.includes("error_description=");

  if (teniaQuery || teniaHashAuth) {
    paramsCallback.forEach((k) => url.searchParams.delete(k));
    const limpio = `${url.origin}${url.pathname}${url.search}`;
    window.history.replaceState({}, document.title, limpio);
  }
}

function leerErrorCallbackUrl() {
  const url = new URL(window.location.href);
  const qErr = url.searchParams.get("error_description") || url.searchParams.get("error");
  if (qErr) return decodeURIComponent(qErr);
  if (url.hash && url.hash.includes("error_description=")) {
    const hashParams = new URLSearchParams(url.hash.replace(/^#/, ""));
    return hashParams.get("error_description") || hashParams.get("error") || "";
  }
  return "";
}

async function iniciarVinculacionDiscordOAuth() {
  estadoValidacionCodigo = { tipo: "info", mensaje: "Redirigiendo a Discord..." };
  renderizarBannerVinculoDiscord();

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "discord",
    options: {
      scopes: "identify guilds guilds.members.read",
      redirectTo: obtenerRedirectLimpio()
    }
  });
  if (error) {
    estadoValidacionCodigo = {
      tipo: "error",
      mensaje: `No se pudo iniciar vínculo con Discord: ${error.message}`
    };
    renderizarBannerVinculoDiscord();
  }
}

async function aplicarVinculoDesdeRegistro(datos) {
  const roles = Array.isArray(datos.roles) ? datos.roles : [];
  const rangoVerificado =
    datos.rango && ESCALA_RANGOS_BASE.some((r) => r.nombre === datos.rango)
      ? datos.rango
      : resolverRangoDesdeRolesDiscord(roles);
  const cargoVerificado = datos.cargo || derivarCargoPorRango(rangoVerificado);
  const discordId = String(datos.discord_id || datos.discordId || "");
  const username = String(datos.username || datos.discord_tag || "Discord").trim();
  const discordTag = String(
    datos.nick || datos.global_name || datos.discord_tag || datos.discordTag || username
  ).trim();

  vinculoDiscord = {
    vinculado: true,
    discordId,
    discordTag,
    username,
    roles,
    rangoVerificado,
    cargoVerificado,
    verificadoEnServidor: true,
    metodoVinculo: "codigo_bot"
  };

  guardarVinculoLocal();
  const ficha = asegurarFichaVinculada(vinculoDiscord);
  registrarAuditoria(
    "DISCORD_CODIGO_VALIDADO",
    `${discordTag} (@${username}) → ${rangoVerificado} / ${cargoVerificado}`
  );
  await guardarEstado(true, false, ficha ? [ficha] : []);
}

async function validarCodigoVinculacionDiscord(codigoRaw) {
  const codigo = String(codigoRaw || "").trim().toUpperCase();
  if (!codigo) {
    estadoValidacionCodigo = { tipo: "error", mensaje: "Ingresá el código que te dio el bot." };
    renderizarBannerVinculoDiscord();
    return;
  }

  validandoCodigo = true;
  estadoValidacionCodigo = { tipo: "info", mensaje: "Validando código en Supabase..." };
  renderizarBannerVinculoDiscord();

  try {
    const { data, error } = await supabase.rpc("validar_codigo_discord", {
      p_codigo: codigo
    });

    if (error) {
      throw new Error(error.message || "Error al consultar la función de validación.");
    }

    const registro = Array.isArray(data) ? data[0] : data;
    if (!registro || registro.ok === false) {
      throw new Error(registro?.mensaje || "Código inválido, vencido o ya utilizado.");
    }

    await aplicarVinculoDesdeRegistro(registro);
    estadoValidacionCodigo = {
      tipo: ultimoErrorSQL ? "error" : "ok",
      mensaje: ultimoErrorSQL
        ? `Vinculado, pero falló guardar en miembros_clan: ${ultimoErrorSQL}`
        : `Vinculado como ${resolverApodoPrincipal(vinculoDiscord)} (${vinculoDiscord.rangoVerificado}).`
    };
    renderizarTodo();
  } catch (err) {
    estadoValidacionCodigo = {
      tipo: "error",
      mensaje: err?.message || "No se pudo validar el código."
    };
  } finally {
    validandoCodigo = false;
    renderizarBannerVinculoDiscord();
  }
}

async function procesarSesionSupabase(session, { registrarEvento = false } = {}) {
  const user = session?.user;
  if (!user) {
    providerTokenActual = "";
    if (vinculoDiscord.vinculado && vinculoDiscord.metodoVinculo !== "codigo_bot") {
      vinculoDiscord = {
        vinculado: false,
        discordId: "",
        discordTag: "",
        username: "",
        roles: [],
        rangoVerificado: "Recluta",
        cargoVerificado: "Operador",
        verificadoEnServidor: false,
        metodoVinculo: ""
      };
      guardarVinculoLocal();
    }
    return;
  }

  if (session.provider_token) {
    providerTokenActual = session.provider_token;
  }

  const meta = user.user_metadata || {};
  const discordId = String(meta.provider_id || meta.sub || vinculoDiscord.discordId || "");
  const username = String(
    meta.user_name || meta.preferred_username || vinculoDiscord.username || meta.name || user.email || "Discord"
  ).trim();
  const discordTag = String(
    meta.nick ||
      meta.custom_claims?.global_name ||
      meta.full_name ||
      meta.name ||
      vinculoDiscord.discordTag ||
      username
  ).trim();

  let roles = Array.isArray(meta.roles) ? meta.roles : [];
  let verificadoEnServidor = false;
  let rangoDesdeBackend = "";
  let cargoDesdeBackend = "";
  let apodoDesdeBackend = "";

  if (DISCORD_VERIFY_ENDPOINT && session.access_token) {
    try {
      const res = await fetch(DISCORD_VERIFY_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
          apikey: SUPABASE_KEY
        },
        body: JSON.stringify({
          provider_token: providerTokenActual || session.provider_token || null,
          discord_id: discordId,
          discord_user_id: discordId
        })
      });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.roles)) roles = json.roles;
        if (typeof json.rango === "string" && json.rango.trim()) rangoDesdeBackend = json.rango.trim();
        if (typeof json.cargo === "string" && json.cargo.trim()) cargoDesdeBackend = json.cargo.trim();
        if (typeof (json.nick || json.display_name || json.global_name) === "string") {
          apodoDesdeBackend = String(json.nick || json.display_name || json.global_name).trim();
        }
        verificadoEnServidor = Boolean(json.verified ?? (roles.length > 0 || rangoDesdeBackend));
      } else {
        console.warn("Verificación roles servidor HTTP:", res.status);
      }
    } catch (err) {
      console.warn("Verificación roles servidor:", err);
    }
  }

  const apodoFinal = apodoDesdeBackend || discordTag || username;

  let rangoVerificado =
    rangoDesdeBackend && ESCALA_RANGOS_BASE.some((r) => r.nombre === rangoDesdeBackend)
      ? rangoDesdeBackend
      : resolverRangoDesdeRolesDiscord(roles);

  const coincide = buscarEfectivoPorIdentidad({ discordId, discordTag: apodoFinal, username });

  if (!verificadoEnServidor && roles.length === 0 && !rangoDesdeBackend) {
    const idxCoincide = coincide?.rango ? indiceRango(coincide.rango) : -1;
    const mismaIdentidadLocal =
      vinculoDiscord.vinculado &&
      ((discordId && vinculoDiscord.discordId === discordId) ||
        normalizarClave(vinculoDiscord.username) === normalizarClave(username));
    const idxVinculo = mismaIdentidadLocal ? indiceRango(vinculoDiscord.rangoVerificado) : -1;
    const idxActual = indiceRango(rangoVerificado);
    const idxRespaldo = Math.max(idxCoincide, idxVinculo);
    if (idxRespaldo > idxActual) {
      rangoVerificado = ESCALA_RANGOS_BASE[idxRespaldo].nombre;
    }
  } else if (
    rangoVerificado === "Recluta" &&
    coincide?.rango &&
    coincide.rango !== "Recluta" &&
    !verificadoEnServidor
  ) {
    rangoVerificado = coincide.rango;
  }

  const cargoVerificado = cargoDesdeBackend || coincide?.cargo || derivarCargoPorRango(rangoVerificado);

  vinculoDiscord = {
    vinculado: true,
    discordId: discordId || coincide?.discordId || "",
    discordTag: apodoFinal,
    username,
    roles,
    rangoVerificado,
    cargoVerificado,
    verificadoEnServidor,
    metodoVinculo: "oauth"
  };

  guardarVinculoLocal();
  const ficha = asegurarFichaVinculada(vinculoDiscord);

  const firmaAuditoria = `${user.id}:${apodoFinal}:${rangoVerificado}:${cargoVerificado}`;
  if (registrarEvento && ultimoAuditoriaOAuthId !== firmaAuditoria) {
    ultimoAuditoriaOAuthId = firmaAuditoria;
    registrarAuditoria(
      "DISCORD_VINCULADO",
      `${apodoFinal} (@${username}) → ${rangoVerificado} / ${cargoVerificado}`
    );
    await guardarEstado(true, false, ficha ? [ficha] : []);
  }
}

async function verificarSesionSupabaseDiscord() {
  try {
    const errorCallback = leerErrorCallbackUrl();
    if (errorCallback) {
      estadoValidacionCodigo = {
        tipo: "error",
        mensaje: `Error de Discord OAuth: ${errorCallback}`
      };
    }
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      estadoValidacionCodigo = { tipo: "error", mensaje: `Sesión Supabase: ${error.message}` };
      return;
    }
    await procesarSesionSupabase(data?.session, { registrarEvento: Boolean(data?.session?.user) });
    limpiarParametrosCallbackEnUrl();
  } catch (err) {
    console.warn("Verificación Discord:", err);
  }
}

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
    const meta = session?.user?.user_metadata || {};
    const apodo = meta.nick || meta.custom_claims?.global_name || meta.full_name || meta.user_name || "Operador";
    estadoValidacionCodigo = {
      tipo: "ok",
      mensaje: session?.user ? `Sesión activa con Discord (${apodo}).` : ""
    };
    procesarSesionSupabase(session, { registrarEvento: event === "SIGNED_IN" }).then(() => {
      limpiarParametrosCallbackEnUrl();
      programarRender(10);
    });
  } else if (event === "SIGNED_OUT") {
    providerTokenActual = "";
    if (vinculoDiscord.metodoVinculo !== "codigo_bot") {
      vinculoDiscord = {
        vinculado: false,
        discordId: "",
        discordTag: "",
        username: "",
        roles: [],
        rangoVerificado: "Recluta",
        cargoVerificado: "Operador",
        verificadoEnServidor: false,
        metodoVinculo: ""
      };
      guardarVinculoLocal();
      programarRender(10);
    }
  }
});

function desvincularDiscord() {
  providerTokenActual = "";
  vinculoDiscord = {
    vinculado: false,
    discordId: "",
    discordTag: "",
    username: "",
    roles: [],
    rangoVerificado: "Recluta",
    cargoVerificado: "Operador",
    verificadoEnServidor: false,
    metodoVinculo: ""
  };
  ultimoAuditoriaOAuthId = "";
  estadoValidacionCodigo = { tipo: "", mensaje: "" };
  guardarVinculoLocal();
  supabase.auth.signOut().catch(() => {});
  activarSeccion("inicio");
  renderizarTodo();
}

function desarmarAcciones() {
  accionArmada = null;
  if (timerAccionArmada) {
    clearTimeout(timerAccionArmada);
    timerAccionArmada = null;
  }
}

function armarAccion(tipo, idx) {
  if (timerAccionArmada) {
    clearTimeout(timerAccionArmada);
    timerAccionArmada = null;
  }
  if (
    accionArmada &&
    accionArmada.tipo === tipo &&
    accionArmada.idx === idx &&
    accionArmada.paso === 1
  ) {
    accionArmada = { tipo, idx, paso: 2 };
  } else {
    accionArmada = { tipo, idx, paso: 1 };
  }
  timerAccionArmada = setTimeout(() => {
    desarmarAcciones();
    renderizarPersonal();
  }, 7000);
  renderizarPersonal();
}

function clonarEstadoInicial() {
  return JSON.parse(JSON.stringify(estadoInicial));
}

function normalizarEstadoObjeto(parsed) {
  const base = clonarEstadoInicial();
  if (!parsed || typeof parsed !== "object") return base;
  return {
    version: Number(parsed.version) || 0,
    resetEpoch: Number(parsed.resetEpoch) || 0,
    cursos: Array.isArray(parsed.cursos) ? parsed.cursos : base.cursos,
    personal: Array.isArray(parsed.personal) ? parsed.personal : base.personal,
    escalaRangos: Array.isArray(parsed.escalaRangos) ? parsed.escalaRangos : base.escalaRangos,
    docencia: Array.isArray(parsed.docencia) ? parsed.docencia : [],
    auditoria: Array.isArray(parsed.auditoria) ? parsed.auditoria : [],
    vistaLegajo: ["publico", "privado", "sanciones", "bandeja"].includes(parsed.vistaLegajo)
      ? parsed.vistaLegajo
      : "publico"
  };
}

function cargarEstado() {
  try {
    const raw = localStorage.getItem(CLAVE_ESTADO);
    if (!raw) return clonarEstadoInicial();
    return normalizarEstadoObjeto(JSON.parse(raw));
  } catch {
    return clonarEstadoInicial();
  }
}

const estado = cargarEstado();
reconstruirMapaDesdePersonal();
cargarVinculoLocal();

async function obtenerVersionRemotaActual() {
  try {
    const { data, error } = await supabase
      .from(TABLA_ESTADO)
      .select("datos")
      .eq("id", ID_REGISTRO)
      .maybeSingle();
    if (error || !data?.datos) return { version: 0, resetEpoch: 0 };
    return {
      version: Number(data.datos.version) || 0,
      resetEpoch: Number(data.datos.resetEpoch) || 0
    };
  } catch {
    return { version: 0, resetEpoch: 0 };
  }
}

async function sincronizarSupabaseGuardar(forzarRemoto = false, miembrosAfectados = []) {
  if (guardandoSupabase) {
    pendienteGuardarSupabase = true;
    pendienteForzarRemoto = pendienteForzarRemoto || forzarRemoto;
    if (Array.isArray(miembrosAfectados) && miembrosAfectados.length) {
      pendienteMiembrosAfectados = [...pendienteMiembrosAfectados, ...miembrosAfectados];
    }
    return;
  }
  guardandoSupabase = true;
  try {
    if (Array.isArray(miembrosAfectados) && miembrosAfectados.length) {
      const resSQL = await sincronizarTodosLosMiembrosEnSQL(miembrosAfectados);
      if (!resSQL.ok) {
        estadoValidacionCodigo = {
          tipo: "error",
          mensaje: `No se pudo guardar en miembros_clan: ${resSQL.error}`
        };
        renderizarBannerVinculoDiscord();
      }
    }

    const remoto = await obtenerVersionRemotaActual();
    if (forzarRemoto) {
      estado.resetEpoch = Math.max(Number(estado.resetEpoch) || 0, remoto.resetEpoch) + 1;
      estado.version = Math.max(Number(estado.version) || 0, remoto.version) + 1;
    } else {
      estado.version = Math.max(Number(estado.version) || 0, remoto.version) + 1;
    }

    // estado_app conserva metadata compartida sin duplicar el array masivo de personal
    const snapshotCompartido = {
      version: estado.version,
      resetEpoch: estado.resetEpoch,
      cursos: estado.cursos,
      escalaRangos: estado.escalaRangos,
      docencia: estado.docencia,
      auditoria: estado.auditoria,
      vistaLegajo: estado.vistaLegajo,
      personal: []
    };

    const { error } = await supabase
      .from(TABLA_ESTADO)
      .upsert(
        {
          id: ID_REGISTRO,
          datos: snapshotCompartido,
          actualizado_en: new Date().toISOString()
        },
        { onConflict: "id" }
      );
    if (error) {
      console.warn("Supabase guardar:", error.message);
    }
  } catch (err) {
    console.warn("Supabase guardar (red):", err);
  } finally {
    guardandoSupabase = false;
    if (pendienteGuardarSupabase) {
      const nextForzar = pendienteForzarRemoto;
      const nextMiembros = pendienteMiembrosAfectados;
      pendienteGuardarSupabase = false;
      pendienteForzarRemoto = false;
      pendienteMiembrosAfectados = [];
      await sincronizarSupabaseGuardar(nextForzar, nextMiembros);
    }
  }
}

async function guardarEstado(sincronizarRemoto = true, forzarRemoto = false, miembrosAfectados = []) {
  deduplicarPersonal();
  try {
    localStorage.setItem(CLAVE_ESTADO, JSON.stringify(estado));
  } catch {
    // ignorar
  }
  if (sincronizarRemoto) {
    await sincronizarSupabaseGuardar(forzarRemoto, miembrosAfectados);
  }
}

function aplicarDatosRemotosSiSonMasNuevos(datosRemotos) {
  if (!datosRemotos || typeof datosRemotos !== "object") return false;

  const normalizado = normalizarEstadoObjeto(datosRemotos);
  const epochRemoto = Number(normalizado.resetEpoch) || 0;
  const epochLocal = Number(estado.resetEpoch) || 0;

  if (epochRemoto < epochLocal) return false;

  const personalFusionado = fusionarPersonal(estado.personal, normalizado.personal);

  Object.assign(estado, normalizado, {
    personal: personalFusionado,
    version: Math.max(Number(estado.version) || 0, Number(normalizado.version) || 0)
  });

  deduplicarPersonal();
  if (vinculoDiscord?.vinculado) {
    asegurarFichaVinculada(vinculoDiscord);
  }

  try {
    localStorage.setItem(CLAVE_ESTADO, JSON.stringify(estado));
  } catch {
    // ignorar errores de almacenamiento local
  }

  return true;
}

async function cargarEstadoDesdeSupabase() {
  try {
    const { data, error } = await supabase
      .from(TABLA_ESTADO)
      .select("datos")
      .eq("id", ID_REGISTRO)
      .maybeSingle();

    if (error) {
      console.warn("Supabase leer:", error.message);
    } else if (data?.datos) {
      aplicarDatosRemotosSiSonMasNuevos(data.datos);
    }
  } catch (err) {
    console.warn("Supabase leer (red):", err);
  }

  const cargoSQL = await cargarMiembrosDesdeSQL();
  if (!cargoSQL && Array.isArray(estado.personal) && estado.personal.length) {
    // Migración inicial automática si miembros_clan estaba vacía
    await sincronizarTodosLosMiembrosEnSQL(estado.personal);
  }
  programarRender(10);
}

function suscribirRealtimeEstado() {
  if (!canalRealtimeEstado) {
    try {
      canalRealtimeEstado = supabase
        .channel(`ls-estado-${ID_REGISTRO}`)
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: TABLA_ESTADO,
            filter: `id=eq.${ID_REGISTRO}`
          },
          (payload) => {
            if (guardandoSupabase) return;
            if (aplicarDatosRemotosSiSonMasNuevos(payload?.new?.datos)) {
              programarRender(40);
            }
          }
        )
        .subscribe();
    } catch (err) {
      console.warn("Realtime estado_app no disponible:", err);
    }
  }

  if (!canalRealtimeMiembros) {
    try {
      canalRealtimeMiembros = supabase
        .channel("public:miembros_clan")
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: TABLA_MIEMBROS
          },
          (payload) => {
            if (guardandoSupabase) return;
            const tipo = payload?.eventType;
            if (tipo === "DELETE") {
              const viejoId = String(payload?.old?.discord_id || "");
              if (viejoId) {
                mapaMiembrosPorDiscordId.delete(viejoId);
                estado.personal = estado.personal.filter(
                  (p) => obtenerClaveDiscordMiembro(p) !== viejoId
                );
              }
            } else if (payload?.new) {
              const miembroRemoto = filaSQLAMiembro(payload.new);
              const clave = obtenerClaveDiscordMiembro(miembroRemoto);
              mapaMiembrosPorDiscordId.set(clave, miembroRemoto);
              estado.personal = fusionarPersonal([miembroRemoto], estado.personal);
              deduplicarPersonal();
            }
            try {
              localStorage.setItem(CLAVE_ESTADO, JSON.stringify(estado));
            } catch {}
            programarRender(40);
          }
        )
        .subscribe();
    } catch (err) {
      console.warn("Realtime miembros_clan no disponible:", err);
    }
  }
}

function registrarAuditoria(accion, detalle) {
  if (!Array.isArray(estado.auditoria)) estado.auditoria = [];
  const u = obtenerUsuarioActual();
  const actor = u
    ? `${u.apodo} (@${u.username} · ${u.rango})`
    : "No vinculado (Recluta)";
  estado.auditoria.unshift({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    actor,
    accion,
    detalle,
    fecha: new Date().toLocaleString("es-AR")
  });
  estado.auditoria = estado.auditoria.slice(0, 120);
}

const tienePermisoMandoLocal = (r) => tieneSesionActiva() && RANGOS_MANDO_ADMIN.has(r);
const puedeRevisarDocencia = (r) => tieneSesionActiva() && RANGOS_REVISA_DOCENCIA.has(r);
const puedeDarBajaLocal = (r) => tieneSesionActiva() && RANGOS_BAJA_PERMITIDOS.has(r);
const puedeGestionarTituloFE = (r) => tieneSesionActiva() && r === "General";
const indiceRango = (n) => estado.escalaRangos.findIndex((r) => r.nombre === n);
const obtenerInfoRango = (n) => estado.escalaRangos.find((r) => r.nombre === n) || ESCALA_RANGOS_BASE[0];
const rangoPermitidoEnMenu = (actual, minR) => {
  const iA = indiceRango(actual);
  const iM = indiceRango(minR);
  return iA === -1 || iM === -1 ? true : iA >= iM;
};
const techoMeritoParaRango = (n) => {
  const idx = indiceRango(n);
  return idx === -1 ? 350 : (estado.escalaRangos[idx].metaPts ?? 25000);
};

function normalizarContadoresDiarios(ef) {
  const hoy = claveHoy();
  if (ef.claveDiaEntreno !== hoy) {
    ef.claveDiaEntreno = hoy;
    ef.entrenosHoy = 0;
  }
  if (ef.claveDiaCurso !== hoy) {
    ef.claveDiaCurso = hoy;
    ef.cursosHoy = 0;
  }
  if (!Array.isArray(ef.licencias)) ef.licencias = [];
  if (!Array.isArray(ef.sanciones)) ef.sanciones = [];
  if (!Array.isArray(ef.notificaciones)) ef.notificaciones = [];
  if (typeof ef.altaEn !== "number") ef.altaEn = Date.now();
}

function sincronizarCronometros(ef) {
  normalizarContadoresDiarios(ef);
  const ahora = Date.now();
  if (ef.rango === "Recluta") {
    const vencePrueba = ef.altaEn + DIAS_PRUEBA_RECLUTA * MS_DIA;
    if (ahora >= vencePrueba && !ef.notificaciones.some((n) => n.tipo === "prueba")) {
      ef.notificaciones.unshift({
        id: `notif-prueba-${ef.id}`,
        tipo: "prueba",
        titulo: "Etapa de prueba de recluta cumplida",
        mensaje: `Cumpliste los ${DIAS_PRUEBA_RECLUTA} días de prueba desde tu alta.`,
        fecha: new Date().toLocaleDateString("es-AR"),
        leida: false,
        estadoPostulacion: "pendiente"
      });
    }
  }
  ef.licencias.forEach((lic) => {
    if (lic.activa && ahora >= lic.venceEn) {
      lic.activa = false;
      if (String(ef.estado || "").toLowerCase().includes("licencia")) ef.estado = "Activo";
      registrarAuditoria("LICENCIA_VENCIDA", `Licencia de ${ef.nombre} (${lic.motivo}) venció.`);
    }
  });
}

function validarFuerzasEspeciales(rango, nivelJuego, excepcion) {
  if (excepcion) return { ok: true, motivo: "" };
  const faltas = [];
  if (!RANGOS_FE_MIN.has(rango)) faltas.push("requiere Sargento segundo o superior");
  if (Number(nivelJuego) < 40) faltas.push("requiere nivel 40 o superior");
  return { ok: faltas.length === 0, motivo: faltas.join(" y ") };
}

function sincronizarVacanteFE(ef) {
  const cumple = RANGOS_FE_MIN.has(ef.rango) && Number(ef.nivelJuego) >= 40;
  if (!cumple || ef.esFE) return;
  if (ef.notificaciones.some((n) => n.tipo === "vacante_fe" && n.estadoPostulacion === "pendiente")) return;
  ef.notificaciones.unshift({
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    tipo: "vacante_fe",
    titulo: "Vacante disponible: Fuerzas Especiales",
    mensaje: `Cumplís los requisitos (Nivel ${ef.nivelJuego} y rango ${ef.rango}).`,
    fecha: new Date().toLocaleDateString("es-AR"),
    leida: false,
    estadoPostulacion: "pendiente"
  });
}

function evaluarAscenso(ef, excepcionPlanaMayor) {
  const idx = indiceRango(ef.rango);
  if (idx === -1 || idx >= estado.escalaRangos.length - 1) {
    return { puede: false, siguiente: null, bloqueos: ["Rango máximo alcanzado."] };
  }
  const siguiente = estado.escalaRangos[idx + 1];
  const bloqueos = [];
  const techo = techoMeritoParaRango(ef.rango);
  if (ef.merito < techo) bloqueos.push(`Mérito ${ef.merito} < techo ${techo}.`);
  if ((ef.entrenamientosRealizados || 0) < 1) bloqueos.push("Requiere al menos 1 entrenamiento.");
  if (typeof siguiente.nivelMin === "number" && Number(ef.nivelJuego) < siguiente.nivelMin) {
    bloqueos.push(`Nivel ${ef.nivelJuego} < mínimo ${siguiente.nivelMin}.`);
  }
  if (!excepcionPlanaMayor) {
    if (ef.recomendacion !== "Recomendado") bloqueos.push("Falta recomendación de Instructor.");
    if (idx >= 2 && !ef.pupiloId) bloqueos.push("Falta pupilo / reemplazo.");
  }
  return { puede: bloqueos.length === 0, siguiente, bloqueos };
}

// Drawer
const drawer = document.getElementById("menu-drawer");
const backdrop = document.getElementById("drawer-backdrop");
const btnMenu = document.getElementById("btn-menu-drawer");
const btnCerrarDrawer = document.getElementById("btn-cerrar-drawer");

function abrirDrawer() {
  if (drawer) {
    drawer.classList.add("abierto");
    drawer.setAttribute("aria-hidden", "false");
  }
  if (backdrop) backdrop.hidden = false;
  if (btnMenu) btnMenu.setAttribute("aria-expanded", "true");
}

function cerrarDrawer() {
  if (drawer) {
    drawer.classList.remove("abierto");
    drawer.setAttribute("aria-hidden", "true");
  }
  if (backdrop) backdrop.hidden = true;
  if (btnMenu) btnMenu.setAttribute("aria-expanded", "false");
}

btnMenu?.addEventListener("click", abrirDrawer);
btnCerrarDrawer?.addEventListener("click", cerrarDrawer);
backdrop?.addEventListener("click", cerrarDrawer);

function activarSeccion(sec) {
  desarmarAcciones();
  const rangoActual = obtenerRangoEfectivo();
  const permitida = SECCIONES_MENU.find(
    (s) => s.id === sec && rangoPermitidoEnMenu(rangoActual, s.minRango)
  );
  seccionActual = permitida ? permitida.id : "inicio";
  document.querySelectorAll(".seccion-panel").forEach((s) => {
    s.classList.toggle("activa", s.id === `sec-${seccionActual}`);
  });
  renderizarMenuDrawer(seccionActual);
}

function renderizarMenuDrawer(activa) {
  const cont = document.getElementById("drawer-grupos");
  const chip = document.getElementById("chip-rango-activo");
  const usuarioEl = document.getElementById("drawer-usuario");
  const sub = document.getElementById("drawer-rango-sub");
  const u = obtenerUsuarioActual();
  const rangoActual = obtenerRangoEfectivo();
  const cargoActual = obtenerCargoEfectivo();

  if (usuarioEl) {
    usuarioEl.textContent = u ? u.apodo : "Operador";
  }
  if (chip) chip.textContent = u ? `${rangoActual} · ${cargoActual}` : "Recluta (Sin vincular)";
  if (sub) {
    sub.textContent = u
      ? `@${u.username} · ID: ${vinculoDiscord.discordId || "s/d"}`
      : "Vinculá tu cuenta de Discord para desbloquear permisos";
  }
  if (!cont) return;

  const permitidas = SECCIONES_MENU.filter((s) => rangoPermitidoEnMenu(rangoActual, s.minRango));
  cont.innerHTML = ["General", "Operaciones", "Mando"]
    .map((grupo) => {
      const items = permitidas.filter((s) => s.grupo === grupo);
      if (!items.length) return "";
      return `
        <div>
          <p class="drawer-grupo-titulo">${grupo}</p>
          <div class="drawer-lista">
            ${items
              .map(
                (item) => `
                  <button type="button" class="drawer-item ${item.id === activa ? "activo" : ""}" data-seccion="${item.id}">
                    ${item.label}
                  </button>
                `
              )
              .join("")}
          </div>
        </div>
      `;
    })
    .join("");

  cont.querySelectorAll("[data-seccion]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activarSeccion(btn.dataset.seccion || "inicio");
      cerrarDrawer();
    });
  });
}

function renderizarBannerVinculoDiscord() {
  const host =
    document.getElementById("banner-discord-vinculo") ||
    document.getElementById("alertas-cronometros")?.parentElement;
  if (!host) return;

  let banner = document.getElementById("ls-discord-gate-banner");
  if (!banner) {
    banner = document.createElement("section");
    banner.id = "ls-discord-gate-banner";
    banner.className = "item-card aviso-vacante";
    host.prepend(banner);
  }

  const u = obtenerUsuarioActual();
  const prevInput = banner.querySelector("#input-codigo-discord");
  const valorCodigoPrevio = prevInput ? prevInput.value : "";

  const msgClase =
    estadoValidacionCodigo.tipo === "ok"
      ? "estado-vinculo-ok"
      : estadoValidacionCodigo.tipo === "error"
        ? "estado-vinculo-error"
        : "subtexto";

  if (!u) {
    banner.innerHTML = `
      <div class="item-header">
        <strong>Sin sesión vinculada — Acceso público / Recluta</strong>
        <span class="badge-pendiente">Sin vincular</span>
      </div>
      <p class="subtexto">
        Ingresá el código que te dio el bot de Discord para validar tu vinculación, o iniciá sesión con OAuth.
      </p>
      <form id="form-codigo-discord" class="vinculo-codigo-form">
        <label for="input-codigo-discord" class="label-campo">Código de vinculación del bot</label>
        <div class="vinculo-codigo-fila">
          <input
            type="text"
            id="input-codigo-discord"
            class="input-codigo-vinculo"
            placeholder="Ej. LS-8492"
            autocomplete="off"
            maxlength="24"
            ${validandoCodigo ? "disabled" : ""}
          >
          <button type="submit" class="btn-dorado" id="btn-validar-codigo-discord" ${validandoCodigo ? "disabled" : ""}>
            ${validandoCodigo ? "Validando..." : "Validar código"}
          </button>
        </div>
        <p id="estado-codigo-discord" class="estado-vinculo-msg ${msgClase}" aria-live="polite">${escaparHtml(estadoValidacionCodigo.mensaje)}</p>
      </form>
      <div class="item-acciones bloque-separado">
        <button type="button" class="btn-secundario" id="btn-vincular-discord">Vincular con Discord (OAuth)</button>
      </div>
    `;
    const inp = banner.querySelector("#input-codigo-discord");
    if (inp && valorCodigoPrevio) inp.value = valorCodigoPrevio;

    banner.querySelector("#form-codigo-discord")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      await validarCodigoVinculacionDiscord(inp?.value || "");
    });
    banner.querySelector("#btn-vincular-discord")?.addEventListener("click", iniciarVinculacionDiscordOAuth);
  } else {
    banner.innerHTML = `
      <div class="item-header">
        <strong>Discord vinculado: ${escaparHtml(u.apodo)}</strong>
        <span class="badge-ok">${escaparHtml(obtenerRangoEfectivo())} · ${escaparHtml(obtenerCargoEfectivo())}</span>
      </div>
      <p class="subtexto">
        Usuario: @${escaparHtml(u.username)} · ID: ${escaparHtml(vinculoDiscord.discordId || "sin ID")} ·
        ${
          vinculoDiscord.metodoVinculo === "codigo_bot"
            ? "Vinculado mediante código del bot en Supabase."
            : vinculoDiscord.verificadoEnServidor
              ? "Roles verificados por servidor."
              : "Autenticado vía Discord OAuth (respaldo de ficha / sesión activa)."
        }
      </p>
      ${
        estadoValidacionCodigo.mensaje
          ? `<p class="estado-vinculo-msg ${msgClase}">${escaparHtml(estadoValidacionCodigo.mensaje)}</p>`
          : ""
      }
      <div class="item-acciones">
        <button type="button" class="btn-editar" id="btn-resync-discord" ${reverificandoRoles ? "disabled" : ""}>
          ${reverificandoRoles ? "Reverificando..." : "Reverificar roles"}
        </button>
        <button type="button" class="btn-borrar" id="btn-desvincular-discord">Desvincular Discord</button>
      </div>
    `;

    banner.querySelector("#btn-resync-discord")?.addEventListener("click", async () => {
      if (reverificandoRoles) return;
      reverificandoRoles = true;
      estadoValidacionCodigo = { tipo: "info", mensaje: "Reverificando roles con Discord..." };
      renderizarBannerVinculoDiscord();

      try {
        const { data, error } = await supabase.auth.refreshSession();
        if (error) throw error;

        if (data?.session) {
          await procesarSesionSupabase(data.session, { registrarEvento: false });
          estadoValidacionCodigo = {
            tipo: vinculoDiscord.verificadoEnServidor ? "ok" : "error",
            mensaje: vinculoDiscord.verificadoEnServidor
              ? `Roles actualizados: ${obtenerRangoEfectivo()}.`
              : "Sesión activa, pero el servidor no devolvió roles verificados."
          };
        } else if (vinculoDiscord.vinculado && vinculoDiscord.metodoVinculo === "codigo_bot") {
          estadoValidacionCodigo = {
            tipo: "info",
            mensaje: "Vinculado por código de bot: pedí un código nuevo al bot si cambió tu rol."
          };
        } else {
          estadoValidacionCodigo = {
            tipo: "error",
            mensaje: "No hay sesión OAuth activa. Tocá 'Vincular con Discord (OAuth)'."
          };
        }
      } catch (err) {
        console.error("Error al reverificar Discord:", err);
        estadoValidacionCodigo = {
          tipo: "error",
          mensaje: `Error al reverificar: ${err?.message || "fallo de red"}`
        };
      } finally {
        reverificandoRoles = false;
        renderizarTodo();
      }
    });

    banner.querySelector("#btn-desvincular-discord")?.addEventListener("click", desvincularDiscord);
  }
}

function renderizarInicio() {
  renderizarBannerVinculoDiscord();

  const u = obtenerUsuarioActual();
  const rangoActual = obtenerRangoEfectivo();
  const cargoActual = obtenerCargoEfectivo();
  const infoRango = obtenerInfoRango(rangoActual);
  const efectivoVinculado = obtenerEfectivoVinculado();
  const nombreUsuario = u ? u.apodo : null;

  const setTxt = (id, valor) => {
    const el = document.getElementById(id);
    if (el) el.textContent = String(valor);
  };

  setTxt("titulo-bienvenida", nombreUsuario ? `Bienvenido, ${nombreUsuario}` : "Bienvenido a LS CENTRAL");
  setTxt(
    "subtitulo-bienvenida",
    nombreUsuario
      ? `${efectivoVinculado?.division || "Legión Sombra"} · @${u.username} · Cargo: ${cargoActual}`
      : "Legión Sombra · Acceso general (vinculá Discord para tu ficha)"
  );
  setTxt("perfil-rango-activo", rangoActual);
  setTxt("perfil-division-activa", efectivoVinculado?.division || "General");
  setTxt("perfil-funcion-activa", infoRango.funcion);

  const ahora = Date.now();
  const feCount = estado.personal.filter((p) => p.esFE).length;
  const vacantesPendientes = estado.personal.reduce(
    (acc, p) =>
      acc +
      p.notificaciones.filter((n) => n.tipo === "vacante_fe" && n.estadoPostulacion === "pendiente").length,
    0
  );

  const alertas = [];
  estado.personal.forEach((p) => {
    if (p.rango === "Recluta") {
      const vence = p.altaEn + DIAS_PRUEBA_RECLUTA * MS_DIA;
      alertas.push({
        titulo: `Recluta en prueba: ${p.nombre}`,
        detalle: `Desde alta · ${formatearRestante(vence - ahora)}`,
        badge: ahora >= vence ? "Listo p/ ascenso" : "En curso"
      });
    }
    p.licencias
      .filter((l) => l.activa)
      .forEach((l) =>
        alertas.push({
          titulo: `Licencia activa: ${p.nombre} (${l.motivo})`,
          detalle: `Acta ${l.acta || "s/n"} · ${formatearRestante(l.venceEn - ahora)}`,
          badge: "Licencia"
        })
      );
    p.sanciones
      .filter((s) => typeof s.venceEn === "number" && s.venceEn > ahora)
      .forEach((s) =>
        alertas.push({
          titulo: `Suspensión: ${p.nombre}`,
          detalle: `Acta ${s.acta || "s/n"} · ${formatearRestante(s.venceEn - ahora)}`,
          badge: "Sanción"
        })
      );
  });

  setTxt("metrica-personal", estado.personal.length);
  setTxt("metrica-fe", feCount);
  setTxt("metrica-vacantes", vacantesPendientes);
  setTxt("metrica-alertas", alertas.length);

  const cont = document.getElementById("alertas-cronometros");
  if (cont) {
    cont.innerHTML = alertas.length
      ? alertas
          .map(
            (a) => `
              <article class="item-card">
                <div class="item-header"><strong>${escaparHtml(a.titulo)}</strong><span class="badge-pendiente">${escaparHtml(a.badge)}</span></div>
                <p class="subtexto">${escaparHtml(a.detalle)}</p>
              </article>
            `
          )
          .join("")
      : `<p class="subtexto">Sin cronómetros activos ni alertas pendientes.</p>`;
  }
}

function renderBotonesDobleConfirmacion(idx, ef, puedeFE, puedeBaja) {
  const esEstaAccion = (tipo) => accionArmada && accionArmada.tipo === tipo && accionArmada.idx === idx;
  const pasoActual = accionArmada && accionArmada.idx === idx ? accionArmada.paso : 0;

  let btnFE = "";
  if (puedeFE) {
    if (ef.esFE) {
      if (esEstaAccion("fe_baja") && pasoActual === 1) {
        btnFE = `
          <button type="button" class="btn-borrar btn-confirmar-baja" data-confirmar-fe-baja-1="${idx}">Confirmar Baja FE (1/2)</button>
          <button type="button" class="btn-editar" data-cancelar-accion="${idx}">Cancelar</button>
        `;
      } else if (esEstaAccion("fe_baja") && pasoActual === 2) {
        btnFE = `
          <button type="button" class="btn-borrar btn-confirmar-baja" data-confirmar-fe-baja-2="${idx}">Ejecutar Baja FE (2/2)</button>
          <button type="button" class="btn-editar" data-cancelar-accion="${idx}">Cancelar</button>
        `;
      } else {
        btnFE = `<button type="button" class="btn-borrar" data-fe-baja="${idx}">Baja FE</button>`;
      }
    } else {
      if (esEstaAccion("fe_alta") && pasoActual === 1) {
        btnFE = `
          <button type="button" class="btn-dorado" data-confirmar-fe-alta-1="${idx}">Confirmar Ascenso FE (1/2)</button>
          <button type="button" class="btn-editar" data-cancelar-accion="${idx}">Cancelar</button>
        `;
      } else if (esEstaAccion("fe_alta") && pasoActual === 2) {
        btnFE = `
          <button type="button" class="btn-dorado" data-confirmar-fe-alta-2="${idx}">Ejecutar Ascenso FE (2/2)</button>
          <button type="button" class="btn-editar" data-cancelar-accion="${idx}">Cancelar</button>
        `;
      } else {
        btnFE = `<button type="button" class="btn-dorado" data-fe-alta="${idx}">Ascender FE</button>`;
      }
    }
  }

  let btnBaja = "";
  if (!puedeBaja) {
    btnBaja = `<button type="button" class="btn-borrar" disabled title="Solo Comandante y General">Baja</button>`;
  } else if (esEstaAccion("baja") && pasoActual === 1) {
    btnBaja = `
      <button type="button" class="btn-borrar btn-confirmar-baja" data-confirmar-baja-1="${idx}">Confirmar Baja (1/2)</button>
      <button type="button" class="btn-editar" data-cancelar-accion="${idx}">Cancelar</button>
    `;
  } else if (esEstaAccion("baja") && pasoActual === 2) {
    btnBaja = `
      <button type="button" class="btn-borrar btn-confirmar-baja" data-confirmar-baja-2="${idx}">Expulsar Definitivo (2/2)</button>
      <button type="button" class="btn-editar" data-cancelar-accion="${idx}">Cancelar</button>
    `;
  } else {
    btnBaja = `<button type="button" class="btn-borrar" data-baja="${idx}">Baja</button>`;
  }

  return `${btnFE}${btnBaja}`;
}

function renderizarPersonal() {
  const cont = document.getElementById("lista-personal");
  const inpBuscar = document.getElementById("buscar-personal");
  const filtroFe = document.getElementById("filtro-fe");
  if (!cont) return;

  const termino = inpBuscar ? inpBuscar.value.trim().toLowerCase() : "";
  const soloFE = filtroFe ? filtroFe.checked : false;
  const rangoActual = obtenerRangoEfectivo();
  const puedeAdmin = tienePermisoMandoLocal(rangoActual);
  const puedeBaja = puedeDarBajaLocal(rangoActual);
  const puedeFE = puedeGestionarTituloFE(rangoActual);
  const ahora = Date.now();

  const lista = estado.personal
    .map((ef, idx) => ({ ef, idx }))
    .filter(({ ef }) => {
      const okFe = !soloFE || ef.esFE;
      const okBusq =
        !termino ||
        ef.nombre.toLowerCase().includes(termino) ||
        (ef.nickJuego || "").toLowerCase().includes(termino) ||
        (ef.discordTag || "").toLowerCase().includes(termino) ||
        (ef.usernameDiscord || "").toLowerCase().includes(termino) ||
        (ef.discordId || "").toLowerCase().includes(termino);
      return okFe && okBusq;
    });

  if (!lista.length) {
    cont.innerHTML = `<p class="subtexto">No hay efectivos registrados todavía. Se crearán al vincular cuentas o dar de alta.</p>`;
    return;
  }

  cont.innerHTML = lista
    .map(({ ef, idx }) => {
      const btnNivel = puedeAdmin
        ? `<button type="button" class="btn-editar" data-editar-nivel="${idx}">Nivel</button>`
        : `<button type="button" class="btn-editar" disabled title="Requiere Discord vinculado y Teniente+">Nivel</button>`;

      const accionesConfirm = renderBotonesDobleConfirmacion(idx, ef, puedeFE, puedeBaja);

      return `
        <article class="item-card ${ef.esFE ? "item-card-fe" : ""}">
          <div class="item-header">
            <strong>${escaparHtml(ef.nombre)}</strong>
            <div class="item-acciones">
              ${ef.esFE ? `<span class="badge-fe">Título: Fuerzas Especiales</span>` : `<span class="badge-pendiente">General</span>`}
              ${
                ef.rango === "Recluta"
                  ? `<span class="badge-pendiente">Prueba: ${formatearRestante(ef.altaEn + DIAS_PRUEBA_RECLUTA * MS_DIA - ahora)}</span>`
                  : ""
              }
              <span class="badge-ok">${escaparHtml(ef.rango)} · ${escaparHtml(ef.cargo)}</span>
              <button type="button" class="btn-editar" data-ver-legajo="${idx}">Ver perfil</button>
              <button type="button" class="btn-editar" data-editar-nick="${idx}">Nick</button>
              ${btnNivel}
              ${accionesConfirm}
            </div>
          </div>
          <p class="subtexto">${escaparHtml(ef.rango)} · ${escaparHtml(ef.cargo)} · Nv. ${ef.nivelJuego} · Mérito: ${ef.merito} · Sesiones hoy: ${ef.entrenosHoy}/${MAX_ENTRENAMIENTOS_DIA}</p>
        </article>
      `;
    })
    .join("");

  cont.querySelectorAll("[data-ver-legajo]").forEach((b) => {
    b.addEventListener("click", () => {
      const sel = document.getElementById("legajo-efectivo");
      if (sel) sel.value = b.dataset.verLegajo;
      estado.vistaLegajo = "publico";
      renderizarLegajo();
      activarSeccion("legajo");
    });
  });

  cont.querySelectorAll("[data-editar-nick]").forEach((b) => {
    b.addEventListener("click", async () => {
      if (!tieneSesionActiva()) return window.alert("Vinculá tu Discord primero.");
      const ef = estado.personal[Number(b.dataset.editarNick)];
      if (!ef) return;
      const nuevo = window.prompt(`Nick en Harekat 2 Online para ${ef.nombre}:`, ef.nickJuego || "");
      if (nuevo === null) return;
      ef.nickJuego = nuevo.trim();
      registrarAuditoria("NICK", `${ef.nombre} → "${ef.nickJuego || "sin asignar"}".`);
      await guardarEstado(true, false, [ef]);
      renderizarTodo();
    });
  });

  cont.querySelectorAll("[data-editar-nivel]").forEach((b) => {
    b.addEventListener("click", async () => {
      if (!tienePermisoMandoLocal(obtenerRangoEfectivo())) return;
      const ef = estado.personal[Number(b.dataset.editarNivel)];
      if (!ef) return;
      const raw = window.prompt(`Nivel (1-100) para ${ef.nombre}:`, String(ef.nivelJuego));
      if (raw === null || Number.isNaN(Number(raw))) return;
      ef.nivelJuego = Math.max(1, Math.min(100, Math.round(Number(raw))));
      sincronizarVacanteFE(ef);
      registrarAuditoria("NIVEL", `${ef.nombre} → Nv. ${ef.nivelJuego}.`);
      await guardarEstado(true, false, [ef]);
      renderizarTodo();
    });
  });

  cont.querySelectorAll("[data-cancelar-accion]").forEach((b) => {
    b.addEventListener("click", () => {
      desarmarAcciones();
      renderizarPersonal();
    });
  });

  cont.querySelectorAll("[data-fe-alta]").forEach((b) => {
    b.addEventListener("click", () => {
      if (!puedeGestionarTituloFE(obtenerRangoEfectivo())) return;
      armarAccion("fe_alta", Number(b.dataset.feAlta));
    });
  });
  cont.querySelectorAll("[data-confirmar-fe-alta-1]").forEach((b) => {
    b.addEventListener("click", () => {
      if (!puedeGestionarTituloFE(obtenerRangoEfectivo())) return;
      armarAccion("fe_alta", Number(b.dataset.confirmarFeAlta1));
    });
  });
  cont.querySelectorAll("[data-confirmar-fe-alta-2]").forEach((b) => {
    b.addEventListener("click", async () => {
      if (!puedeGestionarTituloFE(obtenerRangoEfectivo())) return;
      const idx = Number(b.dataset.confirmarFeAlta2);
      const ef = estado.personal[idx];
      if (!ef) return;
      desarmarAcciones();
      ef.esFE = true;
      ef.excepcionFE = true;
      ef.notificaciones.unshift({
        id: `notif-${Date.now()}`,
        tipo: "fe_alta",
        titulo: "Título otorgado: Fuerzas Especiales",
        mensaje: "El General te otorgó el título de Fuerzas Especiales.",
        fecha: new Date().toLocaleDateString("es-AR"),
        leida: false,
        estadoPostulacion: "aceptada"
      });
      registrarAuditoria("FE_ALTA", `${ef.nombre} recibió el título Fuerzas Especiales (doble conf.).`);
      await guardarEstado(true, false, [ef]);
      renderizarTodo();
    });
  });

  cont.querySelectorAll("[data-fe-baja]").forEach((b) => {
    b.addEventListener("click", () => {
      if (!puedeGestionarTituloFE(obtenerRangoEfectivo())) return;
      armarAccion("fe_baja", Number(b.dataset.feBaja));
    });
  });
  cont.querySelectorAll("[data-confirmar-fe-baja-1]").forEach((b) => {
    b.addEventListener("click", () => {
      if (!puedeGestionarTituloFE(obtenerRangoEfectivo())) return;
      armarAccion("fe_baja", Number(b.dataset.confirmarFeBaja1));
    });
  });
  cont.querySelectorAll("[data-confirmar-fe-baja-2]").forEach((b) => {
    b.addEventListener("click", async () => {
      if (!puedeGestionarTituloFE(obtenerRangoEfectivo())) return;
      const idx = Number(b.dataset.confirmarFeBaja2);
      const ef = estado.personal[idx];
      if (!ef) return;
      const motivo = window.prompt(`Motivo de baja de Fuerzas Especiales para ${ef.nombre}:`, "Reasignación");
      if (motivo === null) return;
      desarmarAcciones();
      ef.esFE = false;
      ef.excepcionFE = false;
      ef.notificaciones.unshift({
        id: `notif-${Date.now()}`,
        tipo: "fe_baja",
        titulo: "Baja de Fuerzas Especiales",
        mensaje: `Motivo: ${motivo.trim() || "Sin especificar"}.`,
        fecha: new Date().toLocaleDateString("es-AR"),
        leida: false,
        estadoPostulacion: "cerrada"
      });
      registrarAuditoria("FE_BAJA", `${ef.nombre} dado de baja de FE (${motivo.trim() || "sin motivo"}).`);
      await guardarEstado(true, false, [ef]);
      renderizarTodo();
    });
  });

  cont.querySelectorAll("[data-baja]").forEach((b) => {
    b.addEventListener("click", () => {
      if (!puedeDarBajaLocal(obtenerRangoEfectivo())) return;
      armarAccion("baja", Number(b.dataset.baja));
    });
  });
  cont.querySelectorAll("[data-confirmar-baja-1]").forEach((b) => {
    b.addEventListener("click", () => {
      if (!puedeDarBajaLocal(obtenerRangoEfectivo())) return;
      armarAccion("baja", Number(b.dataset.confirmarBaja1));
    });
  });
  cont.querySelectorAll("[data-confirmar-baja-2]").forEach((b) => {
    b.addEventListener("click", async () => {
      if (!puedeDarBajaLocal(obtenerRangoEfectivo())) return;
      const idx = Number(b.dataset.confirmarBaja2);
      const ef = estado.personal[idx];
      if (!ef) return;
      const tipoBaja = window.prompt("Tipo de baja (voluntaria / expulsion):", "expulsion");
      if (tipoBaja === null) return;
      desarmarAcciones();
      estado.personal.splice(idx, 1);
      await eliminarMiembroEnSQL(ef);
      registrarAuditoria("BAJA", `${tipoBaja.trim().toUpperCase() || "BAJA"}: ${ef.nombre} (${ef.rango}).`);
      await guardarEstado(true, false, []);
      renderizarTodo();
    });
  });
}

function renderizarCursos() {
  const cont = document.getElementById("lista-cursos");
  if (cont) {
    cont.innerHTML = estado.cursos
      .map(
        (c, i) => `
          <article class="item-card ${c.categoria === "Fuerzas Especiales" ? "item-card-fe" : ""}">
            <div class="item-header">
              <strong>${escaparHtml(c.titulo)}</strong>
              <div class="item-acciones">
                <span class="${c.categoria === "Fuerzas Especiales" ? "badge-curso-fe" : "badge-pendiente"}">${escaparHtml(c.categoria)}</span>
                <span class="badge-ok">+${c.bono} mérito</span>
                <button type="button" class="btn-editar" data-curso-editar="${i}">Editar</button>
                <button type="button" class="btn-borrar" data-curso-borrar="${i}">Borrar</button>
              </div>
            </div>
            <p class="subtexto">${escaparHtml(c.nivel)}</p>
          </article>
        `
      )
      .join("");

    cont.querySelectorAll("[data-curso-editar]").forEach((b) => {
      b.addEventListener("click", async () => {
        if (!tienePermisoMandoLocal(obtenerRangoEfectivo())) return window.alert("Requiere Discord vinculado y Teniente+.");
        const c = estado.cursos[Number(b.dataset.cursoEditar)];
        if (!c) return;
        const raw = window.prompt(`Mérito para "${c.titulo}":`, String(c.bono));
        if (raw === null) return;
        c.bono = Math.max(1, Math.min(500, Math.round(Number(raw) || c.bono)));
        await guardarEstado();
        renderizarTodo();
      });
    });

    cont.querySelectorAll("[data-curso-borrar]").forEach((b) => {
      b.addEventListener("click", async () => {
        if (!tienePermisoMandoLocal(obtenerRangoEfectivo())) return window.alert("Requiere Discord vinculado y Teniente+.");
        estado.cursos.splice(Number(b.dataset.cursoBorrar), 1);
        await guardarEstado();
        renderizarTodo();
      });
    });
  }

  const selEf = document.getElementById("acreditar-efectivo");
  const selCu = document.getElementById("acreditar-curso");
  if (selEf) {
    const prevEf = selEf.value;
    selEf.innerHTML = estado.personal.length
      ? estado.personal.map((e, i) => `<option value="${i}">${escaparHtml(e.nombre)} (${escaparHtml(e.rango)})</option>`).join("")
      : `<option value="">Sin efectivos</option>`;
    if (prevEf && estado.personal[Number(prevEf)]) selEf.value = prevEf;
  }
  if (selCu) {
    const prevCu = selCu.value;
    selCu.innerHTML = estado.cursos.map((c, i) => `<option value="${i}">${escaparHtml(c.titulo)} (+${c.bono})</option>`).join("");
    if (prevCu && estado.cursos[Number(prevCu)]) selCu.value = prevCu;
  }

  const formAcr = document.getElementById("form-acreditar-curso");
  const btnAcr = formAcr?.querySelector('button[type="submit"]');
  const alumno = estado.personal[Number(selEf?.value) || 0];
  const permiso = puedeAcreditarCursos(obtenerUsuarioActual(), alumno);
  if (btnAcr) {
    btnAcr.disabled = !alumno || !permiso.ok;
    btnAcr.title = !alumno ? "No hay efectivos registrados." : permiso.motivo;
  }
}

function renderizarProgresion() {
  const selEf = document.getElementById("prog-efectivo");
  const resumen = document.getElementById("resumen-progreso");
  const selPupilo = document.getElementById("ascenso-pupilo");
  const candado = document.getElementById("estado-candado-ascenso");
  const btnAsc = document.getElementById("btn-ascender");
  const excChk = document.getElementById("ascenso-excepcion");
  if (!selEf || !resumen || !selPupilo || !candado || !btnAsc) return;

  const prev = selEf.value;
  selEf.innerHTML = estado.personal.length
    ? estado.personal
        .map((e, i) => `<option value="${i}">${escaparHtml(e.nombre)} · ${escaparHtml(e.rango)} · Nv. ${e.nivelJuego}</option>`)
        .join("")
    : `<option value="">Sin efectivos</option>`;
  if (prev && estado.personal[Number(prev)]) selEf.value = prev;

  const ef = estado.personal[Number(selEf.value) || 0];
  if (!ef) {
    resumen.innerHTML = `<p class="subtexto">Sin efectivos registrados todavía.</p>`;
    candado.innerHTML = "";
    btnAsc.disabled = true;
    return;
  }
  const techo = techoMeritoParaRango(ef.rango);
  const pct = Math.min(100, Math.round((ef.merito / techo) * 100));

  resumen.innerHTML = `
    <div class="barra-progreso-header">
      <span><strong>${escaparHtml(ef.nombre)}</strong> · ${escaparHtml(ef.rango)} · Entrenos: ${ef.entrenamientosRealizados} · Hoy: ${ef.entrenosHoy}/${MAX_ENTRENAMIENTOS_DIA}</span>
      <strong>${ef.merito} / ${techo} mérito (${pct}%)</strong>
    </div>
    <div class="barra-progreso-track"><div class="barra-progreso-fill" style="width:${pct}%;"></div></div>
  `;

  selPupilo.innerHTML =
    `<option value="">Sin pupilo asignado</option>` +
    estado.personal
      .filter((p) => p.id !== ef.id)
      .map((p) => `<option value="${p.id}">${escaparHtml(p.nombre)} (${escaparHtml(p.rango)})</option>`)
      .join("");
  selPupilo.value = ef.pupiloId || "";

  const selRec = document.getElementById("prog-recomendacion");
  const inpRec = document.getElementById("prog-instructor-nombre");
  if (selRec) selRec.value = ef.recomendacion || "Sin recomendar";
  if (inpRec) inpRec.value = ef.instructorRec || "";

  const evalAsc = evaluarAscenso(ef, excChk ? excChk.checked : false);
  if (!tieneSesionActiva()) {
    candado.innerHTML = `<p class="aviso-error">Vinculá tu Discord para gestionar ascensos.</p>`;
    btnAsc.disabled = true;
  } else if (!evalAsc.siguiente) {
    candado.innerHTML = `<p class="subtexto">Rango máximo.</p>`;
    btnAsc.disabled = true;
  } else if (evalAsc.puede) {
    candado.innerHTML = `<span class="badge-ok">Habilitado para ${escaparHtml(evalAsc.siguiente.nombre)}</span>`;
    btnAsc.disabled = false;
  } else {
    candado.innerHTML = `<p class="aviso-error">Bloqueado: ${escaparHtml(evalAsc.bloqueos.join(" "))}</p>`;
    btnAsc.disabled = true;
  }

  const escalaEl = document.getElementById("lista-escala");
  if (escalaEl) {
    escalaEl.innerHTML = estado.escalaRangos
      .map(
        (r, i) => `
          <div class="escala-row">
            <div>
              <strong>${i + 1}. ${escaparHtml(r.nombre)}</strong>
              <p class="subtexto">${escaparHtml(r.funcion)} · ${escaparHtml(r.responsabilidades.join(" "))}</p>
            </div>
            <span class="escala-nota">${escaparHtml(r.nota)}</span>
          </div>
        `
      )
      .join("");
  }
}

function poblarSelectParticipanteDocencia(sel, fila) {
  if (!sel) return;
  const f = fila.filtro.trim().toLowerCase();
  const candidatos = estado.personal.filter(
    (p) => !f || p.nombre.toLowerCase().includes(f) || (p.nickJuego || "").toLowerCase().includes(f)
  );
  const opts = candidatos.length ? candidatos : estado.personal;
  if (!opts.length) {
    sel.innerHTML = `<option value="">Sin efectivos</option>`;
    return;
  }
  const selectedId = fila.efectivoId || opts[0].id;
  sel.innerHTML = opts
    .map((p) => `<option value="${p.id}" ${p.id === selectedId ? "selected" : ""}>${escaparHtml(p.nombre)} (${escaparHtml(p.rango)})</option>`)
    .join("");
}

function renderizarFilasDocencia() {
  const cont = document.getElementById("doc-participantes-lista");
  const contador = document.getElementById("doc-contador-filas");
  const btnAdd = document.getElementById("btn-agregar-participante");
  if (!cont) return;
  if (contador) contador.textContent = String(filasDocencia.length);
  if (btnAdd) btnAdd.disabled = filasDocencia.length >= MAX_PARTICIPANTES_SALA;

  cont.innerHTML = filasDocencia
    .map((fila, i) => `
      <div class="participante-fila">
        <div class="participante-top">
          <input type="search" placeholder="Buscar efectivo #${i + 1}..." value="${escaparHtml(fila.filtro)}" data-doc-filtro="${i}">
          ${filasDocencia.length > 1 ? `<button type="button" class="btn-borrar" data-doc-quitar="${i}">✕</button>` : ""}
        </div>
        <select data-doc-select="${i}"></select>
        <div class="participante-tildes">
          <label class="check-item"><input type="checkbox" data-doc-chk="${i}:asis" ${fila.asis ? "checked" : ""}> Asis</label>
          <label class="check-item"><input type="checkbox" data-doc-chk="${i}:cond" ${fila.cond ? "checked" : ""}> Cond</label>
          <label class="check-item"><input type="checkbox" data-doc-chk="${i}:ejec" ${fila.ejec ? "checked" : ""}> Ejec</label>
          <label class="check-item"><input type="checkbox" data-doc-chk="${i}:fe" ${fila.fe ? "checked" : ""}> FE</label>
        </div>
      </div>
    `)
    .join("");

  cont.querySelectorAll("[data-doc-select]").forEach((sel) => {
    const idx = Number(sel.dataset.docSelect);
    poblarSelectParticipanteDocencia(sel, filasDocencia[idx]);
  });

  cont.querySelectorAll("[data-doc-filtro]").forEach((inp) => {
    inp.addEventListener("input", (e) => {
      const idx = Number(e.currentTarget.dataset.docFiltro);
      filasDocencia[idx].filtro = e.currentTarget.value;
      const sel = cont.querySelector(`[data-doc-select="${idx}"]`);
      poblarSelectParticipanteDocencia(sel, filasDocencia[idx]);
    });
  });

  cont.querySelectorAll("[data-doc-select]").forEach((sel) => {
    sel.addEventListener("change", (e) => {
      filasDocencia[Number(e.currentTarget.dataset.docSelect)].efectivoId = e.currentTarget.value;
    });
  });

  cont.querySelectorAll("[data-doc-chk]").forEach((chk) => {
    chk.addEventListener("change", (e) => {
      const [idx, campo] = e.currentTarget.dataset.docChk.split(":");
      filasDocencia[Number(idx)][campo] = e.currentTarget.checked;
    });
  });

  cont.querySelectorAll("[data-doc-quitar]").forEach((btn) => {
    btn.addEventListener("click", () => {
      filasDocencia.splice(Number(btn.dataset.docQuitar), 1);
      renderizarFilasDocencia();
    });
  });
}

function renderizarDocencia() {
  const selDoc = document.getElementById("doc-instructor");
  const cont = document.getElementById("lista-docencia");
  if (selDoc) {
    const prev = selDoc.value;
    selDoc.innerHTML = estado.personal.length
      ? estado.personal.map((e, i) => `<option value="${i}">${escaparHtml(e.nombre)} (${escaparHtml(e.rango)})</option>`).join("")
      : `<option value="">Sin efectivos</option>`;
    if (prev && estado.personal[Number(prev)]) selDoc.value = prev;
  }
  renderizarFilasDocencia();
  if (!cont) return;

  const puedeRevisar = puedeRevisarDocencia(obtenerRangoEfectivo());
  cont.innerHTML = estado.docencia.length
    ? estado.docencia
        .map(
          (d, i) => `
            <article class="item-card ${d.estado === "pendiente" ? "aviso-vacante" : ""}">
              <div class="item-header">
                <strong>${escaparHtml(d.instructorNombre)} — ${escaparHtml(d.tema)}</strong>
                <span class="${d.estado === "aprobada" ? "badge-ok" : "badge-pendiente"}">
                  ${d.estado === "aprobada" ? `Aprobada (${d.meritoAprobado})` : `Pendiente (sug. ${d.meritoSugerido})`}
                </span>
              </div>
              <p class="subtexto">Participantes: ${d.participantes.length} · Acta: ${escaparHtml(d.acta || "s/n")} · ${escaparHtml(d.fecha)}</p>
              ${
                d.estado === "pendiente" && puedeRevisar
                  ? `<div class="item-acciones"><button type="button" class="btn-dorado" data-doc-aprobar="${i}">Revisar y aprobar</button></div>`
                  : d.revisadoPor
                    ? `<p class="subtexto">Revisado por: ${escaparHtml(d.revisadoPor)}</p>`
                    : ""
              }
            </article>
          `
        )
        .join("")
    : `<p class="subtexto">Sin informes todavía.</p>`;

  cont.querySelectorAll("[data-doc-aprobar]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const rangoActual = obtenerRangoEfectivo();
      if (!puedeRevisarDocencia(rangoActual)) return;
      const doc = estado.docencia[Number(btn.dataset.docAprobar)];
      if (!doc || doc.estado === "aprobada") return;
      const raw = window.prompt(`Mérito a aprobar (máx. ${MAX_MERITO_DOCENCIA_APROBADA}):`, String(doc.meritoSugerido));
      if (raw === null) return;
      const aprobado = Math.max(0, Math.min(MAX_MERITO_DOCENCIA_APROBADA, Math.round(Number(raw) || 0)));
      doc.estado = "aprobada";
      doc.meritoAprobado = aprobado;
      doc.revisadoPor = rangoActual;

      const afectados = [];
      const inst =
        (doc.instructorId && estado.personal.find((p) => p.id === doc.instructorId)) ||
        estado.personal.find((p) => normalizarClave(p.nombre) === normalizarClave(doc.instructorNombre));
      if (inst) {
        inst.merito += aprobado;
        inst.historial.unshift({
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          fecha: new Date().toLocaleDateString("es-AR"),
          detalle: `Docencia "${doc.tema}": +${aprobado}`
        });
        afectados.push(inst);
      }
      doc.participantes.forEach((part) => {
        const ef =
          estado.personal.find((p) => p.id === part.efectivoId) ||
          estado.personal.find((p) => normalizarClave(p.nombre) === normalizarClave(part.nombre));
        if (!ef) return;
        normalizarContadoresDiarios(ef);
        if (ef.entrenosHoy >= MAX_ENTRENAMIENTOS_DIA) return;
        const pts = (part.asis ? 5 : 0) + (part.cond ? 5 : 0) + (part.ejec ? 10 : 0) + (part.fe && ef.esFE ? 15 : 0);
        ef.entrenosHoy += 1;
        ef.entrenamientosRealizados += 1;
        ef.merito += pts;
        ef.historial.unshift({
          id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          fecha: new Date().toLocaleDateString("es-AR"),
          detalle: `Informe "${doc.tema}": +${pts}`
        });
        afectados.push(ef);
      });

      registrarAuditoria("DOCENCIA_APROBADA", `${doc.instructorNombre} +${aprobado} (${doc.tema}).`);
      await guardarEstado(true, false, afectados);
      renderizarTodo();
    });
  });
}

function renderizarLicencias() {
  const sel = document.getElementById("lic-efectivo");
  const cont = document.getElementById("lista-licencias");
  if (sel) {
    const prev = sel.value;
    sel.innerHTML = estado.personal.length
      ? estado.personal.map((e, i) => `<option value="${i}">${escaparHtml(e.nombre)} (${escaparHtml(e.rango)})</option>`).join("")
      : `<option value="">Sin efectivos</option>`;
    if (prev && estado.personal[Number(prev)]) sel.value = prev;
  }
  if (!cont) return;

  const ahora = Date.now();
  const filas = [];
  estado.personal.forEach((ef, efIdx) =>
    ef.licencias.forEach((lic, licIdx) => filas.push({ efIdx, licIdx, ef, lic }))
  );

  cont.innerHTML = filas.length
    ? filas
        .map(
          ({ efIdx, licIdx, ef, lic }) => `
            <article class="item-card ${lic.activa ? "aviso-vacante" : ""}">
              <div class="item-header">
                <strong>${escaparHtml(ef.nombre)} — ${escaparHtml(lic.motivo)}</strong>
                <span class="${lic.activa ? "badge-pendiente" : "badge-ok"}">${lic.activa ? formatearRestante(lic.venceEn - ahora) : "Finalizada"}</span>
              </div>
              <p class="subtexto">Acta: ${escaparHtml(lic.acta || "s/n")} · Renovaciones: ${lic.renovaciones}</p>
              <div class="item-acciones">
                <button type="button" class="btn-editar" data-renovar-lic="${efIdx}:${licIdx}">Renovar días</button>
              </div>
            </article>
          `
        )
        .join("")
    : `<p class="subtexto">Sin licencias registradas.</p>`;

  cont.querySelectorAll("[data-renovar-lic]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!tienePermisoMandoLocal(obtenerRangoEfectivo())) return window.alert("Requiere Discord vinculado y Teniente+.");
      const [efIdx, licIdx] = btn.dataset.renovarLic.split(":").map(Number);
      const ef = estado.personal[efIdx];
      const lic = ef && ef.licencias[licIdx];
      if (!ef || !lic) return;
      const raw = window.prompt(`Días adicionales para ${ef.nombre}:`, "7");
      if (raw === null) return;
      const dias = Math.max(1, Math.min(90, Math.round(Number(raw) || 7)));
      lic.venceEn = Math.max(Date.now(), lic.venceEn) + dias * MS_DIA;
      lic.activa = true;
      lic.renovaciones += 1;
      ef.estado = `Licencia (${lic.motivo})`;
      registrarAuditoria("LICENCIA_RENOVADA", `${ef.nombre} +${dias}d.`);
      await guardarEstado(true, false, [ef]);
      renderizarTodo();
    });
  });
}

function renderizarLegajo() {
  const sel = document.getElementById("legajo-efectivo");
  const cont = document.getElementById("contenido-legajo");
  if (!sel || !cont) return;

  const prev = sel.value;
  sel.innerHTML = estado.personal.length
    ? estado.personal.map((e, i) => `<option value="${i}">${escaparHtml(e.nombre)} (${escaparHtml(e.rango)})</option>`).join("")
    : `<option value="">Sin efectivos</option>`;
  if (prev && estado.personal[Number(prev)]) sel.value = prev;

  const ef = estado.personal[Number(sel.value) || 0];
  if (!ef) {
    cont.innerHTML = `<p class="subtexto">No hay fichas cargadas en el legajo.</p>`;
    return;
  }

  const u = obtenerUsuarioActual();
  const puedePrivado = puedeVerPanelPrivado(u, ef);
  const puedeSancionar = tienePermisoMandoLocal(obtenerRangoEfectivo());

  const tabPriv = document.querySelector('[data-vista-legajo="privado"]');
  const tabSanc = document.querySelector('[data-vista-legajo="sanciones"]');
  const tabBand = document.getElementById("tab-bandeja");
  const formSanc = document.getElementById("form-sancion");

  if (tabPriv) tabPriv.hidden = !puedePrivado;
  if (tabSanc) tabSanc.hidden = !puedePrivado;
  if (tabBand) {
    tabBand.hidden = !puedePrivado;
    const noLeidas = ef.notificaciones.filter((n) => !n.leida).length;
    tabBand.textContent = `Bandeja (${noLeidas})`;
  }
  if (formSanc) formSanc.hidden = !puedeSancionar;

  if (!puedePrivado && estado.vistaLegajo !== "publico") {
    estado.vistaLegajo = "publico";
  }

  document.querySelectorAll(".subtab-btn").forEach((b) => {
    b.classList.toggle("activo", b.dataset.vistaLegajo === estado.vistaLegajo);
  });

  const infoRango = obtenerInfoRango(ef.rango);
  const respHtml = infoRango.responsabilidades
    .map((item) => `<span class="perfil-curso-chip">${escaparHtml(item)}</span>`)
    .join("");

  if (estado.vistaLegajo === "publico") {
    const cursosHtml = ef.cursosAprobados.length
      ? ef.cursosAprobados.map((c) => `<span class="perfil-curso-chip">${escaparHtml(c)}</span>`).join("")
      : `<span class="perfil-registro-meta">Sin cursos acreditados todavía.</span>`;
    cont.innerHTML = `
      <article class="perfil-ficha ${ef.esFE ? "perfil-ficha-fe" : ""}">
        <div class="perfil-cabecera">
          <h3 class="perfil-nombre">${escaparHtml(ef.nombre)}</h3>
          <p class="perfil-sub">${escaparHtml(ef.rango)} · ${escaparHtml(infoRango.funcion)}</p>
          <div class="perfil-badges">
            ${ef.esFE ? `<span class="badge-fe">Título: Fuerzas Especiales</span>` : `<span class="badge-pendiente">General</span>`}
            <span class="badge-ok">${escaparHtml(ef.rango)}</span>
            <span class="badge-pendiente">${escaparHtml(ef.cargo)}</span>
          </div>
        </div>
        <div class="perfil-grilla">
          <div class="perfil-dato"><span class="perfil-dato-label">Estado operativo</span><span class="perfil-dato-valor">${escaparHtml(ef.estado)}</span></div>
          <div class="perfil-dato"><span class="perfil-dato-label">Cargo</span><span class="perfil-dato-valor">${escaparHtml(ef.cargo)}</span></div>
          <div class="perfil-dato"><span class="perfil-dato-label">Nick Harekat 2</span><span class="perfil-dato-valor">${escaparHtml(ef.nickJuego || "Sin asignar")}</span></div>
          <div class="perfil-dato"><span class="perfil-dato-label">Apodo / Usuario Discord</span><span class="perfil-dato-valor">${escaparHtml(ef.discordTag || ef.nombre)}${ef.usernameDiscord ? ` (@${escaparHtml(ef.usernameDiscord)})` : ""}</span></div>
        </div>
        <div class="perfil-cursos-box"><span class="perfil-dato-label">Responsabilidades</span><p class="perfil-registro-meta">${escaparHtml(infoRango.autoridad)}</p><div class="perfil-cursos-lista">${respHtml}</div></div>
        <div class="perfil-cursos-box"><span class="perfil-dato-label">Cursos aprobados</span><div class="perfil-cursos-lista">${cursosHtml}</div></div>
      </article>
    `;
  } else if (!puedePrivado) {
    cont.innerHTML = `<p class="aviso-error">Acceso restringido: solo el propietario con Discord vinculado, Comandante o General.</p>`;
  } else if (estado.vistaLegajo === "privado") {
    const pupilo = estado.personal.find((p) => p.id === ef.pupiloId);
    const techo = techoMeritoParaRango(ef.rango);
    const pct = Math.min(100, Math.round((ef.merito / techo) * 100));
    const histHtml = ef.historial.length
      ? ef.historial
          .map(
            (h) =>
              `<div class="perfil-registro-card"><span class="perfil-registro-texto">${escaparHtml(h.detalle)}</span><span class="perfil-registro-meta">${escaparHtml(h.fecha)}</span></div>`
          )
          .join("")
      : `<div class="perfil-registro-card"><span class="perfil-registro-meta">Sin movimientos.</span></div>`;
    cont.innerHTML = `
      <article class="perfil-ficha ${ef.esFE ? "perfil-ficha-fe" : ""}">
        <div class="perfil-cabecera">
          <h3 class="perfil-nombre">${escaparHtml(ef.nombre)} — Mérito</h3>
          <p class="perfil-sub">${escaparHtml(ef.rango)} · Techo: ${techo} (${pct}%)</p>
          <div class="perfil-badges"><span class="badge-ok">Acumulado: ${ef.merito} pts</span></div>
        </div>
        <div class="perfil-grilla">
          <div class="perfil-dato"><span class="perfil-dato-label">Mérito</span><span class="perfil-dato-valor">${ef.merito} / ${techo}</span></div>
          <div class="perfil-dato"><span class="perfil-dato-label">Nivel</span><span class="perfil-dato-valor">Nv. ${ef.nivelJuego}</span></div>
          <div class="perfil-dato"><span class="perfil-dato-label">Entrenos</span><span class="perfil-dato-valor">${ef.entrenamientosRealizados}</span></div>
          <div class="perfil-dato"><span class="perfil-dato-label">Pupilo</span><span class="perfil-dato-valor">${escaparHtml(pupilo ? pupilo.nombre : "Ninguno")}</span></div>
        </div>
        <div class="perfil-cursos-box"><span class="perfil-dato-label">Historial</span><div class="perfil-lista-grande">${histHtml}</div></div>
      </article>
    `;
  } else if (estado.vistaLegajo === "sanciones") {
    const ahora = Date.now();
    const listaHtml = ef.sanciones.length
      ? ef.sanciones
          .map(
            (s) => `
              <div class="perfil-registro-card">
                <div class="item-header"><span class="badge-sancion">${escaparHtml(s.tipo)}</span><span class="perfil-registro-meta">${escaparHtml(s.fecha)} · Acta: ${escaparHtml(s.acta || "s/n")}</span></div>
                <p class="perfil-registro-texto">${escaparHtml(s.motivo)}</p>
                <p class="perfil-registro-meta">-${s.descuentoMerito} mérito · ${escaparHtml(s.emisor)}${s.venceEn ? ` · ${formatearRestante(s.venceEn - ahora)}` : ""}</p>
              </div>
            `
          )
          .join("")
      : `<div class="perfil-registro-card"><span class="perfil-registro-meta">Sin sanciones.</span></div>`;
    cont.innerHTML = `<article class="perfil-ficha perfil-ficha-sancion"><div class="perfil-cabecera"><h3 class="perfil-nombre">${escaparHtml(ef.nombre)} — Sanciones</h3></div><div class="perfil-lista-grande">${listaHtml}</div></article>`;
  } else {
    const avisosHtml = ef.notificaciones.length
      ? ef.notificaciones
          .map(
            (n, i) => `
              <div class="perfil-registro-card ${n.tipo === "vacante_fe" ? "aviso-vacante" : ""}">
                <div class="item-header"><strong class="perfil-registro-texto">${escaparHtml(n.titulo)}</strong><span class="${n.leida ? "badge-ok" : "badge-pendiente"}">${n.leida ? "Leída" : "Nueva"}</span></div>
                <p class="perfil-registro-texto">${escaparHtml(n.mensaje)}</p>
                <div class="item-acciones">
                  <button type="button" class="btn-editar" data-notif-leer="${i}">Marcar leída</button>
                  ${
                    n.tipo === "vacante_fe" && n.estadoPostulacion === "pendiente"
                      ? `<button type="button" class="btn-dorado" data-notif-aceptar-fe="${i}">Ingresar a FE</button>`
                      : ""
                  }
                </div>
              </div>
            `
          )
          .join("")
      : `<div class="perfil-registro-card"><span class="perfil-registro-meta">Sin avisos.</span></div>`;
    cont.innerHTML = `<article class="perfil-ficha ${ef.esFE ? "perfil-ficha-fe" : ""}"><div class="perfil-cabecera"><h3 class="perfil-nombre">${escaparHtml(ef.nombre)} — Bandeja</h3></div><div class="perfil-lista-grande">${avisosHtml}</div></article>`;
    cont.querySelectorAll("[data-notif-leer]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        ef.notificaciones[Number(btn.dataset.notifLeer)].leida = true;
        await guardarEstado(true, false, [ef]);
        renderizarTodo();
      });
    });
    cont.querySelectorAll("[data-notif-aceptar-fe]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        if (!tieneSesionActiva()) return window.alert("Vinculá tu Discord primero.");
        const n = ef.notificaciones[Number(btn.dataset.notifAceptarFe)];
        if (!n) return;
        ef.esFE = true;
        n.leida = true;
        n.estadoPostulacion = "aceptada";
        registrarAuditoria("FE_ALTA", `${ef.nombre} aceptó FE.`);
        await guardarEstado(true, false, [ef]);
        renderizarTodo();
      });
    });
  }
}

function renderizarReglamentoAyuda() {
  const cont = document.getElementById("lista-reglamento-rangos");
  if (!cont) return;
  cont.innerHTML = estado.escalaRangos
    .map(
      (r, i) => `
        <article class="item-card">
          <div class="item-header"><strong>${i + 1}. ${escaparHtml(r.nombre)}</strong><span class="badge-ok">${escaparHtml(r.funcion)}</span></div>
          <p class="subtexto">${escaparHtml(r.autoridad)}</p>
          <ul class="datos-rapidos">${r.responsabilidades.map((item) => `<li>• ${escaparHtml(item)}</li>`).join("")}</ul>
        </article>
      `
    )
    .join("");
}

function renderizarAdministracion() {
  const selSesion = document.getElementById("sesion-rango-prueba");
  const selRangoNivel = document.getElementById("admin-rango-nivel");
  const inpNivelMin = document.getElementById("admin-nivel-min");
  const auditoriaFe = document.getElementById("auditoria-fe");
  const listaAud = document.getElementById("lista-auditoria");

  if (selSesion) {
    selSesion.innerHTML = estado.escalaRangos.map((r) => `<option value="${r.nombre}">${escaparHtml(r.nombre)}</option>`).join("");
    selSesion.value = obtenerRangoEfectivo();
    selSesion.disabled = true;
  }
  if (selRangoNivel) {
    const prev = selRangoNivel.value;
    selRangoNivel.innerHTML = estado.escalaRangos
      .map((r) => `<option value="${r.nombre}">${escaparHtml(r.nombre)} (${r.nivelMin ?? "Libre"})</option>`)
      .join("");
    if (prev && indiceRango(prev) !== -1) selRangoNivel.value = prev;
    const actual = estado.escalaRangos[indiceRango(selRangoNivel.value)];
    if (inpNivelMin && actual) inpNivelMin.value = actual.nivelMin === null ? "" : String(actual.nivelMin);
  }
  if (auditoriaFe) {
    const titulares = estado.personal.filter((p) => p.esFE);
    const elegibles = estado.personal.filter((p) => !p.esFE && RANGOS_FE_MIN.has(p.rango) && p.nivelJuego >= 40);
    auditoriaFe.innerHTML = `
      <article class="item-card item-card-fe"><strong>Titulares FE (${titulares.length})</strong><p class="subtexto">${escaparHtml(titulares.map((t) => t.nombre).join(", ") || "Ninguno")}</p></article>
      <article class="item-card aviso-vacante"><strong>Elegibles FE (${elegibles.length})</strong><p class="subtexto">${escaparHtml(elegibles.map((e) => e.nombre).join(", ") || "Ninguno")}</p></article>
    `;
  }
  if (listaAud) {
    listaAud.innerHTML = estado.auditoria.length
      ? estado.auditoria
          .slice(0, 30)
          .map(
            (l) => `
              <article class="item-card">
                <div class="item-header"><strong>${escaparHtml(l.accion)}</strong><span class="subtexto">${escaparHtml(l.fecha)}</span></div>
                <p>${escaparHtml(l.detalle)}</p>
                <p class="subtexto">Por: ${escaparHtml(l.actor)}</p>
              </article>
            `
          )
          .join("")
      : `<p class="subtexto">Sin movimientos auditados.</p>`;
  }
}

function limpiarFormulario(form, defaults = {}) {
  if (!form) return;
  form.reset();
  Object.entries(defaults).forEach(([id, valor]) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.type === "checkbox") {
      el.checked = Boolean(valor);
    } else {
      el.value = String(valor);
    }
  });
}

// Eventos
document.getElementById("buscar-personal")?.addEventListener("input", renderizarPersonal);
document.getElementById("filtro-fe")?.addEventListener("change", renderizarPersonal);
document.getElementById("acreditar-efectivo")?.addEventListener("change", renderizarCursos);

const formPersonal = document.getElementById("form-personal");
formPersonal?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!tienePermisoMandoLocal(obtenerRangoEfectivo())) {
    window.alert("Solo mandos con Discord vinculado pueden dar de alta personal.");
    return;
  }
  const nombre = document.getElementById("personal-nombre").value.trim();
  const discordTag = document.getElementById("personal-discord").value.trim();
  const aviso = document.getElementById("aviso-personal");
  if (!nombre) return;

  const nombreClave = normalizarClave(nombre);
  const discordClave = normalizarClave(discordTag);
  if (estado.personal.some((p) => normalizarClave(p.nombre) === nombreClave)) {
    if (aviso) aviso.textContent = `Ya existe un efectivo registrado como "${nombre}".`;
    return;
  }
  if (discordClave && estado.personal.some((p) => p.discordTag && normalizarClave(p.discordTag) === discordClave)) {
    if (aviso) aviso.textContent = `Ese vínculo de Discord ("${discordTag}") ya está asignado a otro efectivo.`;
    return;
  }

  const nickJuego = document.getElementById("personal-nick").value.trim();
  const nivelJuego = Math.max(1, Math.min(100, Number(document.getElementById("personal-nivel").value) || 1));
  const merito = Math.max(0, Math.round(Number(document.getElementById("personal-merito").value) || 0));
  const rango = document.getElementById("personal-rango").value;
  const cargo = derivarCargoPorRango(rango);
  const estadoTxt = document.getElementById("personal-estado").value.trim() || "Activo";
  const quiereFE = document.getElementById("personal-fe").checked;
  const excFE = document.getElementById("personal-excepcion-fe").checked;

  let esFE = false;
  if (quiereFE) {
    const val = validarFuerzasEspeciales(rango, nivelJuego, excFE);
    if (!val.ok) {
      if (aviso) aviso.textContent = `No entra a FE: ${val.motivo}.`;
      return;
    }
    esFE = true;
  }
  if (aviso) aviso.textContent = "";

  const nuevo = {
    id: `p-${Date.now()}`,
    nombre,
    nickJuego,
    discordTag: discordTag || nombre,
    usernameDiscord: "",
    discordId: "",
    nivelJuego,
    cargo,
    rango,
    division: "General",
    estado: estadoTxt,
    esFE,
    excepcionFE: excFE,
    merito,
    entrenamientosRealizados: excFE ? 1 : 0,
    altaEn: Date.now(),
    claveDiaEntreno: claveHoy(),
    entrenosHoy: 0,
    claveDiaCurso: claveHoy(),
    cursosHoy: 0,
    pupiloId: "",
    recomendacion: "Sin recomendar",
    instructorRec: "",
    cursosAprobados: [],
    historial: merito
      ? [
          {
            id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            fecha: new Date().toLocaleDateString("es-AR"),
            detalle: `Alta con ${merito} mérito.`
          }
        ]
      : [],
    sanciones: [],
    licencias: [],
    notificaciones: []
  };
  sincronizarVacanteFE(nuevo);
  estado.personal.unshift(nuevo);
  reconstruirMapaDesdePersonal();
  registrarAuditoria("ALTA", `${nombre} (${rango} · ${cargo}) dado de alta.`);
  await guardarEstado(true, false, [nuevo]);
  renderizarTodo();
  limpiarFormulario(formPersonal, {
    "personal-nivel": 1,
    "personal-merito": 0,
    "personal-estado": "Activo",
    "personal-fe": false,
    "personal-excepcion-fe": false
  });
});

const formCurso = document.getElementById("form-curso");
formCurso?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!tienePermisoMandoLocal(obtenerRangoEfectivo())) return window.alert("Requiere Discord vinculado y Teniente+.");
  const titulo = document.getElementById("curso-titulo").value.trim();
  const nivel = document.getElementById("curso-nivel").value.trim();
  const categoria = document.getElementById("curso-categoria").value === "Fuerzas Especiales" ? "Fuerzas Especiales" : "General";
  const bono = Math.max(1, Math.min(500, Math.round(Number(document.getElementById("curso-bono").value) || 35)));
  if (!titulo || !nivel) return;
  estado.cursos.unshift({ titulo, nivel, categoria, bono });
  registrarAuditoria("CURSO", `Creado "${titulo}" (+${bono}).`);
  await guardarEstado();
  renderizarTodo();
  limpiarFormulario(formCurso, {
    "curso-categoria": "General",
    "curso-bono": 35
  });
});

const formAcreditar = document.getElementById("form-acreditar-curso");
formAcreditar?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const usuario = obtenerUsuarioActual();
  const ef = estado.personal[Number(document.getElementById("acreditar-efectivo").value)];
  const cu = estado.cursos[Number(document.getElementById("acreditar-curso").value)];
  if (!ef || !cu) return;

  const permiso = puedeAcreditarCursos(usuario, ef);
  if (!permiso.ok) {
    window.alert(permiso.motivo);
    return;
  }

  normalizarContadoresDiarios(ef);
  if (ef.cursosHoy >= MAX_CURSOS_DIA) {
    window.alert(`Límite diario de ${MAX_CURSOS_DIA} curso alcanzado.`);
    return;
  }
  ef.cursosHoy += 1;
  ef.merito += cu.bono;
  ef.cursosAprobados.push(`${cu.titulo} (${cu.categoria})`);
  ef.historial.unshift({
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    fecha: new Date().toLocaleDateString("es-AR"),
    detalle: `Curso ${cu.titulo} (+${cu.bono}) por ${usuario.apodo}`
  });
  registrarAuditoria("CURSO_APROBADO", `${usuario.apodo} acreditó ${cu.titulo} a ${ef.nombre} (+${cu.bono}).`);
  await guardarEstado(true, false, [ef]);
  renderizarTodo();
});

document.getElementById("prog-efectivo")?.addEventListener("change", renderizarProgresion);
document.getElementById("ascenso-excepcion")?.addEventListener("change", renderizarProgresion);
document.getElementById("ascenso-pupilo")?.addEventListener("change", async (e) => {
  if (!tienePermisoMandoLocal(obtenerRangoEfectivo())) return;
  const ef = estado.personal[Number(document.getElementById("prog-efectivo").value)];
  if (!ef) return;
  ef.pupiloId = e.currentTarget.value;
  await guardarEstado(true, false, [ef]);
  renderizarProgresion();
});
document.getElementById("btn-guardar-rec")?.addEventListener("click", async () => {
  if (!tieneSesionActiva()) return window.alert("Vinculá tu Discord primero.");
  const ef = estado.personal[Number(document.getElementById("prog-efectivo").value)];
  if (!ef) return;
  ef.recomendacion = document.getElementById("prog-recomendacion").value;
  ef.instructorRec = document.getElementById("prog-instructor-nombre").value.trim();
  registrarAuditoria("RECOMENDACION", `${ef.nombre}: ${ef.recomendacion}.`);
  await guardarEstado(true, false, [ef]);
  renderizarProgresion();
});
document.getElementById("btn-ascender")?.addEventListener("click", async () => {
  if (!tienePermisoMandoLocal(obtenerRangoEfectivo())) return window.alert("Requiere Discord vinculado y Teniente+.");
  const ef = estado.personal[Number(document.getElementById("prog-efectivo").value)];
  const exc = document.getElementById("ascenso-excepcion").checked;
  if (!ef) return;
  const evalAsc = evaluarAscenso(ef, exc);
  if (!evalAsc.puede || !evalAsc.siguiente) return;
  const ant = ef.rango;
  ef.rango = evalAsc.siguiente.nombre;
  ef.cargo = derivarCargoPorRango(ef.rango);
  ef.recomendacion = "Sin recomendar";
  ef.notificaciones.unshift({
    id: `notif-${Date.now()}`,
    tipo: "ascenso",
    titulo: `Ascenso: ${ef.rango}`,
    mensaje: `Subiste de ${ant} a ${ef.rango}.`,
    fecha: new Date().toLocaleDateString("es-AR"),
    leida: false,
    estadoPostulacion: "aceptada"
  });
  sincronizarVacanteFE(ef);
  registrarAuditoria("ASCENSO", `${ef.nombre}: ${ant} → ${ef.rango}.`);
  await guardarEstado(true, false, [ef]);
  renderizarTodo();
});

document.getElementById("btn-agregar-participante")?.addEventListener("click", () => {
  if (filasDocencia.length >= MAX_PARTICIPANTES_SALA) return;
  filasDocencia.push({ filtro: "", efectivoId: "", asis: true, cond: true, ejec: true, fe: false });
  renderizarFilasDocencia();
});

const formDocencia = document.getElementById("form-docencia");
formDocencia?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!tieneSesionActiva()) return window.alert("Vinculá tu Discord para cargar informes.");
  const inst = estado.personal[Number(document.getElementById("doc-instructor").value)];
  const tema = document.getElementById("doc-tema").value.trim();
  const acta = document.getElementById("doc-acta").value.trim();
  if (!inst || !tema) return;
  const selects = document.getElementById("doc-participantes-lista")?.querySelectorAll("[data-doc-select]") || [];
  const participantes = filasDocencia.map((fila, i) => {
    const ef = estado.personal.find((p) => p.id === (selects[i]?.value || fila.efectivoId)) || estado.personal[0];
    return {
      efectivoId: ef ? ef.id : "",
      nombre: ef ? ef.nombre : "Sin asignar",
      asis: fila.asis,
      cond: fila.cond,
      ejec: fila.ejec,
      fe: fila.fe
    };
  });
  estado.docencia.unshift({
    id: `doc-${Date.now()}`,
    instructorId: inst.id,
    instructorNombre: inst.nombre,
    tema,
    acta,
    fecha: new Date().toLocaleDateString("es-AR"),
    estado: "pendiente",
    participantes,
    meritoSugerido: Math.min(MAX_MERITO_DOCENCIA_APROBADA, 30 + Math.min(20, participantes.length * 2)),
    meritoAprobado: null,
    revisadoPor: null
  });
  registrarAuditoria("DOCENCIA_CARGADA", `${inst.nombre} cargó "${tema}".`);
  filasDocencia = [{ filtro: "", efectivoId: "", asis: true, cond: true, ejec: true, fe: false }];
  await guardarEstado();
  renderizarTodo();
  limpiarFormulario(formDocencia);
});

const formLicencia = document.getElementById("form-licencia");
formLicencia?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!tienePermisoMandoLocal(obtenerRangoEfectivo())) return window.alert("Requiere Discord vinculado y Teniente+.");
  const ef = estado.personal[Number(document.getElementById("lic-efectivo").value)];
  const motivo = document.getElementById("lic-motivo").value;
  const dias = Math.max(1, Math.min(90, Math.round(Number(document.getElementById("lic-dias").value) || 7)));
  const acta = document.getElementById("lic-acta").value.trim();
  if (!ef) return;
  const ahora = Date.now();
  ef.licencias.unshift({
    id: `lic-${Date.now()}`,
    motivo,
    acta,
    inicioEn: ahora,
    venceEn: ahora + dias * MS_DIA,
    renovaciones: 0,
    activa: true
  });
  ef.estado = `Licencia (${motivo})`;
  registrarAuditoria("LICENCIA_ALTA", `${ef.nombre} ${dias}d.`);
  await guardarEstado(true, false, [ef]);
  renderizarTodo();
  limpiarFormulario(formLicencia, { "lic-dias": 7 });
});

document.querySelectorAll(".subtab-btn").forEach((b) => {
  b.addEventListener("click", async () => {
    const vista = b.dataset.vistaLegajo;
    const ef = estado.personal[Number(document.getElementById("legajo-efectivo")?.value) || 0];
    if (vista !== "publico" && !puedeVerPanelPrivado(obtenerUsuarioActual(), ef)) {
      window.alert("Solo el propietario con Discord vinculado, Comandante o General pueden ver esta pestaña.");
      return;
    }
    if (["publico", "privado", "sanciones", "bandeja"].includes(vista)) {
      estado.vistaLegajo = vista;
      await guardarEstado(false);
      renderizarLegajo();
    }
  });
});
document.getElementById("legajo-efectivo")?.addEventListener("change", renderizarLegajo);

const formSancion = document.getElementById("form-sancion");
formSancion?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const rangoActual = obtenerRangoEfectivo();
  if (!tienePermisoMandoLocal(rangoActual)) {
    window.alert("Solo Teniente o superior con Discord vinculado.");
    return;
  }
  const ef = estado.personal[Number(document.getElementById("legajo-efectivo").value)];
  if (!ef) return;
  const tipo = document.getElementById("sancion-tipo").value;
  const descuento = Math.max(0, Math.round(Number(document.getElementById("sancion-merito").value) || 0));
  const dias = Math.max(0, Math.min(90, Math.round(Number(document.getElementById("sancion-dias").value) || 0)));
  const acta = document.getElementById("sancion-acta").value.trim();
  const motivo = document.getElementById("sancion-motivo").value.trim();
  const emisor = document.getElementById("sancion-emisor").value.trim() || "Mando";
  if (!motivo) return;
  if (tipo === "Expulsión" && !puedeDarBajaLocal(rangoActual)) {
    window.alert("Solo Comandante y General.");
    return;
  }
  const ahora = Date.now();
  const venceEn = tipo === "Suspensión" && dias > 0 ? ahora + dias * MS_DIA : null;
  ef.merito = Math.max(0, ef.merito - descuento);
  if (venceEn) ef.estado = `Suspendido (${dias}d)`;
  if (tipo === "Expulsión") ef.estado = "Expulsado";
  ef.sanciones.unshift({
    id: `san-${Date.now()}`,
    tipo,
    motivo,
    acta,
    emisor,
    fecha: new Date().toLocaleDateString("es-AR"),
    descuentoMerito: descuento,
    venceEn
  });
  ef.notificaciones.unshift({
    id: `notif-${Date.now()}`,
    tipo: "sancion",
    titulo: `Sanción: ${tipo}`,
    mensaje: `Acta ${acta || "s/n"} · ${motivo}`,
    fecha: new Date().toLocaleDateString("es-AR"),
    leida: false,
    estadoPostulacion: "pendiente"
  });
  registrarAuditoria("SANCION", `${tipo} a ${ef.nombre} (-${descuento}).`);
  estado.vistaLegajo = "sanciones";
  await guardarEstado(true, false, [ef]);
  renderizarTodo();
  limpiarFormulario(formSancion, { "sancion-merito": 0, "sancion-dias": 0 });
});

document.getElementById("btn-guardar-nivel-rango")?.addEventListener("click", async () => {
  if (!tienePermisoMandoLocal(obtenerRangoEfectivo())) return window.alert("Requiere Discord vinculado y Teniente+.");
  const rango = document.getElementById("admin-rango-nivel").value;
  const raw = document.getElementById("admin-nivel-min").value.trim();
  const idx = indiceRango(rango);
  if (idx === -1) return;
  estado.escalaRangos[idx].nivelMin = raw === "" ? null : Math.max(1, Math.min(100, Math.round(Number(raw) || 1)));
  registrarAuditoria("ESCALA", `${rango}: nivelMin = ${estado.escalaRangos[idx].nivelMin ?? "Libre"}.`);
  await guardarEstado();
  renderizarTodo();
});

const areaJson = document.getElementById("json-backup-area");
document.getElementById("btn-exportar-json")?.addEventListener("click", () => {
  if (areaJson) areaJson.value = JSON.stringify(estado, null, 2);
});
document.getElementById("btn-importar-json")?.addEventListener("click", async () => {
  if (!puedeDarBajaLocal(obtenerRangoEfectivo())) return window.alert("Solo Comandante y General.");
  if (!areaJson) return;
  try {
    const parsed = JSON.parse(areaJson.value);
    if (!Array.isArray(parsed.personal)) throw new Error("JSON inválido");
    const normalizado = normalizarEstadoObjeto(parsed);
    Object.assign(estado, normalizado);
    deduplicarPersonal();
    await guardarEstado(true, true, estado.personal);
    renderizarTodo();
  } catch {
    window.alert("El JSON pegado no es válido.");
  }
});

document.getElementById("btn-restablecer")?.addEventListener("click", async () => {
  if (!puedeDarBajaLocal(obtenerRangoEfectivo())) return window.alert("Solo Comandante y General.");
  desarmarAcciones();
  localStorage.removeItem(CLAVE_ESTADO);
  localStorage.removeItem(CLAVE_VINCULO_DISCORD);
  Object.assign(estado, clonarEstadoInicial());
  reconstruirMapaDesdePersonal();
  await guardarEstado(true, true, []);
  filasDocencia = [{ filtro: "", efectivoId: "", asis: true, cond: true, ejec: true, fe: false }];
  activarSeccion("inicio");
  renderizarTodo();
});

function renderizarTodo() {
  deduplicarPersonal();
  estado.personal.forEach((ef) => {
    sincronizarCronometros(ef);
    sincronizarVacanteFE(ef);
  });
  renderizarMenuDrawer(seccionActual);
  renderizarInicio();
  renderizarPersonal();
  renderizarCursos();
  renderizarProgresion();
  renderizarDocencia();
  renderizarLicencias();
  renderizarLegajo();
  renderizarReglamentoAyuda();
  renderizarAdministracion();
}

async function inicializarApp() {
  renderizarTodo();
  await cargarEstadoDesdeSupabase();
  await verificarSesionSupabaseDiscord();
  suscribirRealtimeEstado();
  renderizarTodo();
}

inicializarApp();