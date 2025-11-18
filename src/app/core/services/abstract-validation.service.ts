import { Injectable } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { Observable, of, timer } from 'rxjs';
import { map, switchMap, catchError } from 'rxjs/operators';

export interface ValidationResponse {
  valid: boolean;
  errors?: Record<string, any>;
}

@Injectable({
  providedIn: 'root'
})
export abstract class AbstractValidationService {
  abstract validateField(
    endpoint: string,
    value: any,
    params?: Record<string, any>,
    method?: 'GET' | 'POST'
  ): Observable<ValidationResponse>;

  createAsyncValidator(
    endpoint: string,
    debounceTime: number = 300,
    params?: Record<string, any>,
    method: 'GET' | 'POST' = 'POST'
  ): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) {
        return of(null);
      }

      return timer(debounceTime).pipe(
        switchMap(() => this.validateField(endpoint, control.value, params, method)),
        map((response: ValidationResponse) => {
          return response.valid ? null : (response.errors || { invalid: true });
        }),
        catchError(() => of(null))
      );
    };
  }
}

