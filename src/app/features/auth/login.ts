import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { Brand } from '../../shared/brand';
import { ErrorMessage, Loading, errorMessage } from '../../shared/ui';
@Component({selector:'ff-login',imports:[RouterLink,ReactiveFormsModule,MatButtonModule,MatFormFieldModule,MatInputModule,Brand,ErrorMessage,Loading],
template:`
<main class="saas"><div class="medical-decoration" aria-hidden="true">✚</div>
<header class="entry-header"><a routerLink="/" aria-label="Fórmula Fácil, início"><ff-brand /></a><span>Acompanhamento de pedidos</span></header>
<div class="entry-content"><section class="entry-card login-card">
  <div class="login-brand"><ff-brand /></div>
  <span class="eyebrow">ÁREA DA FARMÁCIA</span><h1>Bem-vindo de volta</h1><p class="muted">Entre para cuidar de cada etapa do pedido.</p>
  <form [formGroup]="form" (ngSubmit)="submit()">
    <mat-form-field appearance="outline"><mat-label>E-mail</mat-label><input matInput type="email" formControlName="email" autocomplete="username">
      @if(form.controls.email.invalid){<mat-error>Informe um e-mail válido.</mat-error>}</mat-form-field>
    <mat-form-field appearance="outline"><mat-label>Senha</mat-label><input matInput [type]="show() ? 'text' : 'password'" formControlName="senha" autocomplete="current-password">
      <button mat-button matSuffix type="button" (click)="show.set(!show())" [attr.aria-label]="show() ? 'Ocultar senha' : 'Mostrar senha'">{{show()?'Ocultar':'Mostrar'}}</button>
      @if(form.controls.senha.invalid){<mat-error>Informe a senha.</mat-error>}</mat-form-field>
    <ff-error [message]="error()" />@if(busy()){<ff-loading />}
    <button mat-flat-button class="full" type="submit" [disabled]="busy()">Entrar</button>
  </form><a routerLink="/" class="back-link">← Voltar à consulta de pedidos</a>
</section><p class="entry-footer">Fórmula Fácil · Acompanhamento de pedidos de manipulação</p></div></main>`})
export class Login {
  private auth = inject(AuthService); private router = inject(Router);
  form = inject(FormBuilder).nonNullable.group({email:['',[Validators.required,Validators.email]],senha:['',Validators.required]});
  busy=signal(false); error=signal(''); show=signal(false);
  submit(): void {
    if(this.form.invalid){this.form.markAllAsTouched();return;} if(this.busy()) return;
    this.busy.set(true);this.error.set('');
    const {email,senha}=this.form.getRawValue();
    this.auth.login(email,senha).pipe(finalize(()=>this.busy.set(false))).subscribe({next:()=>void this.router.navigateByUrl('/admin'),error:e=>this.error.set(e.status===401?'E-mail ou senha inválidos.':errorMessage(e))});
  }
}
