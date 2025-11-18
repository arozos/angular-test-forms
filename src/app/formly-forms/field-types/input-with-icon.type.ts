import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FieldType, FieldTypeConfig, FormlyModule } from '@ngx-formly/core';

@Component({
  selector: 'formly-input-with-icon',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormlyModule],
  template: `
    <div class="form-group">
      <label 
        *ngIf="props['labelPosition'] === 'top' && props['label']" 
        [for]="id" 
        class="form-label"
      >
        {{ props['label'] }}
        <span *ngIf="props['required']" class="text-danger">*</span>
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
          [id]="id"
          [type]="props['inputType'] || 'text'"
          [formControl]="formControl"
          [formlyAttributes]="field"
          [placeholder]="getPlaceholder()"
          [class]="props['className'] || 'form-control'"
          [attr.maxlength]="props['maxLength']"
          [attr.minlength]="props['minLength']"
          [readonly]="props['readonly']"
          [class.with-left-inline-icon]="hasIcon('left-inline')"
          [class.with-right-inline-icon]="hasIcon('right-inline')"
          [class.is-invalid]="showError"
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
      <div *ngIf="props['prefix'] || props['suffix']" class="input-addons">
        <span *ngIf="props['prefix']" class="input-prefix">{{ props['prefix'] }}</span>
        <span *ngIf="props['suffix']" class="input-suffix">{{ props['suffix'] }}</span>
      </div>

      <!-- Help text -->
      <small *ngIf="props['helpText']" class="form-text text-muted">
        {{ props['helpText'] }}
      </small>

      <!-- Error message -->
      <div *ngIf="showError" class="invalid-feedback d-block">
        <formly-validation-message [field]="field"></formly-validation-message>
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
  `]
})
export class InputWithIconType extends FieldType<FieldTypeConfig> {
  override get showError(): boolean {
    return !!(this.formControl && this.formControl.invalid && this.formControl.touched);
  }

  getPlaceholder(): string {
    if (this.props['labelPosition'] === 'placeholder' && this.props['label']) {
      return this.props['label'];
    }
    return this.props['placeholder'] || '';
  }

  hasIcon(position: string): boolean {
    const icons = this.props['icons'] as any[];
    return icons?.some(icon => icon.position === position) || false;
  }

  getIcon(position: string): any {
    const icons = this.props['icons'] as any[];
    return icons?.find(icon => icon.position === position);
  }

  onIconClick(icon: any): void {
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

