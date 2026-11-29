import { Injectable,inject } from '@angular/core';
import { HttpClient,HttpParams } from '@angular/common/http';
import { Status,User } from '../models';
import { NewOrder,Order,OrderSummary,Page,PublicOrder } from '../order.models';
@Injectable({providedIn:'root'})
export class OrderApi {
  private http=inject(HttpClient);
  list(filters:Record<string,string|number>={}) { let params=new HttpParams();Object.entries(filters).forEach(([k,v])=>{if(v!=='')params=params.set(k,v);});return this.http.get<Page<OrderSummary>>('/api/v1/pedidos',{params}); }
  create(dto:NewOrder){return this.http.post<Order>('/api/v1/pedidos',dto);}
  detail(id:string){return this.http.get<Order>('/api/v1/pedidos/'+id);}
  advance(id:string,novoStatus:Status,versao:number){return this.http.patch('/api/v1/pedidos/'+id+'/status',{novoStatus,versao});}
  prediction(id:string,previsaoEntrega:string|null,versao:number){return this.http.patch<Order>('/api/v1/pedidos/'+id+'/previsao',{previsaoEntrega,versao});}
  cancel(id:string,motivo:string,versao:number){return this.http.post('/api/v1/pedidos/'+id+'/cancelamento',{motivo,versao});}
  publicOrder(code:string){return this.http.get<PublicOrder>('/api/v1/public/pedidos/'+encodeURIComponent(code));}
  dashboard(){return this.http.get<{total:number;porStatus:Record<Status,number>}>('/api/v1/dashboard/resumo');}
  users(){return this.http.get<User[]>('/api/v1/usuarios');}
}
