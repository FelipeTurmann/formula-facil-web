import { Component,inject } from '@angular/core';
import { FormBuilder,ReactiveFormsModule,Validators } from '@angular/forms';
import { MAT_DIALOG_DATA,MatDialogModule,MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { FieldError } from './field-error';
import { calendarDate, futureDate, isoCalendarDate } from './forms';
import { DeliveryDateField } from './delivery-date-field';
@Component({selector:'ff-order-dialog',imports:[ReactiveFormsModule,MatDialogModule,MatFormFieldModule,MatInputModule,MatButtonModule,FieldError,DeliveryDateField],template:`
<h2 mat-dialog-title>{{data.mode==='cancel'?'Cancelar pedido':'Editar previsão'}}</h2>
<form [formGroup]="form" (ngSubmit)="confirm()"><mat-dialog-content>
@if(data.mode==='cancel'){<p>O cancelamento é definitivo. Informe o motivo interno da operação.</p><mat-form-field appearance="outline"><mat-label>Motivo do cancelamento</mat-label><textarea matInput formControlName="value" rows="4" maxlength="500"></textarea><mat-hint>De 10 a 500 caracteres. Não será exibido ao cliente.</mat-hint><mat-error><ff-field-error [control]="form.controls.value" /></mat-error></mat-form-field>}
@else{<ff-delivery-date-field [control]="form.controls.previsao" />}
</mat-dialog-content><mat-dialog-actions align="end"><button mat-button type="button" mat-dialog-close>Voltar</button><button mat-flat-button type="submit">{{data.mode==='cancel'?'Confirmar cancelamento':'Salvar previsão'}}</button></mat-dialog-actions></form>`})
export class OrderDialog {
 readonly data = inject<{mode: 'cancel' | 'prediction'; value?: string | null}>(MAT_DIALOG_DATA);
 private readonly ref = inject(MatDialogRef<OrderDialog>);
 private readonly fb = inject(FormBuilder);
 readonly form = this.fb.nonNullable.group({
   value: ['', this.data.mode === 'cancel' ? [Validators.required, Validators.minLength(10), Validators.maxLength(500)] : []],
   previsao: this.fb.control<Date | null>(
     this.data.mode === 'prediction' && this.data.value ? calendarDate(this.data.value) : null, futureDate
   )
 });

 confirm(): void {
   const { value, previsao } = this.form.controls;
   if (this.data.mode === 'cancel') value.setValue(value.value.trim());
   if (this.form.invalid) {
     this.form.markAllAsTouched();
     return;
   }
   this.ref.close({ value: this.data.mode === 'cancel' ? value.value : isoCalendarDate(previsao.value) });
 }
}
