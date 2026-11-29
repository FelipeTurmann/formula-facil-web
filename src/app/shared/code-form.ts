import {Component,inject,signal} from '@angular/core';
import {Router} from '@angular/router';
import {FormControl,FormGroup,ReactiveFormsModule,Validators} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
@Component({selector:'ff-code-form',imports:[ReactiveFormsModule,MatButtonModule,MatFormFieldModule,MatInputModule],template:`
<form [formGroup]="form" (ngSubmit)="submit()"><mat-form-field appearance="outline"><mat-label>Código de acompanhamento</mat-label><input matInput formControlName="code" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="64"><mat-error>Informe o código de acompanhamento.</mat-error></mat-form-field>
<button mat-flat-button type="submit" class="full" [disabled]="busy()">Consultar pedido <span aria-hidden="true">→</span></button></form><p class="code-help">Use o código recebido da farmácia.<br>Você também pode acessar pelo link compartilhado.</p>`})
export class CodeForm {
 code=new FormControl('',{nonNullable:true,validators:[Validators.required]});private router=inject(Router);busy=signal(false);
 form=new FormGroup({code:this.code});
 submit():void{const code=this.code.value.trim();if(!code){this.code.setValue('');this.code.markAsTouched();return;}this.busy.set(true);void this.router.navigate(['/acompanhar',code]).finally(()=>this.busy.set(false));}
}
