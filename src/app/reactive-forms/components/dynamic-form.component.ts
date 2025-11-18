import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime } from 'rxjs/operators';
import { ConditionalFieldService, ConditionalFieldConfig } from '../services/conditional-field.service';

@Component({
  selector: 'app-reactive-dynamic-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <ng-content></ng-content>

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
export class ReactiveDynamicFormComponent implements OnInit, OnDestroy {
  @Input() form!: FormGroup;
  @Input() conditionalFields?: ConditionalFieldConfig[];
  @Input() submitText = 'Submit';
  @Input() resetText = 'Reset';
  @Input() showReset = true;
  @Input() hideActions = false;

  @Output() formSubmit = new EventEmitter<any>();
  @Output() formChange = new EventEmitter<any>();
  @Output() formReset = new EventEmitter<void>();

  submitting = false;
  private destroy$ = new Subject<void>();
  private cleanup?: () => void;

  constructor(private conditionalFieldService: ConditionalFieldService) {}

  ngOnInit(): void {
    this.setupFormValueChanges();
    this.setupConditionalFields();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.cleanup) {
      this.cleanup();
    }
  }

  private setupFormValueChanges(): void {
    this.form.valueChanges
      .pipe(takeUntil(this.destroy$), debounceTime(300))
      .subscribe(value => {
        this.formChange.emit(value);
      });
  }

  private setupConditionalFields(): void {
    if (this.conditionalFields && this.conditionalFields.length > 0) {
      this.cleanup = this.conditionalFieldService.setupConditionalFields(
        this.form,
        this.conditionalFields
      );
    }
  }

  onSubmit(): void {
    if (this.form.valid) {
      this.submitting = true;
      this.formSubmit.emit(this.form.value);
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
    this.formReset.emit();
  }

  isFieldVisible(fieldKey: string): boolean {
    if (!this.conditionalFields) return true;
    
    const config = this.conditionalFields.find(c => c.fieldKey === fieldKey);
    if (!config) return true;

    return this.conditionalFieldService.shouldShowField(this.form, config.rules);
  }
}

