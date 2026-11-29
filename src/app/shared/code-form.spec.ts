import {TestBed} from '@angular/core/testing';
import {provideZonelessChangeDetection} from '@angular/core';
import {provideRouter,Router} from '@angular/router';
import {CodeForm} from './code-form';
describe('Formulário de consulta pública',()=>{
 beforeEach(()=>TestBed.configureTestingModule({providers:[provideZonelessChangeDetection(),provideRouter([])]}));
 it('submissão do formulário navega sem recarregar a página',()=>{
  const navigate=vi.spyOn(TestBed.inject(Router),'navigate').mockResolvedValue(true);
  const f=TestBed.createComponent(CodeForm);f.detectChanges();
  f.componentInstance.code.setValue('  Codigo_123  ');
  f.nativeElement.querySelector('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
  expect(navigate).toHaveBeenCalledWith(['/acompanhar','Codigo_123']);
 });
 it('código vazio mostra erro e não navega',()=>{
  const navigate=vi.spyOn(TestBed.inject(Router),'navigate').mockResolvedValue(true);
  const f=TestBed.createComponent(CodeForm);f.componentInstance.code.setValue('   ');f.componentInstance.submit();f.detectChanges();
  expect(navigate).not.toHaveBeenCalled();expect(f.componentInstance.code.invalid).toBe(true);
  expect(f.nativeElement.textContent).toContain('Informe o código');
 });
});
