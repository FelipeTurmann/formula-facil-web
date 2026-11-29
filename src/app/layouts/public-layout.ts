import {Component} from '@angular/core';
import {RouterLink,RouterOutlet} from '@angular/router';
import {Brand} from '../shared/brand';
@Component({selector:'ff-public-layout',imports:[RouterLink,RouterOutlet,Brand],template:`<header class="public-header"><a routerLink="/"><ff-brand /></a><a routerLink="/acompanhar">Consultar pedido</a></header><main class="public-main"><router-outlet /></main><footer class="public-footer">Fórmula Fácil · Acompanhamento de pedidos de manipulação</footer>`})
export class PublicLayout {}
