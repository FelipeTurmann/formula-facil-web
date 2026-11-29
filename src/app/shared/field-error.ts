import { Component,input } from '@angular/core';
import { AbstractControl } from '@angular/forms';
@Component({selector:'ff-field-error',template:`{{message()}}`})
export class FieldError {
  control=input.required<AbstractControl>();
  message():string {
    const e=this.control().errors;
    if(e?.['server'])return e['server'];
    if(e?.['required'])return 'Este campo é obrigatório.';
    if(e?.['phone'])return 'Informe um telefone brasileiro com DDD.';
    if(e?.['past'] || e?.['matDatepickerMin'])return 'Escolha hoje ou uma data futura.';
    if(e?.['minlength'])return 'Informe pelo menos '+e['minlength'].requiredLength+' caracteres.';
    if(e?.['maxlength'])return 'Limite de '+e['maxlength'].requiredLength+' caracteres.';
    return 'Confira o valor informado.';
  }
}
