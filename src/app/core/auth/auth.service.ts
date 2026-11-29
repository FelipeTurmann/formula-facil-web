import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { LoginResponse, User } from '../models';
@Injectable({providedIn: 'root'})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private accessToken = signal<string | null>(null);
  private expiry = 0;
  readonly user = signal<User | null>(null);
  token(): string | null { return Date.now() < this.expiry ? this.accessToken() : null; }
  login(email: string, senha: string) {
    return this.http.post<LoginResponse>('/api/v1/auth/login', {email, senha}).pipe(tap(r => {
      this.accessToken.set(r.accessToken); this.expiry = Date.now() + r.expiresIn * 1000; this.user.set(r.usuario);
    }));
  }
  logout(): void { this.accessToken.set(null); this.user.set(null); this.expiry = 0; void this.router.navigateByUrl('/login'); }
}
