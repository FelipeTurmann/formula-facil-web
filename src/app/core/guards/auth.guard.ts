import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';
export const authGuard: CanActivateFn = () => inject(AuthService).token() ? true : inject(Router).createUrlTree(['/login']);
export const adminGuard: CanActivateFn = () => inject(AuthService).user()?.perfil === 'ADMIN' ? true : inject(Router).createUrlTree(['/admin'], {queryParams:{acesso:'negado'}});
