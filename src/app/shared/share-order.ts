import {Component,input,signal} from '@angular/core';
import {MatButtonModule} from '@angular/material/button';
export function whatsAppUrl(phone:string,code:string,origin:string):string {
 const link=origin+'/acompanhar/'+encodeURIComponent(code);
 return 'https://wa.me/55'+phone.replace(/\D/g,'')+'?text='+encodeURIComponent('Olá! Acompanhe seu pedido na Fórmula Fácil: '+link+' — Código: '+code);
}
@Component({selector:'ff-share-order',imports:[MatButtonModule],template:`<div class="share-actions"><button mat-stroked-button type="button" (click)="copy(code())">Copiar código</button><button mat-stroked-button type="button" (click)="copy(link())">Copiar link</button><a mat-flat-button [href]="whatsapp()" target="_blank" rel="noopener noreferrer">Compartilhar no WhatsApp ↗</a></div><p class="muted small">O WhatsApp abrirá uma mensagem pronta. Confira o destinatário e confirme o envio manualmente.</p>@if(feedback()){<p role="status">{{feedback()}}</p>}`})
export class ShareOrder {
 code=input.required<string>();phone=input.required<string>();feedback=signal('');
 link():string{return window.location.origin+'/acompanhar/'+encodeURIComponent(this.code());}
 whatsapp():string{return whatsAppUrl(this.phone(),this.code(),window.location.origin);}
 async copy(value:string):Promise<void>{try{await navigator.clipboard.writeText(value);this.feedback.set('Copiado para a área de transferência.');}catch{this.feedback.set('Não foi possível copiar automaticamente. Selecione e copie o código exibido.');}}
}
