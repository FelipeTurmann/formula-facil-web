import {Component,input} from '@angular/core';
import {PublicOrder} from '../core/order.models';
import {STATUS_LABEL} from '../core/models';
@Component({selector:'ff-timeline',template:`<ol class="timeline" aria-label="Etapas do pedido">@for(step of steps();track step.status){<li [attr.data-situation]="step.situacao"><span class="timeline-marker" aria-hidden="true">{{step.concluida?'✓':step.situacao==='ULTRAPASSADA_SEM_REGISTRO'?'−':'○'}}</span><div><strong>{{labels[step.status]}}</strong><span>{{situations[step.situacao]}}</span></div></li>}</ol>`})
export class OrderTimeline {
 steps=input.required<PublicOrder['etapas']>();labels=STATUS_LABEL;
 situations={CONCLUIDA:'Etapa registrada',ATUAL:'Status atual',ULTRAPASSADA_SEM_REGISTRO:'Ultrapassada sem registro',PENDENTE:'Sem registro desta etapa'};
}
