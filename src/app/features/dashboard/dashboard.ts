import { PharmacyTime } from '../../shared/pharmacy-time';
import {Component,inject,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {MatButtonModule} from '@angular/material/button';
import {forkJoin,finalize} from 'rxjs';
import {OrderApi} from '../../core/services/order-api';
import {OrderSummary} from '../../core/order.models';
import {Status,STATUSES,STATUS_LABEL} from '../../core/models';
import {ErrorMessage,Loading,StatusChip,errorMessage} from '../../shared/ui';
@Component({selector:'ff-dashboard',imports:[PharmacyTime,DatePipe,RouterLink,MatButtonModule,ErrorMessage,Loading,StatusChip],template:`
<div class="page-heading"><div><span class="eyebrow">VISÃO GERAL</span><h1>Dashboard</h1><p class="muted">Cada pedido, cada etapa. Tudo em um só lugar.</p></div><a mat-flat-button routerLink="/admin/pedidos/novo">＋ Cadastrar pedido</a></div>
@if(denied){<ff-error message="Acesso negado. Essa área é exclusiva de administradores." />}
<ff-error [message]="error()" />@if(error()){<button mat-button (click)="load()">Tentar novamente</button>}@if(busy()){<ff-loading />}
@if(summary();as s){<section class="metrics-grid" aria-label="Indicadores de pedidos"><article class="card metric"><div class="metric-label">Total de pedidos <span aria-hidden="true">▤</span></div><strong data-testid="total-orders">{{s.total}}</strong></article>
@for(status of statuses;track status){<article class="card metric"><div class="metric-label">{{plural[status]}} <span aria-hidden="true">●</span></div><strong>{{s.porStatus[status]}}</strong></article>}</section>}
<section class="card results-card"><div class="section-heading"><h2>Pedidos recentes</h2><a routerLink="/admin/pedidos">Ver todos →</a></div>
@if(recent().length===0&&!busy()){<div class="empty-state"><h3>Seu primeiro pedido começa aqui</h3><p class="muted">Cadastre uma requisição para acompanhar seu andamento.</p><a mat-stroked-button routerLink="/admin/pedidos/novo">Cadastrar pedido</a></div>}
@else{<div class="table-scroll desktop-table"><table><thead><tr><th>Requisição</th><th>Cliente</th><th>Status</th><th>Previsão</th><th>Atualização</th><th>Ações</th></tr></thead><tbody>@for(p of recent();track p.id){<tr><td class="strong">{{p.numeroRequisicao}}</td><td>{{p.nomeCliente}}</td><td><ff-status [status]="p.status" /></td><td>{{p.previsaoEntrega?(p.previsaoEntrega|date:'dd/MM/yyyy'):'Não informada'}}</td><td>{{p.atualizadoEm|pharmacyTime}}</td><td><a mat-button [routerLink]="['/admin/pedidos',p.id]">Visualizar</a></td></tr>}</tbody></table></div>
<div class="mobile-results">@for(p of recent();track p.id){<article><div class="section-heading"><strong>{{p.numeroRequisicao}}</strong><ff-status [status]="p.status" /></div><p>{{p.nomeCliente}}</p><a mat-button [routerLink]="['/admin/pedidos',p.id]">Visualizar</a></article>}</div>}</section>`})
export class Dashboard {
 private api=inject(OrderApi);denied=inject(ActivatedRoute).snapshot.queryParamMap.get('acesso')==='negado';busy=signal(false);error=signal('');
 summary=signal<{total:number;porStatus:Record<Status,number>}|null>(null);recent=signal<OrderSummary[]>([]);statuses=STATUSES;labels=STATUS_LABEL;
 plural:Record<Status,string>={REGISTRADO:'Registrados',EM_PREPARACAO:'Em preparação',EM_CONFERENCIA:'Em conferência',PRONTO:'Prontos',ENTREGUE:'Entregues',CANCELADO:'Cancelados'};
 constructor(){this.load();}
 load():void{this.busy.set(true);this.error.set('');forkJoin({summary:this.api.dashboard(),recent:this.api.list({size:5})}).pipe(finalize(()=>this.busy.set(false))).subscribe({next:r=>{this.summary.set(r.summary);this.recent.set(r.recent.content);},error:e=>this.error.set(errorMessage(e))});}
}
