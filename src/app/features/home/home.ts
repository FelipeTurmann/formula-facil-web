import {Component} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatButtonModule} from '@angular/material/button';
import {Brand} from '../../shared/brand';
import {CodeForm} from '../../shared/code-form';
@Component({selector:'ff-home',imports:[RouterLink,MatButtonModule,Brand,CodeForm],template:`
<main class="saas"><div class="medical-decoration" aria-hidden="true">✚</div><header class="entry-header"><a routerLink="/"><ff-brand /></a><a mat-stroked-button routerLink="/login">Acesso da farmácia <span aria-hidden="true">↗</span></a></header>
<section class="entry-content home-content"><span class="hero-tag">MAIS TRANQUILIDADE EM CADA ETAPA</span><h1>Acompanhe seu pedido<br>com facilidade</h1><p class="hero-description">Consulte o andamento do seu pedido de manipulação<br class="desktop-only"> usando o código recebido da farmácia.</p>
<div class="entry-card"><span class="eyebrow">SEU PEDIDO, MAIS PERTO</span><h2>Como está o seu pedido?</h2><ff-code-form /></div><p class="entry-footer">Consulta rápida e segura. Sem necessidade de cadastro.</p></section></main>`})
export class Home {}
