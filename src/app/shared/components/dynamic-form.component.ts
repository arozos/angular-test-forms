import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule, FormlyFormOptions } from '@ngx-formly/core';
import { Subject, combineLatest } from 'rxjs';
import { takeUntil, debounceTime } from 'rxjs/operators';
import { ConditionalConfig } from '../../core/interfaces/form-field-config.interface';

@Component({
  selector: 'app-dynamic-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormlyModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <formly-form 
        [form]="form" 
        [fields]="fields" 
        [model]="model"
        [options]="options"
      ></formly-form>

      <div class="form-actions" *ngIf="!hideActions">
        <button 
          type="submit" 
          [disabled]="!form.valid || submitting"
          class="btn btn-primary"
        >
          {{ submitText }}
        </button>
        <button 
          type="button" 
          *ngIf="showReset"
          (click)="onReset()"
          class="btn btn-secondary"
        >
          {{ resetText }}
        </button>
      </div>
    </form>
  `,
  styles: [`
    .form-actions {
      margin-top: 1.5rem;
      display: flex;
      gap: 0.5rem;
    }

    .btn {
      padding: 0.5rem 1rem;
      font-size: 1rem;
      border-radius: 0.25rem;
      border: none;
      cursor: pointer;
      transition: all 0.2s;
    }

    .btn-primary {
      background-color: #0d6efd;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #0b5ed7;
    }

    .btn-secondary {
      background-color: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background-color: #5c636a;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class DynamicFormComponent implements OnInit, OnDestroy {
  @Input() fields: FormlyFieldConfig[] = [];
  @Input() model: any = {};
  @Input() form = new FormGroup({});
  @Input() options: FormlyFormOptions = {};
  @Input() submitText = 'Submit';
  @Input() resetText = 'Reset';
  @Input() showReset = true;
  @Input() hideActions = false;

  @Output() formSubmit = new EventEmitter<any>();
  @Output() formChange = new EventEmitter<any>();
  @Output() formReset = new EventEmitter<void>();

  submitting = false;
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.setupConditionalLogic();
    this.setupFormValueChanges();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private setupFormValueChanges(): void {
    this.form.valueChanges
      .pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(value => {
        this.formChange.emit(value);
      });
  }

  private setupConditionalLogic(): void {
    this.fields.forEach(field => {
      if (field.props?.['conditionalDisplay'] || field.props?.['conditionalValidation']) {
        this.setupFieldConditionals(field);
      }
    });
  }

  private setupFieldConditionals(field: FormlyFieldConfig): void {
    const conditionalDisplay = field.props?.['conditionalDisplay'] as ConditionalConfig[];
    const conditionalValidation = field.props?.['conditionalValidation'] as ConditionalConfig[];

    if (conditionalDisplay) {
      this.handleConditionalDisplay(field, conditionalDisplay);
    }

    if (conditionalValidation) {
      this.handleConditionalValidation(field, conditionalValidation);
    }
  }

  private handleConditionalDisplay(field: FormlyFieldConfig, conditions: ConditionalConfig[]): void {
    const dependentFields = conditions.map(c => c.field);
    
    combineLatest(
      dependentFields.map(fieldName => 
        this.form.get(fieldName)?.valueChanges || []
      )
    )
    .pipe(takeUntil(this.destroy$))
    .subscribe(() => {
      const shouldShow = this.evaluateConditions(conditions);
      
      if (field.props) {
        field.props['hide'] = !shouldShow;
      }

      if (!shouldShow && field.key) {
        this.form.get(field.key as string)?.setValue(null);
      }
    });
  }

  private handleConditionalValidation(field: FormlyFieldConfig, conditions: ConditionalConfig[]): void {
    const dependentFields = conditions.map(c => c.field);
    
    combineLatest(
      dependentFields.map(fieldName => 
        this.form.get(fieldName)?.valueChanges || []
      )
    )
    .pipe(takeUntil(this.destroy$))
    .subscribe(() => {
      const shouldValidate = this.evaluateConditions(conditions);
      const control = field.key ? this.form.get(field.key as string) : null;

      if (control) {
        if (shouldValidate) {
          control.enable();
        } else {
          control.disable();
        }
      }
    });
  }

  private evaluateConditions(conditions: ConditionalConfig[]): boolean {
    return conditions.every(condition => {
      const control = this.form.get(condition.field);
      const value = control?.value;

      switch (condition.operator) {
        case 'eq':
          return value === condition.value;
        case 'neq':
          return value !== condition.value;
        case 'gt':
          return value > condition.value;
        case 'lt':
          return value < condition.value;
        case 'gte':
          return value >= condition.value;
        case 'lte':
          return value <= condition.value;
        case 'in':
          return Array.isArray(condition.value) && condition.value.includes(value);
        case 'notIn':
          return Array.isArray(condition.value) && !condition.value.includes(value);
        case 'includes':
          return Array.isArray(value) && value.includes(condition.value);
        default:
          return false;
      }
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.submitting = true;
      this.formSubmit.emit(this.model);
      setTimeout(() => {
        this.submitting = false;
      }, 1000);
    } else {
      Object.keys(this.form.controls).forEach(key => {
        this.form.get(key)?.markAsTouched();
      });
    }
  }

  onReset(): void {
    this.form.reset();
    this.model = {};
    this.formReset.emit();
  }
}

