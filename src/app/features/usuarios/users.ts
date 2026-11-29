import {Component,inject,signal} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
import {finalize} from 'rxjs';
import {OrderApi} from '../../core/services/order-api';
import {User} from '../../core/models';
import {ErrorMessage,Loading,errorMessage} from '../../shared/ui';
@Component({selector:'ff-users',imports:[MatButtonModule,ErrorMessage,Loading],template:`
<div class="page-heading"><div><span class="eyebrow">ADMINISTRAÇÃO</span><h1>Usuários</h1><p class="muted">Equipe com acesso à área da farmácia.</p></div></div><ff-error [message]="error()" />@if(error()){<button mat-button (click)="load()">Tentar novamente</button>}@if(busy()){<ff-loading />}
<section class="card results-card"><div class="section-heading"><h2>Equipe cadastrada</h2><span class="muted">Somente consulta</span></div><div class="table-scroll" tabindex="0" role="region" aria-label="Tabela de usuários"><table><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Situação</th></tr></thead><tbody>@for(u of users();track u.id){<tr><td>{{u.nome}}</td><td>{{u.email}}</td><td>{{u.perfil==='ADMIN'?'Administrador':'Farmacêutico'}}</td><td>{{u.ativo?'Ativo':'Inativo'}}</td></tr>}</tbody></table></div>@if(!busy()&&users().length===0){<p class="empty-state">Nenhum usuário encontrado.</p>}</section>`})
export class Users {
 private api=inject(OrderApi);users=signal<User[]>([]);busy=signal(false);error=signal('');
 constructor(){this.load();}
 load():void{this.busy.set(true);this.error.set('');this.api.users().pipe(finalize(()=>this.busy.set(false))).subscribe({next:u=>this.users.set(u),error:e=>this.error.set(errorMessage(e))});}
}
