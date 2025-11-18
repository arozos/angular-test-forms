import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { BaseFormComponent } from '../core/base/base-form.component';
import { DynamicFormComponent } from '../shared/components/dynamic-form.component';
import { HttpClient } from '@angular/common/http';
import { takeUntil } from 'rxjs/operators';

/**
 * Example: Extending BaseFormComponent for one-off customization
 * 
 * Use case: You have a specific form that needs custom logic like:
 * - Auto-save drafts
 * - Special analytics tracking
 * - Custom business logic on field changes
 * - Integration with specific APIs
 */

@Component({
  selector: 'app-auto-save-registration-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormlyModule, DynamicFormComponent],
  template: `
    <div class="auto-save-form">
      <div class="header">
        <h2>Registration Form</h2>
        <div class="save-status">
          <span *ngIf="isSaving" class="badge badge-warning">Saving...</span>
          <span *ngIf="lastSaved && !isSaving" class="badge badge-success">
            Saved {{ lastSaved | date:'short' }}
          </span>
        </div>
      </div>

      <app-dynamic-form
        [fields]="fields"
        [model]="model"
        [form]="form"
        (formSubmit)="onFormSubmit($event)"
        (formChange)="onFormChange($event)"
      ></app-dynamic-form>

      <!-- Custom actions for this specific form -->
      <div class="custom-actions">
        <button 
          type="button" 
          class="btn btn-outline-secondary"
          (click)="loadDraft()"
        >
          Load Draft
        </button>
        <button 
          type="button" 
          class="btn btn-outline-danger"
          (click)="clearDraft()"
        >
          Clear Draft
        </button>
      </div>
    </div>
  `,
  styles: [`
    .auto-save-form {
      max-width: 600px;
      margin: 2rem auto;
      padding: 2rem;
      background: white;
      border-radius: 0.5rem;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
    }

    .header h2 {
      margin: 0;
    }

    .save-status {
      font-size: 0.875rem;
    }

    .badge {
      padding: 0.25rem 0.75rem;
      border-radius: 0.25rem;
      font-weight: 500;
    }

    .badge-warning {
      background: #ffc107;
      color: #000;
    }

    .badge-success {
      background: #198754;
      color: white;
    }

    .custom-actions {
      margin-top: 1rem;
      display: flex;
      gap: 0.5rem;
      padding-top: 1rem;
      border-top: 1px solid #dee2e6;
    }

    .btn {
      padding: 0.5rem 1rem;
      border-radius: 0.25rem;
      border: 1px solid;
      cursor: pointer;
      font-weight: 500;
      transition: all 0.2s;
    }

    .btn-outline-secondary {
      color: #6c757d;
      border-color: #6c757d;
      background: transparent;
    }

    .btn-outline-secondary:hover {
      background: #6c757d;
      color: white;
    }

    .btn-outline-danger {
      color: #dc3545;
      border-color: #dc3545;
      background: transparent;
    }

    .btn-outline-danger:hover {
      background: #dc3545;
      color: white;
    }
  `]
})
export class AutoSaveRegistrationFormComponent extends BaseFormComponent implements OnInit {
  // Custom properties for this specific form
  isSaving = false;
  lastSaved: Date | null = null;
  private autoSaveKey = 'registration_draft';
  private saveDebounceTimer: any;

  fields: FormlyFieldConfig[] = [];
  model: any = {};

  constructor(private http: HttpClient) {
    super();
  }

  ngOnInit(): void {
    this.setupForm();
    this.loadDraftIfExists();
    this.setupAutoSave();
  }

  private setupForm(): void {
    // Define form fields
    this.fields = [
      {
        key: 'firstName',
        type: 'input-icon',
        props: {
          label: 'First Name',
          labelPosition: 'top',
          required: true,
          icons: [{ name: '👤', position: 'left-inline' }]
        }
      },
      {
        key: 'lastName',
        type: 'input-icon',
        props: {
          label: 'Last Name',
          labelPosition: 'top',
          required: true,
          icons: [{ name: '👤', position: 'left-inline' }]
        }
      },
      {
        key: 'email',
        type: 'input-icon',
        props: {
          label: 'Email',
          labelPosition: 'top',
          inputType: 'email',
          required: true,
          icons: [{ name: '✉️', position: 'left-inline' }]
        },
        validators: {
          validation: [Validators.email]
        }
      }
    ];

    // Initialize form using base class helper
    this.form = new FormGroup({});
  }

  private setupAutoSave(): void {
    // CUSTOM: Auto-save on form changes
    this.form.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.scheduleAutoSave();
      });
  }

  private scheduleAutoSave(): void {
    // Debounce auto-save (save 2 seconds after last change)
    clearTimeout(this.saveDebounceTimer);
    this.saveDebounceTimer = setTimeout(() => {
      this.autoSaveDraft();
    }, 2000);
  }

  private autoSaveDraft(): void {
    if (this.form.dirty) {
      this.isSaving = true;
      const formData = this.getFormValue();
      
      // Save to localStorage (in real app: save to API)
      localStorage.setItem(this.autoSaveKey, JSON.stringify(formData));
      
      setTimeout(() => {
        this.isSaving = false;
        this.lastSaved = new Date();
      }, 500);
    }
  }

  private loadDraftIfExists(): void {
    const draft = localStorage.getItem(this.autoSaveKey);
    if (draft) {
      try {
        const data = JSON.parse(draft);
        this.model = data;
        this.patchFormValue(data);
      } catch (e) {
        console.error('Failed to load draft:', e);
      }
    }
  }

  // CUSTOM: Public method for this form
  loadDraft(): void {
    if (confirm('Load saved draft? This will overwrite current data.')) {
      this.loadDraftIfExists();
    }
  }

  // CUSTOM: Public method for this form
  clearDraft(): void {
    if (confirm('Clear saved draft?')) {
      localStorage.removeItem(this.autoSaveKey);
      this.resetForm();
      this.lastSaved = null;
      alert('Draft cleared');
    }
  }

  // Event handlers
  onFormChange(value: any): void {
    // CUSTOM: Track analytics on field changes
    console.log('Form changed:', value);
    // In real app: send to analytics service
  }

  onFormSubmit(data: any): void {
    console.log('Form submitted:', data);
    
    // CUSTOM: Clear draft on successful submission
    localStorage.removeItem(this.autoSaveKey);
    this.lastSaved = null;

    // In real app: submit to API
    // this.http.post('/api/register', data).subscribe(...)
  }

  // You have access to all BaseFormComponent methods:
  // - isFieldInvalid(fieldName)
  // - getFieldError(fieldName)
  // - markFormGroupTouched(formGroup)
  // - resetForm()
  // - getFormValue()
  // - patchFormValue(value)
}

/**
 * Key Benefits of Extending BaseFormComponent:
 * 
 * 1. Reuse common form logic (validation, error handling)
 * 2. Add specific functionality without modifying base
 * 3. Access to lifecycle hooks and cleanup (destroy$)
 * 4. Type-safe form operations
 * 5. Consistent form handling across app
 */

