import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { map, catchError, delay } from 'rxjs/operators';
import { AbstractValidationService, ValidationResponse } from '../core/services/abstract-validation.service';

/**
 * Example: Implementing AbstractValidationService for custom API validation
 * 
 * Use case: You have a specific backend API with its own validation endpoints
 * and response format that differs from the default implementation.
 */

interface CustomApiResponse {
  success: boolean;
  data?: any;
  error?: {
    code: string;
    message: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class CustomValidationService extends AbstractValidationService {
  private apiBaseUrl = 'https://api.example.com';

  constructor(private http: HttpClient) {
    super();
  }

  /**
   * Override the abstract method to implement your specific API logic
   */
  override validateField(
    endpoint: string,
    value: any,
    params?: Record<string, any>,
    method: 'GET' | 'POST' = 'POST'
  ): Observable<ValidationResponse> {
    const fullUrl = `${this.apiBaseUrl}${endpoint}`;
    const requestData = { value, ...params };

    return this.http.post<CustomApiResponse>(fullUrl, requestData).pipe(
      map(response => this.transformResponse(response)),
      catchError(error => this.handleError(error))
    );
  }

  /**
   * Transform your API's response format to ValidationResponse
   */
  private transformResponse(response: CustomApiResponse): ValidationResponse {
    if (response.success) {
      return { valid: true };
    } else {
      return {
        valid: false,
        errors: {
          [response.error?.code || 'invalid']: response.error?.message || 'Validation failed'
        }
      };
    }
  }

  /**
   * Handle API errors gracefully
   */
  private handleError(error: any): Observable<ValidationResponse> {
    console.error('Validation API error:', error);
    
    // Return valid by default on error to not block user
    // Or you could return an error based on your requirements
    return of({ valid: true });
  }

  /**
   * CUSTOM: Add specific validation methods for your app
   */
  validateUsername(username: string): Observable<ValidationResponse> {
    // Simulate API call
    return of({ valid: username !== 'admin' }).pipe(
      delay(300),
      map(result => ({
        valid: result.valid,
        errors: result.valid ? undefined : { usernameExists: 'Username already taken' }
      }))
    );
  }

  validateEmail(email: string): Observable<ValidationResponse> {
    // Simulate API call
    const validDomains = ['example.com', 'test.com'];
    const domain = email.split('@')[1];
    const isValid = validDomains.includes(domain);

    return of({
      valid: isValid,
      errors: isValid ? undefined : { invalidDomain: 'Email domain not allowed' }
    }).pipe(delay(300));
  }

  validatePromoCode(code: string): Observable<ValidationResponse> {
    // Simulate API call with error handling
    return this.http.post<CustomApiResponse>(`${this.apiBaseUrl}/validate/promo-code`, { code }).pipe(
      map(response => this.transformResponse(response)),
      catchError(() => of({
        valid: false,
        errors: { invalidPromoCode: 'Unable to verify promo code' }
      }))
    );
  }
}

/**
 * Usage in form configuration:
 * 
 * 1. Provide the service (it's already providedIn: 'root')
 * 
 * 2. Inject it where you build forms:
 * 
 *    constructor(private customValidator: CustomValidationService) {}
 * 
 * 3. Use in field config:
 * 
 *    {
 *      key: 'username',
 *      type: 'input-icon',
 *      props: { label: 'Username', required: true },
 *      asyncValidators: {
 *        validation: [
 *          (control) => {
 *            if (!control.value) return of(null);
 *            return this.customValidator.validateUsername(control.value).pipe(
 *              map(result => result.valid ? null : result.errors)
 *            );
 *          }
 *        ]
 *      }
 *    }
 * 
 * Or use the built-in createAsyncValidator:
 * 
 *    {
 *      key: 'username',
 *      type: 'input-icon',
 *      props: { label: 'Username' },
 *      asyncValidators: {
 *        validation: [
 *          this.customValidator.createAsyncValidator('/validate/username', 500)
 *        ]
 *      }
 *    }
 */

/**
 * Mock Server Example (for testing):
 */
@Injectable({
  providedIn: 'root'
})
export class MockValidationService extends AbstractValidationService {
  override validateField(
    endpoint: string,
    value: any,
    params?: Record<string, any>,
    method?: 'GET' | 'POST'
  ): Observable<ValidationResponse> {
    // Simulate network delay
    return of(this.getMockResponse(endpoint, value)).pipe(delay(500));
  }

  private getMockResponse(endpoint: string, value: any): ValidationResponse {
    // Mock different validation scenarios
    if (endpoint.includes('username')) {
      const takenUsernames = ['admin', 'root', 'user'];
      return {
        valid: !takenUsernames.includes(value.toLowerCase()),
        errors: takenUsernames.includes(value.toLowerCase())
          ? { usernameTaken: 'This username is already taken' }
          : undefined
      };
    }

    if (endpoint.includes('email')) {
      const takenEmails = ['test@example.com', 'admin@example.com'];
      return {
        valid: !takenEmails.includes(value.toLowerCase()),
        errors: takenEmails.includes(value.toLowerCase())
          ? { emailTaken: 'This email is already registered' }
          : undefined
      };
    }

    // Default: valid
    return { valid: true };
  }
}

/**
 * Switch between mock and real service in providers:
 * 
 * // For development:
 * providers: [
 *   { provide: AbstractValidationService, useClass: MockValidationService }
 * ]
 * 
 * // For production:
 * providers: [
 *   { provide: AbstractValidationService, useClass: CustomValidationService }
 * ]
 */

