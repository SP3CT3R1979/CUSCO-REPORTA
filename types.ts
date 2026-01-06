
export enum Distrito {
  CUSCO = 'Cusco (Cercado)',
  WANCHAQ = 'Wanchaq',
  SANTIAGO = 'Santiago',
  SAN_SEBASTIAN = 'San Sebastián',
  SAN_JERONIMO = 'San Jerónimo',
  POROY = 'Poroy',
  SAYLLA = 'Saylla',
  SAN_PEDRO = 'San Pedro'
}

export enum Categoria {
  INFRAESTRUCTURA = 'Infraestructura Vial',
  LIMPIEZA = 'Limpieza Pública',
  SEGURIDAD = 'Seguridad Ciudadana',
  ALUMBRADO = 'Alumbrado Público',
  PARQUES = 'Parques y Jardines',
  AGUA = 'Agua y Desagüe',
  OTROS = 'Otros'
}

export enum Severidad {
  BAJA = 'Baja',
  MEDIA = 'Media',
  ALTA = 'Alta',
  CRITICA = 'Crítica'
}

export enum EstadoIncidencia {
  PENDIENTE = 'Pendiente',
  EN_PROCESO = 'En Proceso',
  RESUELTO = 'Resuelto',
  RECHAZADO = 'Rechazado'
}

export enum UserRole {
  CIUDADANO = 'ciudadano',
  AUTORIDAD = 'autoridad',
  ADMIN = 'admin'
}

export interface User {
  id: string;
  nombre: string;
  email: string;
  password?: string; // Campo añadido para seguridad
  role: UserRole;
  distrito?: Distrito; // Para autoridades
}

export interface Comentario {
  id: string;
  autorId: string;
  autorNombre: string;
  texto: string;
  fecha: string;
}

export interface AnalisisIA {
  tituloSugerido: string;
  categoria: Categoria;
  severidad: Severidad;
  resumen: string;
  recomendacion: string;
}

export interface Incidencia {
  id: string;
  codigo: string; 
  usuarioId: string;
  titulo: string;
  descripcion: string;
  distrito: Distrito;
  categoria: Categoria;
  severidad: Severidad;
  imagen?: string; 
  fecha: string;
  ultimaActualizacion: string;
  estado: EstadoIncidencia;
  ubicacion?: {
    lat: number;
    lon: number;
  };
  analisisIA?: AnalisisIA;
  comentarios?: Comentario[];
}
