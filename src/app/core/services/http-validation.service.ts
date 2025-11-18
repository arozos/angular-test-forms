import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { AbstractValidationService, ValidationResponse } from './abstract-validation.service';

@Injectable({
  providedIn: 'root'
})
export class HttpValidationService extends AbstractValidationService {
  constructor(private http: HttpClient) {
    super();
  }

  validateField(
    endpoint: string,
    value: any,
    params?: Record<string, any>,
    method: 'GET' | 'POST' = 'POST'
  ): Observable<ValidationResponse> {
    const requestParams = { ...params, value };

    if (method === 'GET') {
      let httpParams = new HttpParams();
      Object.keys(requestParams).forEach(key => {
        httpParams = httpParams.append(key, requestParams[key]);
      });

      return this.http.get<ValidationResponse>(endpoint, { params: httpParams }).pipe(
        catchError(() => of({ valid: true }))
      );
    } else {
      return this.http.post<ValidationResponse>(endpoint, requestParams).pipe(
        catchError(() => of({ valid: true }))
      );
    }
  }
}

