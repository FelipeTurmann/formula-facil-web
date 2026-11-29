import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../auth/auth.service';
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const administrative = /^\/api\/v1\/(auth\/me|pedidos|dashboard|usuarios)(\/|\?|$)/.test(req.url);
  const token = administrative ? auth.token() : null;
  return next(token ? req.clone({setHeaders:{Authorization: 'Bearer ' + token}}) : req).pipe(catchError(error => {
    if (administrative && error.status === 401) auth.logout();
    return throwError(() => error);
  }));
};
