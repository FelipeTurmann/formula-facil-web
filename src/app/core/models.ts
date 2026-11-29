export type Role = 'ADMIN' | 'FARMACEUTICO';
export interface User { id: string; nome: string; email: string; perfil: Role; ativo: boolean }
export interface LoginResponse { accessToken: string; tokenType: string; expiresIn: number; usuario: User }
export interface ApiError { status: number; code: string; message: string; fieldErrors: {field: string; message: string}[] }
export type Status = 'REGISTRADO' | 'EM_PREPARACAO' | 'EM_CONFERENCIA' | 'PRONTO' | 'ENTREGUE' | 'CANCELADO';
export const OPERATIONAL: Status[] = ['REGISTRADO','EM_PREPARACAO','EM_CONFERENCIA','PRONTO','ENTREGUE'];
export const STATUS_LABEL: Record<Status, string> = {REGISTRADO:'Registrado',EM_PREPARACAO:'Em preparação',EM_CONFERENCIA:'Em conferência',PRONTO:'Pronto',ENTREGUE:'Entregue',CANCELADO:'Cancelado'};
export const STATUSES = Object.keys(STATUS_LABEL) as Status[];
export function terminal(status: Status): boolean { return status === 'ENTREGUE' || status === 'CANCELADO'; }
export function advances(status: Status): Status[] { return terminal(status) ? [] : OPERATIONAL.slice(OPERATIONAL.indexOf(status) + 1); }
export function canCancel(status: Status, role?: Role): boolean { return !!role && !terminal(status) && (status === 'REGISTRADO' || role === 'ADMIN'); }
