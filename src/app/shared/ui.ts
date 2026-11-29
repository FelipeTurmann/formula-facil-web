import { Component, input } from '@angular/core';
import { Status, STATUS_LABEL } from '../core/models';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
@Component({selector:'ff-status',template:`<span class="status" [attr.data-status]="status()"><span aria-hidden="true">●</span> {{labels[status()]}}</span>`})
export class StatusChip { status = input.required<Status>(); labels = STATUS_LABEL; }
@Component({selector:'ff-loading',imports:[MatProgressSpinnerModule],template:`<div class="loading" role="status"><mat-spinner diameter="24" /><span>Carregando…</span></div>`})
export class Loading {}
@Component({selector:'ff-error',template:`@if(message()){<div class="error-banner" role="alert">{{message()}}</div>}`})
export class ErrorMessage { message = input<string>(''); }
export function errorMessage(error: {status?: number; error?: {message?: string}}): string {
  if (error.status === 0) return 'Não foi possível conectar. Confira sua conexão e tente novamente.';
  if (error.status === 429) return 'Limite temporário de consultas. Aguarde um minuto e tente novamente.';
  return error.error?.message || 'Não foi possível concluir. Tente novamente.';
}
