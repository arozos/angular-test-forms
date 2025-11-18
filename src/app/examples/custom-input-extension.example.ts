import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FormlyModule } from '@ngx-formly/core';
import { InputWithIconType } from '../shared/field-types/input-with-icon.type';

/**
 * Example: Extending InputWithIconType for one-off customization
 * 
 * Use case: You need a special input that has animation when focused,
 * or displays a character count, or has custom behavior that's specific
 * to one form and shouldn't be in the base component.
 */

@Component({
  selector: 'formly-input-with-character-count',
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
        <!-- Icons (inherited from parent) -->
        <div 
          *ngIf="hasIcon('left-inline')" 
          class="icon-inline icon-left-inline"
          [class.clickable]="getIcon('left-inline')?.clickable"
          (click)="onIconClick(getIcon('left-inline'))"
        >
          <span [innerHTML]="getIcon('left-inline')?.svgContent || getIcon('left-inline')?.name"></span>
        </div>

        <!-- Input with custom animation class -->
        <input
          [id]="id"
          [type]="props['inputType'] || 'text'"
          [formControl]="formControl"
          [formlyAttributes]="field"
          [placeholder]="getPlaceholder()"
          [class]="props['className'] || 'form-control'"
          [attr.maxlength]="props['maxLength']"
          [class.with-left-inline-icon]="hasIcon('left-inline')"
          [class.is-invalid]="showError"
          [class.animated-input]="true"
        />
      </div>

      <!-- Character Count (NEW FEATURE) -->
      <div *ngIf="props['maxLength']" class="character-count">
        {{ characterCount }} / {{ props['maxLength'] }}
        <span 
          *ngIf="isNearLimit" 
          class="warning-text"
        >
          ({{ remainingChars }} remaining)
        </span>
      </div>

      <!-- Error message -->
      <div *ngIf="showError" class="invalid-feedback d-block">
        <formly-validation-message [field]="field"></formly-validation-message>
      </div>
    </div>
  `,
  styles: [`
    /* Inherited styles plus custom ones */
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
      position: relative;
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

    .icon-inline.clickable {
      pointer-events: all;
      cursor: pointer;
    }

    input.with-left-inline-icon {
      padding-left: 2.5rem;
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
      transition: all 0.3s ease;
    }

    /* CUSTOM: Animated focus effect */
    .animated-input:focus {
      border-color: #80bdff;
      box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
      transform: scale(1.01);
    }

    /* CUSTOM: Character count styling */
    .character-count {
      font-size: 0.875rem;
      color: #6c757d;
      margin-top: 0.25rem;
      text-align: right;
    }

    .warning-text {
      color: #ffc107;
      font-weight: 500;
    }

    .form-control.is-invalid {
      border-color: #dc3545;
    }

    .invalid-feedback {
      color: #dc3545;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }

    .text-danger {
      color: #dc3545;
    }
  `]
})
export class InputWithCharacterCountType extends InputWithIconType {
  // NEW: Character count logic
  get characterCount(): number {
    return this.formControl.value?.length || 0;
  }

  get remainingChars(): number {
    const maxLength = this.props['maxLength'] as number;
    return maxLength - this.characterCount;
  }

  get isNearLimit(): boolean {
    const maxLength = this.props['maxLength'] as number;
    if (!maxLength) return false;
    return this.remainingChars <= maxLength * 0.2; // Warning at 20% remaining
  }

  // You can override parent methods for custom behavior
  override getPlaceholder(): string {
    const placeholder = super.getPlaceholder();
    return placeholder || 'Type something...';
  }
}

/**
 * To use this custom field type:
 * 
 * 1. Register it in formly.config.ts:
 * 
 *    types: [
 *      { name: 'input-character-count', component: InputWithCharacterCountType }
 *    ]
 * 
 * 2. Use it in your form config:
 * 
 *    {
 *      key: 'bio',
 *      type: 'input-character-count',
 *      props: {
 *        label: 'Bio',
 *        maxLength: 200,
 *        icons: [{ name: '✏️', position: 'left-inline' }]
 *      }
 *    }
 */

