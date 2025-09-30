import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Api {
  private baseUrl = 'http://localhost:8080/api'; // ton backend Spring Boot

  // Pour une URL d’images statiques si elles sont servies depuis /images/ par ex.
  readonly staticUrl = 'http://localhost:8080';

  constructor(private readonly http: HttpClient) {}

  getData() {
    return this.http.get(`${this.baseUrl}/example`);
  }

  postData(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/example`, payload);
  }
}
