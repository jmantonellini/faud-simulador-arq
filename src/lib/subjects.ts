// Plan de Estudios 2026 - Arquitectura (FAUD - UNC)
//
// Fuentes:
// - Estructura curricular: ANEXO I IF-2026-00662846-UNC-CPC#FAUD (Tabla 1)
// - Correlatividades: IF-2026-00897980-UNC-SA#FAUD
// - Equivalencias con el Plan TO 2007 (oldName): IF-2026-00816556-UNC-SA#FAUD (Anexo, Tabla 1)

export type Status = 'normal' | 'regular' | 'approved';
export type RequiredStatus = 'regular' | 'approved';
export type Regimen = 'SEMESTRAL' | 'ANUAL' | 'BIMESTRAL' | 'MENSUAL';

export interface Requirement {
	subjectId: number;
	requiredStatus: RequiredStatus;
}

/**
 * Correlatividades que no se pueden expresar como una lista de materias.
 * - minInYear: al menos `count` materias del año `year` en `requiredStatus`
 *   (sin contar la propia materia ni las que ya figuran como correlativas directas).
 * - allInYears: todas las materias de los años indicados en `requiredStatus`.
 * - allOthers: todas las demás materias de la carrera en `requiredStatus`.
 */
export type Rule =
	| { type: 'minInYear'; year: number; count: number; requiredStatus: RequiredStatus }
	| { type: 'allInYears'; years: number[]; requiredStatus: RequiredStatus }
	| { type: 'allOthers'; requiredStatus: RequiredStatus };

export type Subject = {
	id: number;
	year: number;
	/** 1 o 2. Sin semestre = anual. */
	semester?: 1 | 2;
	/** Materias que pueden cursarse en 4º ó 5º año (1º ó 2º semestre). */
	flexible?: boolean;
	name: string;
	/** Asignatura equivalente del Plan TO 2007. */
	oldName?: string;
	regimen: Regimen;
	horas_lectivas: number;
	horas_IP: number;
	horas_TA: number;
	horas_TT: number;
	creditos: number;
	requiredToEnroll: Requirement[];
	requiredToApprove: Requirement[];
	enrollRules?: Rule[];
	approveRules?: Rule[];
};

const R = (subjectId: number): Requirement => ({ subjectId, requiredStatus: 'regular' });
const A = (subjectId: number): Requirement => ({ subjectId, requiredStatus: 'approved' });

// IDs (se mantienen los del JSON "Plan 2026 - Arquitectura V3" para compatibilidad)
export const ID = {
	CIENCIAS_BASICAS: 1,
	INTRO_CULTURA: 2,
	RECURSOS_GRAFICOS: 3,
	INTRO_PROYECTO: 4,
	INTRO_MORFOLOGIA: 5,
	INTRO_TECNOLOGIA: 6,
	REPRESENTACION_DIGITAL: 7,
	PROYECTO_I: 8,
	MORFOLOGIA_ARQ: 9,
	PROYECTO_II: 12,
	MORFOLOGIA_URBANA: 13,
	CONSTRUCCIONES_TRAD: 14,
	FUNDAMENTOS_HISTORICOS: 15,
	TALLER_INSTRUMENTAL: 16,
	INTERIOR_REHABILITACION: 17,
	ESTRUCTURAL_ALTURA: 18,
	INSTALACIONES_COMPLEJAS: 19,
	PROYECTO_III: 20,
	PROYECTO_URBANISTICO: 21,
	CONSTRUCCIONES_EVOL: 22,
	HISTORIA_MODERNA: 23,
	URBANISTICO_TERRITORIAL: 24,
	INSTALACIONES_AVANZADAS: 25,
	ESTRUCTURAL_GRANDES_LUCES: 26,
	PROYECTO_IV: 27,
	TOPOGRAFIA: 28,
	PAISAJE: 29,
	CONSTRUCCIONES_AVANZADAS: 30,
	HISTORIA_AMERICA_LATINA: 31,
	TALLER_PREPROFESIONAL: 32,
	GESTION_PRODUCCION: 33,
	SEGURIDAD_HIGIENE: 34,
	TEORIA_INVESTIGACION: 35,
	TRABAJO_FINAL: 36,
	OPTATIVA_I: 37,
	PPS: 38,
	OPTATIVA_II: 39,
	INSTALACIONES_BASICAS: 40,
	DISENO_ESTRUCTURAL: 41
} as const;

const S = ID;

export const subjects: Subject[] = [
	// ───────────── PRIMER AÑO ─────────────
	{
		id: S.CIENCIAS_BASICAS,
		year: 1,
		semester: 1,
		name: 'CIENCIAS BÁSICAS ORIENTADAS',
		oldName: 'MATEMÁTICAS I y FÍSICA',
		regimen: 'SEMESTRAL',
		horas_lectivas: 4,
		horas_IP: 60,
		horas_TA: 90,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [],
		requiredToApprove: []
	},
	{
		id: S.INTRO_CULTURA,
		year: 1,
		semester: 1,
		name: 'INTRODUCCIÓN A LA CULTURA ARQUITECTÓNICA Y URBANA',
		oldName: 'INTRODUCCIÓN A LA HISTORIA',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [],
		requiredToApprove: []
	},
	{
		id: S.RECURSOS_GRAFICOS,
		year: 1,
		semester: 1,
		name: 'RECURSOS GRÁFICOS',
		oldName: 'SISTEMAS GRÁFICOS DE EXPRESIÓN',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [],
		requiredToApprove: []
	},
	{
		id: S.INTRO_PROYECTO,
		year: 1,
		semester: 1,
		name: 'INTRODUCCIÓN AL PROYECTO ARQUITECTÓNICO',
		oldName: 'ARQUITECTURA I',
		regimen: 'BIMESTRAL',
		horas_lectivas: 5,
		horas_IP: 50,
		horas_TA: 100,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [],
		requiredToApprove: []
	},
	{
		id: S.INTRO_MORFOLOGIA,
		year: 1,
		semester: 2,
		name: 'INTRODUCCIÓN A LA MORFOLOGÍA',
		oldName: 'MORFOLOGÍA I',
		regimen: 'SEMESTRAL',
		horas_lectivas: 4,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [R(S.RECURSOS_GRAFICOS)],
		requiredToApprove: [R(S.RECURSOS_GRAFICOS)]
	},
	{
		id: S.INTRO_TECNOLOGIA,
		year: 1,
		semester: 2,
		name: 'INTRODUCCIÓN A LA TECNOLOGÍA',
		oldName: 'INTRODUCCIÓN A LA TECNOLOGÍA',
		regimen: 'SEMESTRAL',
		horas_lectivas: 4,
		horas_IP: 75,
		horas_TA: 100,
		horas_TT: 175,
		creditos: 7,
		requiredToEnroll: [R(S.CIENCIAS_BASICAS)],
		requiredToApprove: [R(S.CIENCIAS_BASICAS), R(S.RECURSOS_GRAFICOS)]
	},
	{
		id: S.REPRESENTACION_DIGITAL,
		year: 1,
		semester: 2,
		name: 'RECURSOS DE REPRESENTACIÓN DIGITAL',
		oldName: 'INFORMÁTICA',
		regimen: 'SEMESTRAL',
		horas_lectivas: 4,
		horas_IP: 75,
		horas_TA: 100,
		horas_TT: 175,
		creditos: 7,
		requiredToEnroll: [R(S.RECURSOS_GRAFICOS)],
		requiredToApprove: [A(S.RECURSOS_GRAFICOS)]
	},
	{
		id: S.PROYECTO_I,
		year: 1,
		name: 'PROYECTO ARQUITECTÓNICO I',
		oldName: 'ARQUITECTURA I',
		regimen: 'ANUAL',
		horas_lectivas: 8,
		horas_IP: 170,
		horas_TA: 230,
		horas_TT: 400,
		creditos: 16,
		requiredToEnroll: [R(S.INTRO_PROYECTO)],
		requiredToApprove: [A(S.INTRO_PROYECTO)]
	},

	// ───────────── SEGUNDO AÑO ─────────────
	{
		id: S.MORFOLOGIA_ARQ,
		year: 2,
		semester: 1,
		name: 'MORFOLOGÍA ARQUITECTÓNICA',
		oldName: 'MORFOLOGÍA II',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [A(S.INTRO_PROYECTO), R(S.INTRO_MORFOLOGIA), A(S.RECURSOS_GRAFICOS)],
		requiredToApprove: [A(S.INTRO_PROYECTO), A(S.INTRO_MORFOLOGIA), A(S.RECURSOS_GRAFICOS)]
	},
	{
		id: S.INSTALACIONES_BASICAS,
		year: 2,
		semester: 1,
		name: 'INSTALACIONES BÁSICAS',
		oldName: 'INSTALACIONES I',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [R(S.INTRO_TECNOLOGIA), A(S.INTRO_PROYECTO)],
		requiredToApprove: [A(S.INTRO_TECNOLOGIA), A(S.INTRO_PROYECTO)]
	},
	{
		id: S.DISENO_ESTRUCTURAL,
		year: 2,
		semester: 1,
		name: 'DISEÑO ESTRUCTURAL',
		oldName: 'ESTRUCTURAS I',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 100,
		horas_TT: 175,
		creditos: 7,
		requiredToEnroll: [R(S.INTRO_TECNOLOGIA), A(S.INTRO_PROYECTO)],
		requiredToApprove: [A(S.INTRO_TECNOLOGIA), A(S.INTRO_PROYECTO), A(S.CIENCIAS_BASICAS)]
	},
	{
		id: S.MORFOLOGIA_URBANA,
		year: 2,
		semester: 2,
		name: 'MORFOLOGÍA URBANA',
		oldName: 'MORFOLOGÍA III',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [R(S.MORFOLOGIA_ARQ), A(S.PROYECTO_I), R(S.REPRESENTACION_DIGITAL)],
		requiredToApprove: [A(S.MORFOLOGIA_ARQ), A(S.PROYECTO_I), R(S.REPRESENTACION_DIGITAL)]
	},
	{
		id: S.CONSTRUCCIONES_TRAD,
		year: 2,
		semester: 2,
		name: 'CONSTRUCCIONES TRADICIONALES',
		oldName: 'CONSTRUCCIONES I',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 100,
		horas_TT: 175,
		creditos: 7,
		requiredToEnroll: [
			R(S.INTRO_TECNOLOGIA),
			A(S.RECURSOS_GRAFICOS),
			A(S.PROYECTO_I),
			R(S.DISENO_ESTRUCTURAL)
		],
		requiredToApprove: [
			A(S.INTRO_TECNOLOGIA),
			A(S.RECURSOS_GRAFICOS),
			A(S.PROYECTO_I),
			R(S.DISENO_ESTRUCTURAL)
		]
	},
	{
		id: S.FUNDAMENTOS_HISTORICOS,
		year: 2,
		semester: 2,
		name: 'FUNDAMENTOS HISTÓRICOS DE LA ARQUITECTURA MODERNA',
		oldName: 'HISTORIA I',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [R(S.INTRO_CULTURA), A(S.RECURSOS_GRAFICOS)],
		requiredToApprove: [A(S.INTRO_CULTURA), A(S.RECURSOS_GRAFICOS)]
	},
	{
		id: S.TALLER_INSTRUMENTAL,
		year: 2,
		semester: 2,
		name: 'TALLER DE TRANSFERENCIA CICLO INSTRUMENTAL',
		regimen: 'MENSUAL',
		horas_lectivas: 8,
		horas_IP: 25,
		horas_TA: 50,
		horas_TT: 75,
		creditos: 3,
		requiredToEnroll: [
			A(S.RECURSOS_GRAFICOS),
			A(S.PROYECTO_I),
			A(S.INTRO_MORFOLOGIA),
			R(S.INTRO_CULTURA),
			R(S.INTRO_TECNOLOGIA)
		],
		requiredToApprove: [
			A(S.RECURSOS_GRAFICOS),
			A(S.PROYECTO_I),
			A(S.INTRO_MORFOLOGIA),
			R(S.INTRO_CULTURA),
			R(S.INTRO_TECNOLOGIA)
		]
	},
	{
		id: S.PROYECTO_II,
		year: 2,
		name: 'PROYECTO ARQUITECTÓNICO II',
		oldName: 'ARQUITECTURA II',
		regimen: 'ANUAL',
		horas_lectivas: 8,
		horas_IP: 215,
		horas_TA: 260,
		horas_TT: 475,
		creditos: 19,
		requiredToEnroll: [
			A(S.PROYECTO_I),
			A(S.RECURSOS_GRAFICOS),
			R(S.REPRESENTACION_DIGITAL),
			R(S.INTRO_TECNOLOGIA)
		],
		requiredToApprove: [
			A(S.PROYECTO_I),
			A(S.RECURSOS_GRAFICOS),
			R(S.REPRESENTACION_DIGITAL),
			R(S.INTRO_TECNOLOGIA)
		]
	},

	// ───────────── TERCER AÑO ─────────────
	{
		id: S.INTERIOR_REHABILITACION,
		year: 3,
		semester: 1,
		name: 'ARQUITECTURA DE INTERIOR Y REHABILITACIÓN',
		oldName: 'EQUIPAMIENTO',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [
			A(S.PROYECTO_II),
			R(S.CONSTRUCCIONES_TRAD),
			R(S.REPRESENTACION_DIGITAL)
		],
		requiredToApprove: [
			A(S.PROYECTO_II),
			R(S.CONSTRUCCIONES_TRAD),
			R(S.REPRESENTACION_DIGITAL)
		]
	},
	{
		id: S.INSTALACIONES_COMPLEJAS,
		year: 3,
		semester: 1,
		name: 'INSTALACIONES COMPLEJAS',
		oldName: 'INSTALACIONES II',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [R(S.INSTALACIONES_BASICAS), A(S.PROYECTO_I)],
		requiredToApprove: [A(S.INSTALACIONES_BASICAS), A(S.PROYECTO_I)]
	},
	{
		id: S.ESTRUCTURAL_ALTURA,
		year: 3,
		semester: 1,
		name: 'DISEÑO ESTRUCTURAL PARA EDIFICIOS EN ALTURA',
		oldName: 'ESTRUCTURAS II',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 100,
		horas_TT: 175,
		creditos: 7,
		requiredToEnroll: [R(S.DISENO_ESTRUCTURAL), A(S.PROYECTO_II)],
		requiredToApprove: [A(S.DISENO_ESTRUCTURAL), A(S.PROYECTO_II)]
	},
	{
		id: S.HISTORIA_MODERNA,
		year: 3,
		semester: 2,
		name: 'HISTORIA DE LA ARQUITECTURA MODERNA Y CONTEMPORÁNEA',
		oldName: 'HISTORIA II',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [R(S.FUNDAMENTOS_HISTORICOS)],
		requiredToApprove: [A(S.FUNDAMENTOS_HISTORICOS)]
	},
	{
		id: S.CONSTRUCCIONES_EVOL,
		year: 3,
		semester: 2,
		name: 'CONSTRUCCIONES EVOLUCIONADAS',
		oldName: 'CONSTRUCCIONES II',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 100,
		horas_TT: 175,
		creditos: 7,
		requiredToEnroll: [
			R(S.CONSTRUCCIONES_TRAD),
			A(S.PROYECTO_II),
			R(S.REPRESENTACION_DIGITAL),
			R(S.ESTRUCTURAL_ALTURA)
		],
		requiredToApprove: [
			A(S.CONSTRUCCIONES_TRAD),
			A(S.PROYECTO_II),
			A(S.REPRESENTACION_DIGITAL),
			R(S.ESTRUCTURAL_ALTURA)
		]
	},
	{
		id: S.PROYECTO_URBANISTICO,
		year: 3,
		semester: 2,
		name: 'PROYECTO URBANÍSTICO',
		oldName: 'URBANISMO I',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 150,
		horas_TT: 225,
		creditos: 9,
		requiredToEnroll: [A(S.MORFOLOGIA_URBANA), A(S.PROYECTO_II)],
		requiredToApprove: [A(S.MORFOLOGIA_URBANA), A(S.PROYECTO_II)]
	},
	{
		id: S.PROYECTO_III,
		year: 3,
		name: 'PROYECTO ARQUITECTÓNICO III',
		oldName: 'ARQUITECTURA III',
		regimen: 'ANUAL',
		horas_lectivas: 8,
		horas_IP: 270,
		horas_TA: 205,
		horas_TT: 475,
		creditos: 19,
		requiredToEnroll: [
			A(S.PROYECTO_II),
			R(S.CONSTRUCCIONES_TRAD),
			R(S.REPRESENTACION_DIGITAL)
		],
		requiredToApprove: [
			A(S.PROYECTO_II),
			R(S.CONSTRUCCIONES_TRAD),
			A(S.REPRESENTACION_DIGITAL)
		]
	},

	// ───────────── CUARTO AÑO ─────────────
	{
		id: S.URBANISTICO_TERRITORIAL,
		year: 4,
		semester: 1,
		name: 'PROYECTO URBANÍSTICO Y TERRITORIAL',
		oldName: 'URBANISMO II',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 100,
		horas_TT: 175,
		creditos: 7,
		requiredToEnroll: [A(S.PROYECTO_URBANISTICO), A(S.PROYECTO_III)],
		requiredToApprove: [A(S.PROYECTO_URBANISTICO), A(S.PROYECTO_III)]
	},
	{
		id: S.INSTALACIONES_AVANZADAS,
		year: 4,
		semester: 1,
		name: 'INSTALACIONES AVANZADAS',
		oldName: 'INSTALACIONES III',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 50,
		horas_TT: 125,
		creditos: 5,
		requiredToEnroll: [R(S.INSTALACIONES_COMPLEJAS), A(S.PROYECTO_II)],
		requiredToApprove: [A(S.INSTALACIONES_COMPLEJAS), A(S.PROYECTO_II)]
	},
	{
		id: S.ESTRUCTURAL_GRANDES_LUCES,
		year: 4,
		semester: 1,
		name: 'DISEÑO ESTRUCTURAL DE GRANDES LUCES',
		oldName: 'ESTRUCTURAS IV',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 100,
		horas_TT: 175,
		creditos: 7,
		requiredToEnroll: [R(S.ESTRUCTURAL_ALTURA), A(S.PROYECTO_II)],
		requiredToApprove: [A(S.ESTRUCTURAL_ALTURA), A(S.PROYECTO_II)]
	},
	{
		id: S.HISTORIA_AMERICA_LATINA,
		year: 4,
		semester: 2,
		name: 'HISTORIA DE LA ARQUITECTURA EN AMÉRICA LATINA',
		oldName: 'HISTORIA III',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [R(S.HISTORIA_MODERNA)],
		requiredToApprove: [A(S.HISTORIA_MODERNA)]
	},
	{
		id: S.CONSTRUCCIONES_AVANZADAS,
		year: 4,
		semester: 2,
		name: 'CONSTRUCCIONES AVANZADAS',
		oldName: 'CONSTRUCCIONES III',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 100,
		horas_TT: 175,
		creditos: 7,
		requiredToEnroll: [
			R(S.CONSTRUCCIONES_EVOL),
			A(S.PROYECTO_III),
			R(S.ESTRUCTURAL_GRANDES_LUCES)
		],
		requiredToApprove: [
			A(S.CONSTRUCCIONES_EVOL),
			A(S.PROYECTO_III),
			R(S.ESTRUCTURAL_GRANDES_LUCES)
		]
	},
	{
		id: S.PAISAJE,
		year: 4,
		semester: 2,
		name: 'PROYECTO ARQUITECTÓNICO DEL PAISAJE',
		oldName: 'ARQUITECTURA PAISAJISTA',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [A(S.PROYECTO_III), A(S.MORFOLOGIA_URBANA)],
		requiredToApprove: [A(S.PROYECTO_III), A(S.MORFOLOGIA_URBANA)]
	},
	{
		id: S.TALLER_PREPROFESIONAL,
		year: 4,
		semester: 2,
		name: 'TALLER DE TRANSFERENCIA CICLO PRE PROFESIONAL',
		regimen: 'MENSUAL',
		horas_lectivas: 8,
		horas_IP: 25,
		horas_TA: 50,
		horas_TT: 75,
		creditos: 3,
		requiredToEnroll: [
			A(S.PROYECTO_II),
			R(S.FUNDAMENTOS_HISTORICOS),
			A(S.INSTALACIONES_BASICAS),
			A(S.DISENO_ESTRUCTURAL),
			A(S.CONSTRUCCIONES_TRAD),
			A(S.REPRESENTACION_DIGITAL)
		],
		requiredToApprove: [
			A(S.PROYECTO_II),
			R(S.FUNDAMENTOS_HISTORICOS),
			A(S.INSTALACIONES_BASICAS),
			A(S.DISENO_ESTRUCTURAL),
			A(S.CONSTRUCCIONES_TRAD),
			A(S.REPRESENTACION_DIGITAL)
		]
	},
	{
		id: S.PROYECTO_IV,
		year: 4,
		name: 'PROYECTO ARQUITECTÓNICO IV',
		oldName: 'ARQUITECTURA IV',
		regimen: 'ANUAL',
		horas_lectivas: 8,
		horas_IP: 240,
		horas_TA: 235,
		horas_TT: 475,
		creditos: 19,
		requiredToEnroll: [
			A(S.PROYECTO_III),
			R(S.CONSTRUCCIONES_EVOL),
			A(S.INSTALACIONES_BASICAS),
			A(S.DISENO_ESTRUCTURAL),
			R(S.FUNDAMENTOS_HISTORICOS)
		],
		requiredToApprove: [
			A(S.PROYECTO_III),
			R(S.CONSTRUCCIONES_EVOL),
			A(S.INSTALACIONES_BASICAS),
			A(S.DISENO_ESTRUCTURAL),
			R(S.FUNDAMENTOS_HISTORICOS)
		]
	},

	// ───────────── QUINTO AÑO ─────────────
	{
		id: S.GESTION_PRODUCCION,
		year: 5,
		semester: 1,
		name: 'GESTIÓN DE LA PRODUCCIÓN',
		oldName: 'PRODUCCIÓN Y GESTIÓN',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 125,
		horas_TT: 200,
		creditos: 8,
		requiredToEnroll: [A(S.PROYECTO_IV), R(S.CONSTRUCCIONES_AVANZADAS)],
		requiredToApprove: [A(S.PROYECTO_IV), R(S.CONSTRUCCIONES_AVANZADAS)]
	},
	{
		id: S.SEGURIDAD_HIGIENE,
		year: 5,
		semester: 1,
		name: 'SEGURIDAD E HIGIENE EDILICIA Y EN OBRAS',
		oldName: 'ELECTIVA - PREVENCIÓN Y CONTROL DE RIESGOS',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [R(S.CONSTRUCCIONES_AVANZADAS)],
		requiredToApprove: [R(S.CONSTRUCCIONES_AVANZADAS)]
	},
	{
		id: S.TEORIA_INVESTIGACION,
		year: 5,
		semester: 1,
		name: 'TEORÍA E INVESTIGACIÓN PROYECTUAL',
		oldName: 'TEORÍA Y MÉTODOS',
		regimen: 'SEMESTRAL',
		horas_lectivas: 5,
		horas_IP: 75,
		horas_TA: 75,
		horas_TT: 150,
		creditos: 6,
		requiredToEnroll: [
			A(S.PROYECTO_IV),
			R(S.HISTORIA_MODERNA),
			R(S.HISTORIA_AMERICA_LATINA)
		],
		requiredToApprove: [
			A(S.PROYECTO_IV),
			R(S.HISTORIA_MODERNA),
			R(S.HISTORIA_AMERICA_LATINA)
		]
	},
	{
		id: S.OPTATIVA_I,
		year: 5,
		semester: 1,
		flexible: true,
		name: 'OPTATIVA ORIENTADA I',
		oldName: 'ELECTIVA I',
		regimen: 'SEMESTRAL',
		horas_lectivas: 3,
		horas_IP: 45,
		horas_TA: 30,
		horas_TT: 75,
		creditos: 3,
		requiredToEnroll: [A(S.PROYECTO_III)],
		requiredToApprove: [A(S.PROYECTO_III)],
		enrollRules: [{ type: 'minInYear', year: 3, count: 5, requiredStatus: 'regular' }],
		approveRules: [{ type: 'minInYear', year: 3, count: 5, requiredStatus: 'regular' }]
	},
	{
		id: S.TOPOGRAFIA,
		year: 5,
		semester: 1,
		flexible: true,
		name: 'TOPOGRAFÍA APLICADA',
		oldName: 'TOPOGRAFÍA',
		regimen: 'BIMESTRAL',
		horas_lectivas: 4,
		horas_IP: 25,
		horas_TA: 25,
		horas_TT: 50,
		creditos: 2,
		requiredToEnroll: [A(S.PROYECTO_III)],
		requiredToApprove: [A(S.PROYECTO_III)]
	},
	{
		id: S.OPTATIVA_II,
		year: 5,
		semester: 2,
		flexible: true,
		name: 'OPTATIVA ORIENTADA II',
		regimen: 'SEMESTRAL',
		horas_lectivas: 3,
		horas_IP: 45,
		horas_TA: 30,
		horas_TT: 75,
		creditos: 3,
		requiredToEnroll: [A(S.PROYECTO_IV)],
		requiredToApprove: [A(S.PROYECTO_IV)],
		enrollRules: [{ type: 'minInYear', year: 4, count: 5, requiredStatus: 'regular' }],
		approveRules: [{ type: 'minInYear', year: 4, count: 5, requiredStatus: 'regular' }]
	},
	{
		id: S.PPS,
		year: 5,
		semester: 2,
		flexible: true,
		name: 'PRÁCTICA PROFESIONAL SUPERVISADA',
		oldName: 'PRÁCTICA PROFESIONAL ASISTIDA',
		regimen: 'SEMESTRAL',
		horas_lectivas: 8,
		horas_IP: 120,
		horas_TA: 80,
		horas_TT: 200,
		creditos: 8,
		requiredToEnroll: [],
		requiredToApprove: [],
		enrollRules: [{ type: 'allInYears', years: [1, 2, 3], requiredStatus: 'approved' }],
		approveRules: [{ type: 'allInYears', years: [1, 2, 3], requiredStatus: 'approved' }]
	},
	{
		id: S.TRABAJO_FINAL,
		year: 5,
		name: 'TRABAJO FINAL DE CARRERA ORIENTADO',
		oldName: 'ARQUITECTURA V',
		regimen: 'ANUAL',
		horas_lectivas: 10,
		horas_IP: 270,
		horas_TA: 330,
		horas_TT: 600,
		creditos: 24,
		requiredToEnroll: [
			A(S.PROYECTO_IV),
			A(S.INTERIOR_REHABILITACION),
			A(S.URBANISTICO_TERRITORIAL),
			A(S.PAISAJE)
		],
		requiredToApprove: [],
		enrollRules: [{ type: 'minInYear', year: 4, count: 2, requiredStatus: 'regular' }],
		approveRules: [{ type: 'allOthers', requiredStatus: 'approved' }]
	}
];

export const YEARS = [1, 2, 3, 4, 5] as const;

export type PlanName = 2026 | 2007;

export const defaultPlans: Record<number, PlanName> = { 1: 2026, 2: 2026, 3: 2026, 4: 2026, 5: 2026 };

export const defaultStatuses = (): Record<number, Status> =>
	Object.fromEntries(subjects.map((s) => [s.id, 'normal'])) as Record<number, Status>;

// ───────── Flexibilización de correlatividades para la transición ─────────
// IF-2026-00897980-UNC-SA#FAUD, "Flexibilización de correlatividades para la transición".
// Mientras está vigente (hasta el 31 de diciembre de `until`), reemplaza las
// correlatividades indicadas de la materia. Cuando vence, el simulador vuelve
// solo al régimen definitivo: no hace falta tocar el código.

export type TransitionOverride = {
	subjectId: number;
	/** Último año (inclusive) en que rige la flexibilización. */
	until: number;
	requiredToEnroll?: Requirement[];
	requiredToApprove?: Requirement[];
	enrollRules?: Rule[];
	approveRules?: Rule[];
	/** Aclaración que se muestra al usuario. */
	note?: string;
};

export const transitionOverrides: TransitionOverride[] = [
	// En 2027 y 2028, para cursar y aprobar en SEGUNDO año
	{
		subjectId: S.MORFOLOGIA_URBANA,
		until: 2028,
		requiredToEnroll: [R(S.MORFOLOGIA_ARQ), A(S.PROYECTO_I)],
		requiredToApprove: [A(S.MORFOLOGIA_ARQ), A(S.PROYECTO_I)]
	},
	{
		subjectId: S.PROYECTO_II,
		until: 2028,
		requiredToEnroll: [A(S.PROYECTO_I), A(S.RECURSOS_GRAFICOS), R(S.INTRO_TECNOLOGIA)],
		requiredToApprove: [A(S.PROYECTO_I), A(S.RECURSOS_GRAFICOS), R(S.INTRO_TECNOLOGIA)]
	},
	// En 2028 y 2029, para cursar y aprobar en TERCER año
	{
		subjectId: S.INTERIOR_REHABILITACION,
		until: 2029,
		requiredToEnroll: [A(S.PROYECTO_II), R(S.CONSTRUCCIONES_TRAD)],
		requiredToApprove: [A(S.PROYECTO_II), R(S.CONSTRUCCIONES_TRAD)]
	},
	{
		subjectId: S.CONSTRUCCIONES_EVOL,
		until: 2029,
		requiredToEnroll: [R(S.CONSTRUCCIONES_TRAD), A(S.PROYECTO_II)],
		requiredToApprove: [A(S.CONSTRUCCIONES_TRAD), A(S.PROYECTO_II)]
	},
	{
		subjectId: S.PROYECTO_III,
		until: 2029,
		requiredToEnroll: [A(S.PROYECTO_II), R(S.CONSTRUCCIONES_TRAD)],
		requiredToApprove: [A(S.PROYECTO_II), R(S.CONSTRUCCIONES_TRAD)]
	},
	// En 2028 y 2029, para cursar en QUINTO año
	{
		subjectId: S.TRABAJO_FINAL,
		until: 2029,
		requiredToEnroll: [A(S.PROYECTO_IV), A(S.PAISAJE), A(S.PROYECTO_URBANISTICO)],
		enrollRules: [{ type: 'minInYear', year: 5, count: 3, requiredStatus: 'regular' }],
		note: 'Topografía Aplicada, Diseño Estructural de Grandes Luces y Arquitectura de Interior y Rehabilitación se pueden cursar en paralelo.'
	}
];

/** Año que usa el simulador. Se puede forzar con ?anio=2030 en la URL para probar. */
export function currentYear(): number {
	if (typeof window !== 'undefined') {
		const forced = Number(new URLSearchParams(window.location.search).get('anio'));
		if (Number.isInteger(forced) && forced > 2000) return forced;
	}
	return new Date().getFullYear();
}

export function activeTransitionOverrides(year = currentYear()): Map<number, TransitionOverride> {
	return new Map(transitionOverrides.filter((o) => year <= o.until).map((o) => [o.subjectId, o]));
}
