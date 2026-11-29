import {TestBed} from '@angular/core/testing';
import {provideZonelessChangeDetection} from '@angular/core';
import {provideHttpClient} from '@angular/common/http';
import {provideHttpClientTesting,HttpTestingController} from '@angular/common/http/testing';
import {ActivatedRoute,convertToParamMap,provideRouter} from '@angular/router';
import {of} from 'rxjs';
import {Tracking} from './tracking';
import {whatsAppUrl} from '../../shared/share-order';
describe('Acompanhamento público',()=>{
 let http:HttpTestingController;
 beforeEach(()=>{TestBed.configureTestingModule({providers:[provideZonelessChangeDetection(),provideRouter([]),provideHttpClient(),provideHttpClientTesting(),{provide:ActivatedRoute,useValue:{paramMap:of(convertToParamMap({codigo:'codigo'}))}}]});http=TestBed.inject(HttpTestingController);});
 afterEach(()=>http.verify());
 const data={codigoAcompanhamento:'codigo',status:'PRONTO',previsaoEntrega:null,ultimaAtualizacao:'2026-11-07T20:00:00Z',etapas:[{status:'EM_PREPARACAO',concluida:false,situacao:'ULTRAPASSADA_SEM_REGISTRO'},{status:'PRONTO',concluida:true,situacao:'ATUAL'}]};
 it('FE-010 consulta exibe etapas puladas sem inventar conclusão',()=>{const f=TestBed.createComponent(Tracking);http.expectOne('/api/v1/public/pedidos/codigo').flush(data);f.detectChanges();expect(f.nativeElement.textContent).toContain('Ultrapassada sem registro');});
 it('FE-011 código inválido produz erro amigável',()=>{const c=TestBed.createComponent(Tracking).componentInstance;http.expectOne('/api/v1/public/pedidos/codigo').flush({},{status:404,statusText:'Not Found'});expect(c.error()).toContain('Confira o código');});
 it('FE-012 atualização é manual e FE-013 falha preserva dados',()=>{const c=TestBed.createComponent(Tracking).componentInstance;http.expectOne('/api/v1/public/pedidos/codigo').flush(data);http.expectNone('/api/v1/public/pedidos/codigo');c.refresh();http.expectOne('/api/v1/public/pedidos/codigo').error(new ProgressEvent('error'));expect(c.order()?.status).toBe('PRONTO');expect(c.error()).toContain('conexão');c.refresh();http.expectOne('/api/v1/public/pedidos/codigo').flush({...data,status:'ENTREGUE'});expect(c.order()?.status).toBe('ENTREGUE');});
 it('FE-015 link WhatsApp contém telefone, código e mensagem',()=>{const url=new URL(whatsAppUrl('41999999999','aB_-','http://localhost:4200'));expect(url.origin+url.pathname).toBe('https://wa.me/5541999999999');expect(url.searchParams.get('text')).toContain('http://localhost:4200/acompanhar/aB_-');});
});
