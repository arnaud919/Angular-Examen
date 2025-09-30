// Intercepteurs fonctionnels (Angular 20)
import { HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs/operators';

export const credentials: HttpInterceptorFn = (req, next) =>
  next(req.clone({ withCredentials: true }));

export const authErrors: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    tap({
      error: (err) => {
        // Évite de casser /api/account (login) et les images
        if (err.status === 401 && !req.url.includes('/api/account')) {
          // Rediriger vers /login de manière simple et traditionnelle
          location.href = '/login';
        }
      }
    })
  );
