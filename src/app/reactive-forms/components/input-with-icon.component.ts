import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { BaseControlValueAccessor } from './base-control-value-accessor.component';

export type IconPosition = 'left' | 'right' | 'left-inline' | 'right-inline';
export type LabelPosition = 'top' | 'placeholder';

export interface IconConfig {
  name: string;
  position: IconPosition;
  clickable?: boolean;
  onClick?: () => void;
  svgContent?: string;
}

@Component({
  selector: 'app-input-with-icon',
  standalone: true,
  imports: [CommonModule],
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

      <div class="input-wrapper" [ngClass]="getInputWrapperClass()">
        <!-- Left external icon -->
        <div 
          *ngIf="hasIcon('left')" 
          class="icon-container icon-left"
          [class.clickable]="getIcon('left')?.clickable"
          (click)="onIconClick(getIcon('left'))"
        >
          <span [innerHTML]="getIcon('left')?.svgContent || getIcon('left')?.name"></span>
        </div>

        <!-- Left inline icon -->
        <div 
          *ngIf="hasIcon('left-inline')" 
          class="icon-inline icon-left-inline"
          [class.clickable]="getIcon('left-inline')?.clickable"
          (click)="onIconClick(getIcon('left-inline'))"
        >
          <span [innerHTML]="getIcon('left-inline')?.svgContent || getIcon('left-inline')?.name"></span>
        </div>

        <!-- Input field -->
        <input
          [id]="inputId"
          [type]="inputType"
          [value]="value"
          [placeholder]="getPlaceholder()"
          [class]="className"
          [attr.maxlength]="maxLength"
          [attr.minlength]="minLength"
          [readonly]="readonly"
          [disabled]="disabled"
          [class.with-left-inline-icon]="hasIcon('left-inline')"
          [class.with-right-inline-icon]="hasIcon('right-inline')"
          [class.is-invalid]="isInvalid"
          (input)="onInput($event)"
          (blur)="onBlur()"
        />

        <!-- Right inline icon -->
        <div 
          *ngIf="hasIcon('right-inline')" 
          class="icon-inline icon-right-inline"
          [class.clickable]="getIcon('right-inline')?.clickable"
          (click)="onIconClick(getIcon('right-inline'))"
        >
          <span [innerHTML]="getIcon('right-inline')?.svgContent || getIcon('right-inline')?.name"></span>
        </div>

        <!-- Right external icon -->
        <div 
          *ngIf="hasIcon('right')" 
          class="icon-container icon-right"
          [class.clickable]="getIcon('right')?.clickable"
          (click)="onIconClick(getIcon('right'))"
        >
          <span [innerHTML]="getIcon('right')?.svgContent || getIcon('right')?.name"></span>
        </div>
      </div>

      <!-- Prefix/Suffix text -->
      <div *ngIf="prefix || suffix" class="input-addons">
        <span *ngIf="prefix" class="input-prefix">{{ prefix }}</span>
        <span *ngIf="suffix" class="input-suffix">{{ suffix }}</span>
      </div>

      <!-- Help text -->
      <small *ngIf="helpText" class="form-text text-muted">
        {{ helpText }}
      </small>

      <!-- Error message -->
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
      display: flex;
      align-items: center;
      gap: 0.5rem;
      position: relative;
    }

    .icon-container {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0.5rem;
      background: #f8f9fa;
      border: 1px solid #ced4da;
      border-radius: 0.25rem;
      min-width: 40px;
      height: 38px;
    }

    .icon-left {
      border-top-right-radius: 0;
      border-bottom-right-radius: 0;
    }

    .icon-right {
      border-top-left-radius: 0;
      border-bottom-left-radius: 0;
    }

    .icon-inline {
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      padding: 0 0.75rem;
      pointer-events: none;
      z-index: 2;
    }

    .icon-left-inline {
      left: 0;
    }

    .icon-right-inline {
      right: 0;
    }

    .icon-inline.clickable {
      pointer-events: all;
      cursor: pointer;
    }

    .clickable {
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .clickable:hover {
      background-color: #e9ecef;
    }

    input.with-left-inline-icon {
      padding-left: 2.5rem;
    }

    input.with-right-inline-icon {
      padding-right: 2.5rem;
    }

    .form-control {
      flex: 1;
      display: block;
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

    .form-control.is-invalid:focus {
      border-color: #dc3545;
      box-shadow: 0 0 0 0.2rem rgba(220, 53, 69, 0.25);
    }

    .input-addons {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.25rem;
      font-size: 0.875rem;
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
  `],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputWithIconComponent),
      multi: true
    }
  ]
})
export class InputWithIconComponent extends BaseControlValueAccessor<string> {
  @Input() label?: string;
  @Input() labelPosition: LabelPosition = 'top';
  @Input() placeholder?: string;
  @Input() inputType: string = 'text';
  @Input() required = false;
  @Input() readonly = false;
  @Input() className = 'form-control';
  @Input() maxLength?: number;
  @Input() minLength?: number;
  @Input() icons?: IconConfig[];
  @Input() prefix?: string;
  @Input() suffix?: string;
  @Input() helpText?: string;
  @Input() errorMessage?: string;
  @Input() isInvalid = false;
  @Input() inputId = `input-${Math.random().toString(36).substr(2, 9)}`;

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.updateValue(target.value);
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

  hasIcon(position: IconPosition): boolean {
    return this.icons?.some(icon => icon.position === position) || false;
  }

  getIcon(position: IconPosition): IconConfig | undefined {
    return this.icons?.find(icon => icon.position === position);
  }

  onIconClick(icon: IconConfig | undefined): void {
    if (icon?.clickable && icon?.onClick) {
      icon.onClick();
    }
  }

  getInputWrapperClass(): string {
    const classes: string[] = [];
    
    if (this.hasIcon('left')) {
      classes.push('with-left-icon');
    }
    
    if (this.hasIcon('right')) {
      classes.push('with-right-icon');
    }

    return classes.join(' ');
  }
}

