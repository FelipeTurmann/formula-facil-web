import { PharmacyTime } from '../../shared/pharmacy-time';
import {Component,computed,inject,signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {ActivatedRoute,Router,RouterLink} from '@angular/router';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {takeUntilDestroyed} from '@angular/core/rxjs-interop';
import {catchError,distinctUntilChanged,EMPTY,finalize,map,startWith,Subject,switchMap} from 'rxjs';
import {OrderApi} from '../../core/services/order-api';
import {PublicOrder} from '../../core/order.models';
import {ErrorMessage,Loading,StatusChip,errorMessage} from '../../shared/ui';
import {OrderTimeline} from '../../shared/order-timeline';
@Component({selector:'ff-tracking',imports:[PharmacyTime,DatePipe,RouterLink,MatButtonModule,MatFormFieldModule,MatInputModule,ErrorMessage,Loading,StatusChip,OrderTimeline],template:`
<div class="tracking-page"><a class="back-link left" routerLink="/acompanhar">← Consultar outro pedido</a><span class="eyebrow">CONSULTA PÚBLICA</span><h1>Acompanhamento do pedido</h1><p class="muted">Acompanhe aqui as atualizações registradas pela farmácia.</p>
@if (order()?.itens; as itens) {
  <mat-form-field appearance="outline">
    <mat-label>Item do pedido</mat-label>
    <select matNativeControl #seletor (change)="selecionarItem(seletor.value)">
      @for (item of itens; track item.codigoAcompanhamento) {
        <option [value]="item.codigoAcompanhamento" [selected]="item.codigoAcompanhamento === codigo()">Item {{ item.numero }}</option>
      }
    </select>
  </mat-form-field>
}
<ff-error [message]="error()" />@if(busy()){<ff-loading />}
@if(itemAtual();as p){<section class="card tracking-card"><div class="section-heading"><div><span class="muted">Código de acompanhamento</span><p class="tracking-code">{{p.codigoAcompanhamento}}</p></div><ff-status [status]="p.status" /></div>
@if(p.status==='CANCELADO'){<p class="cancel-notice">Este pedido foi cancelado. Para mais informações, entre em contato com a farmácia.</p>}
@else if(p.status==='ENTREGUE'){<p class="success-banner">Pedido entregue. Obrigado por acompanhar com a gente.</p>}
@else{<p class="delivery-note">Previsão de entrega <strong>{{p.previsaoEntrega ? (p.previsaoEntrega | date:'dd/MM/yyyy') : 'Ainda não informada'}}</strong></p>}
<ff-timeline [steps]="p.etapas" /><div class="tracking-update"><span class="muted">Última atualização<br><strong>{{p.ultimaAtualizacao | pharmacyTime}}</strong></span><button mat-flat-button (click)="refresh()" [disabled]="busy()">Atualizar status</button></div></section>}
@else if(!busy()){<button mat-stroked-button (click)="refresh()">Tentar novamente</button>}
<p class="public-footnote">As atualizações são feitas pela farmácia. Use “Atualizar status” para consultar novamente.</p></div>`})
export class Tracking {
  private readonly api = inject(OrderApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly atualizar = new Subject<void>();
  readonly codigo = signal('');
  readonly order = signal<PublicOrder | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly itemAtual = computed(() => {
    const pedido = this.order();
    return pedido?.codigoAcompanhamento === this.codigo() ? pedido : null;
  });

  constructor() {
    this.route.paramMap.pipe(
      map(p => p.get('codigo') ?? ''),
      distinctUntilChanged(),
      switchMap(codigo => {
        if (!this.order()?.itens?.some(item => item.codigoAcompanhamento === codigo)) {
          this.order.set(null);
        }
        this.codigo.set(codigo);
        return this.atualizar.pipe(
          startWith(undefined),
          switchMap(() => {
            this.busy.set(true);
            this.error.set('');
            return this.api.publicOrder(codigo).pipe(
              catchError(e => {
                this.error.set(e.status === 404 ? 'Pedido não encontrado. Confira o código informado.' : errorMessage(e));
                return EMPTY;
              }),
              finalize(() => this.busy.set(false))
            );
          })
        );
      }),
      takeUntilDestroyed()
    ).subscribe(pedido => this.order.set(pedido));
  }

  selecionarItem(codigo: string): void {
    if (codigo !== this.codigo()) void this.router.navigate(['/acompanhar', codigo]);
  }

  refresh(): void {
    if (!this.busy()) this.atualizar.next();
  }
}
