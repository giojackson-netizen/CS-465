import { Component, Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { tap } from 'rxjs';

@Injectable({providedIn: 'root'})
export class Session {
  readonly token = signal('');
  private timer?: number;
  constructor() {
    const saved = sessionStorage.getItem('travlr7');
    if (saved) this.save(saved);
  }
  save(token: string) {
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const ms = JSON.parse(atob(payload)).exp * 1000 - Date.now();
      if (!(ms > 0)) return this.logout();
      window.clearTimeout(this.timer);
      this.token.set(token);
      sessionStorage.setItem('travlr7', token);
      this.timer = window.setTimeout(() => this.logout(), ms);
    } catch { this.logout(); }
  }
  logout() {
    window.clearTimeout(this.timer);
    sessionStorage.removeItem('travlr7');
    this.token.set('');
  }
}

// Attach credentials only to the local Travlr API.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const url = new URL(req.url, location.href);
  const session = inject(Session);
  if (![location.origin, 'http://localhost:3000', 'http://127.0.0.1:3000'].includes(url.origin)
      || !url.pathname.startsWith('/api/trips') || !session.token()) return next(req);
  return next(req.clone({setHeaders: {Authorization: 'Bearer ' + session.token()}}))
    .pipe(tap({error: err => { if (err.status === 401) session.logout(); }}));
};

@Component({
  standalone: true, selector: 'travlr-login', imports: [FormsModule],
  styles: ['form{max-width:370px;margin:12vh auto;padding:30px;border:1px solid #ccc;border-radius:12px}input,button{display:block;width:100%;padding:10px;margin:8px 0 18px;box-sizing:border-box}button{background:#13575a;color:white;border:0;border-radius:6px}'],
  template: '<form (ngSubmit)="login()"><h1>Travlr Admin</h1><label>Email<input type="email" name="email" [(ngModel)]="email" autocomplete="username" required></label><label>Password<input type="password" name="password" [(ngModel)]="password" autocomplete="current-password" required></label><button>Log in</button><p role="alert">{{message}}</p></form>'
})
export class LoginComponent {
  private http = inject(HttpClient);
  private session = inject(Session);
  email = ''; password = ''; message = '';
  login() {
    this.http.post<{token:string}>('/api/login', {email:this.email, password:this.password})
      .subscribe({next: result => this.session.save(result.token),
        error: err => this.message = err.status === 0 || err.status >= 500 ?
          'Check the API connection.' : 'Check your email and password.'});
  }
}
