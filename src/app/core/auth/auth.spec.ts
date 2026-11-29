import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptors, HttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { authInterceptor } from '../interceptors/auth.interceptor';
import { authGuard, adminGuard } from '../guards/auth.guard';
import { Login } from '../../features/auth/login';
describe('Autenticação',()=>{
  let http:HttpTestingController; let auth:AuthService;
  beforeEach(()=>{TestBed.configureTestingModule({providers:[provideZonelessChangeDetection(),provideRouter([]),provideHttpClient(withInterceptors([authInterceptor])),provideHttpClientTesting()]});http=TestBed.inject(HttpTestingController);auth=TestBed.inject(AuthService);});
  afterEach(()=>http.verify());
  function login(){auth.login('farmaceutico@exemplo.com','senha').subscribe();http.expectOne('/api/v1/auth/login').flush({accessToken:'jwt',expiresIn:1800,usuario:{id:'1',nome:'Demo',perfil:'FARMACEUTICO'}});}
  it('FE-001 formulário vazio não chama API',()=>{const c=TestBed.createComponent(Login);c.componentInstance.submit();expect(c.componentInstance.form.invalid).toBe(true);http.expectNone('/api/v1/auth/login');});
  it('FE-002 login válido navega para dashboard',()=>{const router=TestBed.inject(Router);const navigate=vi.spyOn(router,'navigateByUrl').mockResolvedValue(true);const c=TestBed.createComponent(Login);c.componentInstance.form.setValue({email:'a@exemplo.com',senha:'senha'});c.componentInstance.submit();http.expectOne('/api/v1/auth/login').flush({accessToken:'jwt',expiresIn:1800,usuario:{perfil:'ADMIN'}});expect(navigate).toHaveBeenCalledWith('/admin');});
  it('FE-003 rota anônima exige login',()=>{const result=TestBed.runInInjectionContext(()=>authGuard({} as never,{} as never));expect(String(result)).toBe('/login');});
  it('FE-004 farmacêutico não acessa usuários',()=>{login();const result=TestBed.runInInjectionContext(()=>adminGuard({} as never,{} as never));expect(String(result)).toContain('acesso=negado');});
  it('token somente em memória e apenas em endpoints administrativos',()=>{login();const client=TestBed.inject(HttpClient);client.get('/api/v1/pedidos').subscribe();expect(http.expectOne('/api/v1/pedidos').request.headers.get('Authorization')).toBe('Bearer jwt');client.get('/api/v1/public/pedidos/codigo').subscribe();expect(http.expectOne('/api/v1/public/pedidos/codigo').request.headers.has('Authorization')).toBe(false);client.get('https://externo.invalid/api/v1/pedidos').subscribe();expect(http.expectOne('https://externo.invalid/api/v1/pedidos').request.headers.has('Authorization')).toBe(false);expect(sessionStorage.length).toBe(0);expect(localStorage.length).toBe(0);});
});
