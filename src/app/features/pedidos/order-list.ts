import { PharmacyTime } from '../../shared/pharmacy-time';
import { Component,inject,signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder,ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatPaginatorModule,PageEvent } from '@angular/material/paginator';
import { finalize } from 'rxjs';
import { OrderApi } from '../../core/services/order-api';
import { OrderSummary,Page } from '../../core/order.models';
import { STATUSES,STATUS_LABEL } from '../../core/models';
import { ErrorMessage,Loading,StatusChip,errorMessage } from '../../shared/ui';
@Component({selector:'ff-order-list',imports:[PharmacyTime,DatePipe,RouterLink,ReactiveFormsModule,MatButtonModule,MatFormFieldModule,MatInputModule,MatSelectModule,MatPaginatorModule,ErrorMessage,Loading,StatusChip],template:`
<div class="page-heading"><div><span class="eyebrow">ACOMPANHAMENTO</span><h1>Pedidos</h1><p class="muted">Encontre um pedido e acompanhe cada etapa.</p></div><a mat-flat-button routerLink="/admin/pedidos/novo">＋ Novo pedido</a></div>
<section class="card"><button mat-button class="mobile-only" (click)="filtersOpen.set(!filtersOpen())" [attr.aria-expanded]="filtersOpen()">Filtros de busca</button>
<form class="filter-form" [class.expanded]="filtersOpen()" [formGroup]="form" (ngSubmit)="search()">
<mat-form-field appearance="outline"><mat-label>Número da requisição</mat-label><input matInput formControlName="numeroRequisicao"></mat-form-field>
<mat-form-field appearance="outline"><mat-label>Nome do cliente</mat-label><input matInput formControlName="nomeCliente"></mat-form-field>
<mat-form-field appearance="outline"><mat-label>Código de acompanhamento</mat-label><input matInput formControlName="codigoAcompanhamento"></mat-form-field>
<mat-form-field appearance="outline"><mat-label>Status</mat-label><mat-select formControlName="status"><mat-option value="">Todos</mat-option>@for(s of statuses;track s){<mat-option [value]="s">{{labels[s]}}</mat-option>}</mat-select></mat-form-field>
<mat-form-field appearance="outline"><mat-label>Cadastro de</mat-label><input matInput type="date" formControlName="dataInicio"></mat-form-field>
<mat-form-field appearance="outline"><mat-label>Cadastro até</mat-label><input matInput type="date" formControlName="dataFim"></mat-form-field>
<div class="actions"><button mat-flat-button type="submit" [disabled]="busy()">Buscar</button><button mat-button type="button" (click)="clear()">Limpar filtros</button></div></form></section>
<ff-error [message]="error()" />@if(error()){<button mat-button (click)="load()">Tentar novamente</button>}
@if(busy()){<ff-loading />}
@if(result();as page){
<section class="card results-card"><div class="section-heading"><h2>Todos os pedidos</h2><span class="muted">{{page.totalElements}} registros</span></div>
@if(page.content.length===0){<div class="empty-state"><h3>Nenhum pedido encontrado</h3><p class="muted">Ajuste os filtros ou cadastre um novo pedido.</p></div>}
@else{
<div class="table-scroll desktop-table"><table><thead><tr><th>Requisição</th><th>Cliente</th><th>Status</th><th>Previsão</th><th>Última atualização</th><th>Ações</th></tr></thead><tbody>
@for(p of page.content;track p.id){<tr><td class="strong">{{p.numeroRequisicao}}</td><td>{{p.nomeCliente}}</td><td><ff-status [status]="p.status" /></td><td>{{p.previsaoEntrega ? (p.previsaoEntrega | date:'dd/MM/yyyy') : 'Não informada'}}</td><td>{{p.atualizadoEm | pharmacyTime}}</td><td><a mat-button [routerLink]="['/admin/pedidos',p.id]" [attr.aria-label]="'Ver detalhes de '+p.numeroRequisicao">Ver detalhes</a></td></tr>}
</tbody></table></div>
<div class="mobile-results">@for(p of page.content;track p.id){<article><div class="section-heading"><strong>{{p.numeroRequisicao}}</strong><ff-status [status]="p.status" /></div><p>{{p.nomeCliente}}</p><p class="muted">Previsão: {{p.previsaoEntrega ? (p.previsaoEntrega | date:'dd/MM/yyyy') : 'Não informada'}}</p><a mat-button [routerLink]="['/admin/pedidos',p.id]">Ver detalhes</a></article>}</div>}
<mat-paginator [length]="page.totalElements" [pageIndex]="page.page" [pageSize]="page.size" [pageSizeOptions]="[10,20,50,100]" (page)="paginate($event)" aria-label="Paginação de pedidos" />
</section>}`})
export class OrderList {
 private api=inject(OrderApi); form=inject(FormBuilder).nonNullable.group({numeroRequisicao:'',nomeCliente:'',codigoAcompanhamento:'',status:'',dataInicio:'',dataFim:''});
 statuses=STATUSES;labels=STATUS_LABEL;result=signal<Page<OrderSummary>|null>(null);busy=signal(false);error=signal('');filtersOpen=signal(false);
 private page=0;private size=20;private applied:Record<string,string>={};
 constructor(){this.load();}
 search():void{this.page=0;this.applied=this.form.getRawValue();this.load();}
 clear():void{this.form.reset();this.search();}
 paginate(e:PageEvent):void{this.page=e.pageIndex;this.size=e.pageSize;this.load();}
 load():void{this.busy.set(true);this.error.set('');this.api.list({...this.applied,page:this.page,size:this.size}).pipe(finalize(()=>this.busy.set(false))).subscribe({next:r=>this.result.set(r),error:e=>this.error.set(errorMessage(e))});}
}
