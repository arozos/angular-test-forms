import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IconDirective } from '../directives/icon.directive';

@Component({
  selector: 'app-hybrid-input',
  standalone: true,
  imports: [CommonModule, IconDirective],
  template: `
    <div class="form-group">
      <label 
        *ngIf="labelPosition === 'top' && label" 
        [for]="inputId" 
        class="form-label"
      >
        {{ label }}
        <span *ngIf="required" class="text-danger">*</span>
      </label>

      <div class="input-wrapper">
        <input
          [id]="inputId"
          [type]="inputType"
          [value]="value"
          [placeholder]="getPlaceholder()"
          [class]="className"
          [disabled]="disabled"
          [class.is-invalid]="isInvalid"
          (input)="onInput($event)"
          (blur)="onBlur()"
          [appIcon]="iconPosition"
          [icon]="icon || ''"
        />
      </div>

      <small *ngIf="helpText" class="form-text text-muted">
        {{ helpText }}
      </small>

      <div *ngIf="isInvalid && errorMessage" class="invalid-feedback d-block">
        {{ errorMessage }}
      </div>
    </div>
  `,
  styles: [`
    .form-group {
      margin-bottom: 1rem;
    }

    .form-label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 500;
    }

    .input-wrapper {
      position: relative;
    }

    .form-control {
      display: block;
      width: 100%;
      padding: 0.375rem 0.75rem;
      font-size: 1rem;
      line-height: 1.5;
      color: #212529;
      background-color: #fff;
      border: 1px solid #ced4da;
      border-radius: 0.25rem;
      transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
    }

    .form-control:focus {
      border-color: #80bdff;
      outline: 0;
      box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
    }

    .form-control.is-invalid {
      border-color: #dc3545;
    }

    .invalid-feedback {
      color: #dc3545;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .text-muted {
      color: #6c757d;
      font-size: 0.875rem;
      margin-top: 0.25rem;
      display: block;
    }

    .text-danger {
      color: #dc3545;
    }

    .icon {
      position: absolute;
      display: flex;
      align-items: center;
      padding: 0 0.75rem;
      height: 100%;
      pointer-events: none;
      z-index: 2;
    }

    .icon-left-inline {
      left: 0;
    }

    .icon-right-inline {
      right: 0;
    }
  `],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => HybridInputComponent),
      multi: true
    }
  ]
})
export class HybridInputComponent implements ControlValueAccessor {
  @Input() label?: string;
  @Input() labelPosition: 'top' | 'placeholder' = 'top';
  @Input() placeholder?: string;
  @Input() inputType: string = 'text';
  @Input() required = false;
  @Input() className = 'form-control';
  @Input() icon?: string;
  @Input() iconPosition: 'left' | 'right' | 'left-inline' | 'right-inline' = 'left-inline';
  @Input() helpText?: string;
  @Input() errorMessage?: string;
  @Input() isInvalid = false;
  @Input() inputId = `input-${Math.random().toString(36).substr(2, 9)}`;

  value: string = '';
  disabled = false;

  private onChange = (value: string) => {};
  private onTouched = () => {};

  writeValue(value: string): void {
    this.value = value || '';
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value = target.value;
    this.onChange(this.value);
  }

  onBlur(): void {
    this.onTouched();
  }

  getPlaceholder(): string {
    if (this.labelPosition === 'placeholder' && this.label) {
      return this.label;
    }
    return this.placeholder || '';
  }
}

