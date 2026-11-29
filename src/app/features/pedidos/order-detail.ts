import { PharmacyTime } from '../../shared/pharmacy-time';
import { ShareOrder } from '../../shared/share-order';
import { Component,inject,signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute,RouterLink } from '@angular/router';
import { FormControl,ReactiveFormsModule,Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog } from '@angular/material/dialog';
import { finalize,Observable,switchMap } from 'rxjs';
import { OrderApi } from '../../core/services/order-api';
import { AuthService } from '../../core/auth/auth.service';
import { Order } from '../../core/order.models';
import { Status,STATUS_LABEL,advances,canCancel,terminal } from '../../core/models';
import { ErrorMessage,Loading,StatusChip,errorMessage } from '../../shared/ui';
import { OrderDialog } from '../../shared/order-dialog';
@Component({selector:'ff-order-detail',imports:[PharmacyTime,ShareOrder,DatePipe,RouterLink,ReactiveFormsModule,MatButtonModule,MatFormFieldModule,MatSelectModule,ErrorMessage,Loading,StatusChip],template:`
<p class="breadcrumb"><a routerLink="/admin/pedidos">Pedidos</a> / Detalhes</p>
<ff-error [message]="error()" />@if(error()){<button mat-stroked-button (click)="load()">Atualizar dados</button>}
@if(busy()){<ff-loading />}
@if(order();as p){
<div class="page-heading"><div><span class="eyebrow">DETALHES DO PEDIDO</span><h1>{{p.numeroRequisicao}}</h1><ff-status [status]="p.status" /></div><button mat-stroked-button (click)="load()" [disabled]="busy()">Atualizar dados</button></div>
@if(notice()){<p class="success-banner" role="status">{{notice()}}</p>}
<div class="detail-grid"><section class="card"><h2>Dados do pedido</h2><dl class="data-grid">
<div><dt>Cliente</dt><dd>{{p.nomeCliente}}</dd></div><div><dt>Telefone</dt><dd>{{p.telefoneCliente}}</dd></div>
<div><dt>Código de acompanhamento</dt><dd class="tracking-code">{{p.codigoAcompanhamento}}</dd></div>
<div><dt>Previsão de entrega</dt><dd>{{p.previsaoEntrega ? (p.previsaoEntrega | date:'dd/MM/yyyy') : 'Não informada'}}</dd></div>
<div><dt>Cadastrado por</dt><dd>{{p.criadoPor.nome}}</dd></div><div><dt>Cadastro</dt><dd>{{p.criadoEm | pharmacyTime}}</dd></div>
<div><dt>Última atualização</dt><dd>{{p.atualizadoEm | pharmacyTime}}</dd></div></dl><ff-share-order [code]="p.codigoAcompanhamento" [phone]="p.telefoneCliente" />
</section><section class="card"><h2>Acompanhamento</h2>
@if(terminal(p.status)){<p class="muted">Pedido finalizado. O status e a previsão não podem ser alterados.</p>}
@else{
<mat-form-field appearance="outline"><mat-label>Próximo status</mat-label><mat-select [formControl]="nextStatus">@for(s of advances(p.status);track s){<mat-option [value]="s">{{labels[s]}}</mat-option>}</mat-select></mat-form-field>
<button mat-flat-button [disabled]="busy() || nextStatus.invalid" (click)="advance()">Atualizar status</button>
<div class="stack-actions"><button mat-stroked-button [disabled]="busy()" (click)="editPrediction()">Editar previsão</button>
@if(canCancel(p.status,auth.user()?.perfil)){<button mat-stroked-button class="danger-button" [disabled]="busy()" (click)="cancel()">Cancelar pedido</button>}</div>}
</section></div>
<section class="card history-card"><h2>Histórico de alterações</h2><ol class="history-list">
@for(h of p.historico;track h.id){<li><div><strong>{{eventLabel[h.tipoEvento]}}</strong><span class="muted">{{h.criadoEm | pharmacyTime}} · {{h.usuario.nome}}</span></div>
@if(h.tipoEvento==='ALTERACAO_STATUS'){<p>{{h.statusAnterior ? labels[h.statusAnterior] : ''}} → {{labels[h.statusNovo]}}</p>}
@if(h.tipoEvento==='ALTERACAO_PREVISAO'){<p>{{h.previsaoAnterior ? (h.previsaoAnterior | date:'dd/MM/yyyy') : 'Sem previsão'}} → {{h.previsaoNova ? (h.previsaoNova | date:'dd/MM/yyyy') : 'Sem previsão'}}</p>}
@if(h.motivo){<p>{{h.motivo}}</p>}</li>}
</ol></section>}`})
export class OrderDetail {
 private api=inject(OrderApi);private route=inject(ActivatedRoute);private dialog=inject(MatDialog);
 auth=inject(AuthService);order=signal<Order|null>(null);busy=signal(false);error=signal('');notice=signal('');
 labels=STATUS_LABEL;advances=advances;canCancel=canCancel;terminal=terminal;
 eventLabel={CADASTRO:'Pedido registrado',ALTERACAO_STATUS:'Status atualizado',ALTERACAO_PREVISAO:'Previsão alterada',CANCELAMENTO:'Pedido cancelado'};
 nextStatus=new FormControl<Status|null>(null,Validators.required);private id=this.route.snapshot.paramMap.get('id')!;
 constructor(){this.load();}
 load():void{this.busy.set(true);this.error.set('');this.api.detail(this.id).pipe(finalize(()=>this.busy.set(false))).subscribe({next:p=>{this.order.set(p);this.nextStatus.reset();},error:e=>this.error.set(errorMessage(e))});}
 private mutate(call:Observable<unknown>,message:string):void{if(this.busy())return;this.busy.set(true);this.error.set('');call.pipe(switchMap(()=>this.api.detail(this.id)),finalize(()=>this.busy.set(false))).subscribe({next:p=>{this.notice.set(message);this.order.set(p);this.nextStatus.reset();},error:e=>this.error.set(errorMessage(e))});}
 advance():void{const p=this.order();if(p&&this.nextStatus.value)this.mutate(this.api.advance(p.id,this.nextStatus.value,p.versao),'Status atualizado.');}
 editPrediction():void{const p=this.order();if(!p)return;this.dialog.open(OrderDialog,{width:'480px',maxWidth:'calc(100vw - 32px)',data:{mode:'prediction',value:p.previsaoEntrega}}).afterClosed().subscribe(r=>{if(r)this.mutate(this.api.prediction(p.id,r.value||null,p.versao),'Previsão salva.');});}
 cancel():void{const p=this.order();if(!p)return;this.dialog.open(OrderDialog,{width:'480px',maxWidth:'calc(100vw - 32px)',data:{mode:'cancel'}}).afterClosed().subscribe(r=>{if(r)this.mutate(this.api.cancel(p.id,r.value,p.versao),'Pedido cancelado.');});}
}
