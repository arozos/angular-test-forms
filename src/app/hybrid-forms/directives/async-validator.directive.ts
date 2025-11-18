import { Directive, Input, OnInit, OnDestroy } from '@angular/core';
import { AbstractControl, NG_VALIDATORS, Validator, ValidationErrors } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { AbstractValidationService } from '../../../core/services/abstract-validation.service';

@Directive({
  selector: '[appAsyncValidate]',
  standalone: true,
  providers: [
    {
      provide: NG_VALIDATORS,
      useExisting: AsyncValidatorDirective,
      multi: true
    }
  ]
})
export class AsyncValidatorDirective implements Validator, OnInit, OnDestroy {
  @Input() appAsyncValidate!: string; // endpoint
  @Input() appAsyncValidateDebounce: number = 300;
  @Input() appAsyncValidateMethod: 'GET' | 'POST' = 'POST';
  @Input() appAsyncValidateParams?: Record<string, any>;

  private control?: AbstractControl;

  constructor(private validationService: AbstractValidationService) {}

  ngOnInit(): void {
    // Directive is ready
  }

  ngOnDestroy(): void {
    // Cleanup if needed
  }

  validate(control: AbstractControl): Observable<ValidationErrors | null> {
    this.control = control;
    
    if (!control.value) {
      return of(null);
    }

    return this.validationService.validateField(
      this.appAsyncValidate,
      control.value,
      this.appAsyncValidateParams,
      this.appAsyncValidateMethod
    ).pipe(
      map(response => response.valid ? null : (response.errors || { invalid: true })),
      catchError(() => of(null))
    );
  }
}

