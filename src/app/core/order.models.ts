import { Status } from './models';
export interface History { id:string; tipoEvento:'CADASTRO'|'ALTERACAO_STATUS'|'ALTERACAO_PREVISAO'|'CANCELAMENTO'; usuario:{id:string;nome:string}; statusAnterior:Status|null; statusNovo:Status; previsaoAnterior:string|null; previsaoNova:string|null; motivo:string|null; criadoEm:string }
export interface OrderSummary {id:string;numeroRequisicao:string;nomeCliente:string;status:Status;previsaoEntrega:string|null;atualizadoEm:string;versao:number}
export interface Order extends OrderSummary {telefoneCliente:string;codigoAcompanhamento:string;criadoPor:{id:string;nome:string};criadoEm:string;historico:History[]}
export interface Page<T> {content:T[];page:number;size:number;totalElements:number;totalPages:number}
export interface NewOrder {numeroRequisicao:string;nomeCliente:string;telefoneCliente:string;previsaoEntrega:string|null}
export interface PublicOrder {codigoAcompanhamento:string;status:Status;previsaoEntrega:string|null;ultimaAtualizacao:string;etapas:{status:Status;concluida:boolean;situacao:'CONCLUIDA'|'ATUAL'|'ULTRAPASSADA_SEM_REGISTRO'|'PENDENTE'}[];itens?:{numero:string;codigoAcompanhamento:string}[]}
