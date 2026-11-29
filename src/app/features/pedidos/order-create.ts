import { ShareOrder } from '../../shared/share-order';
import { afterNextRender, Component, computed, ElementRef, inject, Injector, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormBuilder,ReactiveFormsModule,Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { finalize } from 'rxjs';
import { OrderApi } from '../../core/services/order-api';
import { Order } from '../../core/order.models';
import { ErrorMessage,Loading,errorMessage } from '../../shared/ui';
import { FieldError } from '../../shared/field-error';
import { applyFieldErrors, phoneValidator, futureDate, isoCalendarDate } from '../../shared/forms';
import { DeliveryDateField } from '../../shared/delivery-date-field';
@Component({selector:'ff-order-create',imports:[ShareOrder,RouterLink,ReactiveFormsModule,MatButtonModule,MatFormFieldModule,MatInputModule,ErrorMessage,Loading,FieldError,DeliveryDateField],template:`
<p class="breadcrumb"><a routerLink="/admin/pedidos">Pedidos</a> / Novo pedido</p>
<div class="page-heading"><div><h1>Cadastrar pedido</h1><p class="muted">Registre a requisição para iniciar o acompanhamento.</p></div></div>
@if (saved(); as p) {
  <section class="card form-card">
    <div role="status">
      <span class="eyebrow">PEDIDO REGISTRADO</span>
      <h2>Pronto para acompanhar</h2>
      <p>Código de acompanhamento:</p>
      <p class="tracking-code">{{ p.codigoAcompanhamento }}</p>
    </div>
    <ff-share-order [code]="p.codigoAcompanhamento" [phone]="p.telefoneCliente" />
    <div class="form-actions">
      <a mat-button [routerLink]="['/admin/pedidos', p.id]">Ver detalhes do pedido</a>
      @if (nextItemNumber()) {
        <button mat-flat-button type="button" (click)="startNextItem()">Cadastrar próximo item</button>
      }
    </div>
  </section>
}
@else{<form class="card form-card" [formGroup]="form" (ngSubmit)="submit()"><h2>Dados do pedido</h2>
@if (reusingCustomer()) {
  <p class="muted">Nome e telefone preenchidos com os dados do item anterior.</p>
} @else {
  <p class="muted">Os dados do cliente e da requisição não poderão ser editados após o cadastro.</p>
}
<div class="form-grid">
<mat-form-field appearance="outline"><mat-label>Número da requisição</mat-label><input #requestNumber matInput formControlName="numeroRequisicao" maxlength="50"><mat-hint>Vários itens? Comece pelo primeiro, ex.: 12345-1.</mat-hint><mat-error><ff-field-error [control]="form.controls.numeroRequisicao" /></mat-error></mat-form-field>
<mat-form-field appearance="outline"><mat-label>Nome do cliente</mat-label><input matInput formControlName="nomeCliente" maxlength="150" autocomplete="name"><mat-error><ff-field-error [control]="form.controls.nomeCliente" /></mat-error></mat-form-field>
<mat-form-field appearance="outline"><mat-label>Telefone do cliente</mat-label><input matInput formControlName="telefoneCliente" type="tel" placeholder="(41) 99999-9999" autocomplete="tel" (blur)="formatPhone()"><mat-hint>Fixo ou celular brasileiro, com DDD.</mat-hint><mat-error><ff-field-error [control]="form.controls.telefoneCliente" /></mat-error></mat-form-field>
<ff-delivery-date-field label="Previsão de entrega (opcional)" [control]="form.controls.previsaoEntrega" />
</div><ff-error [message]="error()" />@if(busy()){<ff-loading />}<div class="form-actions"><a mat-button routerLink="/admin/pedidos">Cancelar</a><button mat-flat-button type="submit" [disabled]="busy()">Registrar pedido</button></div></form>}`})
export class OrderCreate {
 private readonly api = inject(OrderApi);
 private readonly fb = inject(FormBuilder);
 private readonly injector = inject(Injector);
 private readonly requestNumber = viewChild<ElementRef<HTMLInputElement>>('requestNumber');
 readonly form = this.fb.nonNullable.group({
   numeroRequisicao: ['', [Validators.required, Validators.maxLength(50)]],
   nomeCliente: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
   telefoneCliente: ['', [Validators.required, phoneValidator]],
   previsaoEntrega: this.fb.control<Date | null>(null, futureDate)
 });
 readonly busy = signal(false);
 readonly error = signal('');
 readonly saved = signal<Order | null>(null);
 readonly reusingCustomer = signal(false);
 readonly nextItemNumber = computed(() => {
   const current = this.saved()?.numeroRequisicao;
   const match = current?.match(/^([0-9]+)-(0*[1-9][0-9]*)$/);
   if (!match) return null;
   const next = `${match[1]}-${BigInt(match[2]) + 1n}`;
   return next.length <= 50 ? next : null;
 });

 startNextItem(): void {
   const previous = this.saved();
   const nextNumber = this.nextItemNumber();
   if (!previous || !nextNumber) return;

   this.form.reset({
     numeroRequisicao: nextNumber,
     nomeCliente: previous.nomeCliente,
     telefoneCliente: previous.telefoneCliente,
     previsaoEntrega: null
   });
   this.formatPhone();
   this.error.set('');
   this.reusingCustomer.set(true);
   this.saved.set(null);
   afterNextRender(() => this.requestNumber()?.nativeElement.focus(), { injector: this.injector });
 }
 formatPhone():void{const raw=this.form.controls.telefoneCliente.value;if(!/^[+0-9(). \-]+$/.test(raw))return;let d=raw.replace(/\D/g,'');if(d.length>11&&d.startsWith('55'))d=d.slice(2);if(d.length===10||d.length===11)this.form.controls.telefoneCliente.setValue('('+d.slice(0,2)+') '+d.slice(2,-4)+'-'+d.slice(-4));}
 submit():void{
  if(this.form.invalid){this.form.markAllAsTouched();return;}if(this.busy())return;
  this.busy.set(true);this.error.set('');const v=this.form.getRawValue();
  this.api.create({...v,previsaoEntrega:isoCalendarDate(v.previsaoEntrega)}).pipe(finalize(()=>this.busy.set(false))).subscribe({next:p=>this.saved.set(p),error:e=>{this.error.set(errorMessage(e));applyFieldErrors(this.form,e);}});
 }
}
