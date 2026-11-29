import {Component} from '@angular/core';
import {CodeForm} from '../../shared/code-form';
@Component({selector:'ff-public-search',imports:[CodeForm],template:`<section class="card public-search"><span class="eyebrow">ACOMPANHAMENTO</span><h1>Consultar pedido</h1><p class="muted">Informe o código recebido da farmácia.</p><ff-code-form /></section>`})
export class PublicSearch {}
