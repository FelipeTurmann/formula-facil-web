import { Component,inject,signal,computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreakpointObserver } from '@angular/cdk/layout';
import { A11yModule } from '@angular/cdk/a11y';
import { RouterLink,RouterLinkActive,RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/auth/auth.service';
import { Brand } from '../shared/brand';
@Component({selector:'ff-admin-layout',imports:[A11yModule,RouterLink,RouterLinkActive,RouterOutlet,MatButtonModule,Brand],template:`
<a class="skip-link" href="#main-content">Pular para o conteúdo</a>
<header class="admin-header"><div class="header-brand"><button mat-button class="menu-toggle" aria-label="Abrir menu" [attr.aria-expanded]="menu()" (click)="menu.set(!menu())">☰</button><a routerLink="/admin"><ff-brand /></a></div>
<div class="user-area"><span>{{auth.user()?.nome}}<small>{{auth.user()?.perfil==='ADMIN'?'Administrador':'Farmacêutico'}}</small></span><button mat-button (click)="auth.logout()">Sair</button></div></header>
@if(menu()){<button class="menu-backdrop" aria-label="Fechar menu" (click)="menu.set(false)"></button>}
@if(!compact() || menu()) {
<aside class="sidebar" [class.open]="menu()" [cdkTrapFocus]="compact()" [cdkTrapFocusAutoCapture]="compact()" (keydown.escape)="menu.set(false)"><span class="nav-caption">ÁREA DA FARMÁCIA</span><button mat-button class="drawer-close" (click)="menu.set(false)">Fechar menu</button><nav aria-label="Menu principal">
<a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}" (click)="menu.set(false)"><span aria-hidden="true">▦</span> Dashboard</a>
<a routerLink="/admin/pedidos" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}" (click)="menu.set(false)"><span aria-hidden="true">▤</span> Pedidos</a>
<a routerLink="/admin/pedidos/novo" routerLinkActive="active" (click)="menu.set(false)"><span aria-hidden="true">＋</span> Cadastrar pedido</a>
@if(auth.user()?.perfil==='ADMIN'){<a routerLink="/admin/usuarios" routerLinkActive="active" (click)="menu.set(false)"><span aria-hidden="true">♙</span> Usuários</a>}
</nav><div class="sidebar-footer"><p>Fórmula Fácil<span>Acompanhamento com cuidado.</span></p><button mat-button (click)="auth.logout()">Sair da conta</button></div></aside>
}
<main id="main-content" class="admin-main" (keydown.escape)="menu.set(false)"><router-outlet /></main>`})
export class AdminLayout {
 auth=inject(AuthService);menu=signal(false);
 private breakpoint=toSignal(inject(BreakpointObserver).observe('(max-width: 1023px)'),{initialValue:{matches:false,breakpoints:{}}});
 compact=computed(()=>this.breakpoint().matches);
}
