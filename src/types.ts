export interface Paciente {
  id: string;
  nombre: string;
  especie: 'canino' | 'felino';
  raza?: string;
  color?: string;
  edad?: number;
  fechaNacimiento?: string;
  peso?: number;
  sexo?: string;
  estadoReproductivo?: 'esterilizado' | 'sin esterilizar';
  condicionCorporal?: string;
  origen?: string;
  fotoUrl?: string;
  estado: 'ACTIVO' | 'INACTIVO' | 'FALLECIDO';
  tutorId: string;
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export interface IntegranteFamilia {
  nombre: string;
  edad?: number;
  profesion?: string;
  horario?: string;
}

export interface Tutor {
  id: string;
  nombre: string;
  rut: string;
  email?: string;
  telefono?: string;
  direccion?: string;
  integrantesFamilia?: IntegranteFamilia[];
  estado: 'ACTIVO' | 'INACTIVO';
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export type TipoFicha = 'EVALUACION_INICIAL' | 'SEGUIMIENTO' | 'INFORME_ETOLOGICO' | 'RECETA';

export interface FichaClinica {
  id: string;
  tipo: TipoFicha;
  pacienteId: string;
  tutorId: string;
  fechaCreacion: string;
  contenido: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export type CategoriaEvento = 'Profesional' | 'Personal';
export type EstadoCita = 'PROGRAMADA' | 'CONFIRMADA' | 'REALIZADA' | 'CANCELADA';
export type Repeticion = 'ninguna' | 'diaria' | 'semanal' | 'mensual' | 'anual';

export interface Recordatorio {
  tipo: 'whatsapp' | 'email';
  minutosAntes: number;
}

export interface EventoCalendario {
  id: string;
  titulo: string;
  fechaInicio: string;
  fechaFin: string;
  todoElDia: boolean;
  tipo: string;
  color: string;
  categoria: CategoriaEvento;
  pacienteId?: string;
  tutorId?: string;
  notas?: string;
  repeticion: Repeticion;
  estado: EstadoCita;
  recordatorios: Recordatorio[];
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export interface VeterinariaDerivadora {
  id: string;
  nombre: string;
  direccion?: string;
  telefono?: string;
  contacto?: string;
  fechaConvenio: string;
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export interface Derivacion {
  id: string;
  veterinariaId: string;
  pacienteId?: string;
  tipo: 'CONTACTO' | 'CONSULTA';
  motivo: string;
  fechaDerivacion: string;
  puntosOtorgados: number;
  expirationDate?: string;
  used?: boolean;
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export interface Recompensa {
  id: string;
  veterinariaId: string;
  tipo: 'CHARLA_GRATUITA';
  fechaOtorgada: string;
  canjeada: boolean;
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export type MetodoPago = 'efectivo' | 'transferencia' | 'debito' | 'credito';

export interface Pago {
  id: string;
  pacienteId: string;
  tutorId: string;
  monto: number;
  metodo: MetodoPago;
  fecha: string;
  comprobanteUrl?: string;
  esCredito: boolean;
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export interface CajaDiaria {
  id: string;
  fecha: string;
  montoInicial: number;
  montoFinal?: number;
  estado: 'ABIERTA' | 'CERRADA';
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export interface PlantillaNotificacion {
  id: string;
  nombre: string;
  cuerpo: string;
  tipo: 'whatsapp' | 'email';
  createdAt?: string;
  updatedAt?: string;
  version?: number;
}

export interface EnvioNotificacion {
  id: string;
  plantillaId: string;
  destinatario: string;
  datos: Record<string, string>;
  estado: 'PENDIENTE' | 'ENVIADO' | 'ERROR';
  fechaEnvio?: string;
  createdAt?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  nextToken?: string;
  total?: number;
}

export interface AuthContextType {
  isLogged: boolean;
  user: any;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}