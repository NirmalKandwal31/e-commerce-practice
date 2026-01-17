// src/app/shared/services/auth.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';

export type AppRole = 'admin' | 'user';

const TOKEN_KEY = 'auth_token';
const ROLE_KEY = 'auth_role';
const USER_KEY = 'auth_user';

export interface DummyLoginResponse {
  id: number;
  username: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  gender?: string;
  image?: string;
  // token: string; // JWT
  accessToken: string; // alias
  refreshToken?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private baseUrl = 'https://dummyjson.com';

  // handy reactive auth state (optional, but useful)
  private _role$ = new BehaviorSubject<AppRole>(this.getStoredRole());
  role$ = this._role$.asObservable();

  private _isLoggedIn$ = new BehaviorSubject<boolean>(this.hasToken());
  isLoggedIn$ = this._isLoggedIn$.asObservable();

  login(username: string, password: string): Observable<{ token: string; role: AppRole; user: DummyLoginResponse }> {
    return this.http
      .post<DummyLoginResponse>(`${this.baseUrl}/auth/login`, {
        username,
        password,
        // dummyjson sometimes expects this flag to control cookie behavior; safe to include
        expiresInMins: 60
      })
      .pipe(
        map((res) => {
          const role: AppRole = this.decideRole(res.username, res.email);
          return { token: res.accessToken, role, user: res };
        }),
        tap(({ token, role, user }) => {
          localStorage.setItem(TOKEN_KEY, token);
          localStorage.setItem(ROLE_KEY, role);
          localStorage.setItem(USER_KEY, JSON.stringify(user));

          this._role$.next(role);
          this._isLoggedIn$.next(true);
        })
      );
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ROLE_KEY);
    localStorage.removeItem(USER_KEY);

    this._role$.next('user');
    this._isLoggedIn$.next(false);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  getRole(): AppRole {
    return this.getStoredRole();
  }

  isLoggedIn(): boolean {
    return this.hasToken();
  }

  getUser(): DummyLoginResponse | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  // ---------- helpers ----------
  private hasToken(): boolean {
    const t = localStorage.getItem(TOKEN_KEY);
    return !!t && t.length > 10;
  }

  private getStoredRole(): AppRole {
    const r = localStorage.getItem(ROLE_KEY);
    return (r === 'admin' || r === 'user') ? r : 'user';
  }

  // MVP rule: username "admin" => admin else user
  private decideRole(username?: string, email?: string): AppRole {
    const u = (username || '').toLowerCase();
    const e = (email || '').toLowerCase();

    if (u === 'michaelw' || e === 'admin@shop.com') return 'admin';
    return 'user';
  }
}
