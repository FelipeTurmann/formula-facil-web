import {Component} from '@angular/core';
import {RouterLink} from '@angular/router';
import {MatButtonModule} from '@angular/material/button';
import {Brand} from './brand';
@Component({selector:'ff-not-found',imports:[RouterLink,MatButtonModule,Brand],template:`<main class="public-main"><section class="card public-search"><ff-brand /><p class="eyebrow">404</p><h1>Página não encontrada</h1><p class="muted">O endereço informado não está disponível.</p><a mat-flat-button routerLink="/">Voltar ao início</a></section></main>`})
export class NotFound {}
