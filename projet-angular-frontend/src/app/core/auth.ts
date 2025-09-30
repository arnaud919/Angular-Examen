import { computed, Injectable, signal } from '@angular/core';
import { RegisterPayload, User } from './models';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, of, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Auth {
  currentUser = signal<User | null>(null);
  readonly isLogged = computed(() => this.currentUser() !== null);
  user: any;

  constructor(private readonly http: HttpClient) { }

  login(email: string, password: string) {
    const basic = 'Basic ' + btoa(`${email}:${password}`);
    const headers = new HttpHeaders().set('Authorization', basic);
    // L’API accepte GET /api/account pour s’authentifier (cookie de session émis)
    return this.http.get<User>('/api/account', { headers }).pipe();
  }

  /** Inscription d’un utilisateur (adapt/confirm l’URL si besoin) */
  register(payload: RegisterPayload) {
    // Beaucoup d’APIs renvoient le User créé ; sinon, change le type en void
    return this.http.post<User>('/api/user', payload);
  }

  /** <-- ICI : utiliser currentUser.set(...) */
  setLoggedUser(u: User | null) {
    this.currentUser.set(u);
  }

  /** <-- ICI aussi : currentUser.set(...) */
  me() {
    return this.http.get<User>('/api/account', { withCredentials: true }).pipe(
      tap(u => this.currentUser.set(u)),
      catchError(() => { this.currentUser.set(null); return of(null); })
    );
  }

  logout() {
    return this.http.post<void>('/api/logout', {});
  }
}
