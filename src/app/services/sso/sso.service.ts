import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SsoService {
  private readonly baseURL: string;
  appCode: number;

  constructor(
    private readonly http: HttpClient,
    @Inject('environment') private readonly env: any,
  ) {
    this.baseURL = this.env.ENV_SSO_BASE_URL;
    this.appCode = this.env.ENV_APP_CODE;

    // This way we ensure a consistent path managing
    if (this.baseURL.endsWith('/')) this.baseURL = this.baseURL.slice(0, -1);
  }

  renewToken(): Observable<string> {
    return this.http.post<string>(
      `${this.baseURL}/token/refresh`,
      {},
      { responseType: 'text' as 'json' },
    );
  }
}