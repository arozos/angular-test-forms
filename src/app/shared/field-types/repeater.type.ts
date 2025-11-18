import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormArray } from '@angular/forms';
import { FieldType, FieldTypeConfig, FormlyModule } from '@ngx-formly/core';

@Component({
  selector: 'formly-repeater',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormlyModule],
  template: `
    <div class="form-group">
      <label 
        *ngIf="props['label']" 
        class="form-label"
      >
        {{ props['label'] }}
        <span *ngIf="props['required']" class="text-danger">*</span>
      </label>

      <div class="repeater-container">
        <div 
          *ngFor="let item of field.fieldGroup; let i = index" 
          class="repeater-item"
        >
          <div class="repeater-item-header">
            <span class="item-number">{{ i + 1 }}</span>
            <button 
              type="button" 
              class="btn btn-sm btn-danger"
              (click)="remove(i)"
              [disabled]="field.fieldGroup?.length === props['minItems']"
            >
              Remove
            </button>
          </div>
          <formly-field [field]="item"></formly-field>
        </div>

        <button 
          type="button" 
          class="btn btn-sm btn-primary mt-2"
          (click)="add()"
          [disabled]="field.fieldGroup?.length === props['maxItems']"
        >
          + Add {{ props['addText'] || 'Item' }}
        </button>
      </div>

      <small *ngIf="props['helpText']" class="form-text text-muted">
        {{ props['helpText'] }}
      </small>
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

    .repeater-container {
      border: 1px solid #dee2e6;
      padding: 1rem;
      border-radius: 0.25rem;
      background: #f8f9fa;
    }

    .repeater-item {
      background: white;
      padding: 1rem;
      margin-bottom: 1rem;
      border-radius: 0.25rem;
      border: 1px solid #dee2e6;
    }

    .repeater-item:last-of-type {
      margin-bottom: 0;
    }

    .repeater-item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 1px solid #dee2e6;
    }

    .item-number {
      font-weight: 600;
      color: #495057;
    }

    .btn {
      padding: 0.25rem 0.75rem;
      font-size: 0.875rem;
      border-radius: 0.25rem;
      border: none;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-sm {
      padding: 0.25rem 0.5rem;
      font-size: 0.875rem;
    }

    .btn-primary {
      background-color: #0d6efd;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #0b5ed7;
    }

    .btn-danger {
      background-color: #dc3545;
      color: white;
    }

    .btn-danger:hover:not(:disabled) {
      background-color: #bb2d3b;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .mt-2 {
      margin-top: 0.5rem;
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
export class RepeaterType extends FieldType<FieldTypeConfig> {
  add(): void {
    const formArray = this.formControl as unknown as FormArray;
    const maxItems = this.props['maxItems'] as number;
    
    if (!maxItems || formArray.length < maxItems) {
      (this.field as any).options?.fieldChanges?.next({
        type: 'add',
        field: this.field
      });
    }
  }

  remove(i: number): void {
    const formArray = this.formControl as unknown as FormArray;
    const minItems = this.props['minItems'] as number || 0;
    
    if (formArray.length > minItems) {
      (this.field as any).options?.fieldChanges?.next({
        type: 'remove',
        field: this.field,
        index: i
      });
    }
  }
}

