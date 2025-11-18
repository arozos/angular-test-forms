import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { FieldType, FieldTypeConfig, FormlyModule } from '@ngx-formly/core';
import { Observable, of, Subject } from 'rxjs';
import { debounceTime, switchMap, startWith } from 'rxjs/operators';

@Component({
  selector: 'formly-enhanced-select',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, FormlyModule],
  template: `
    <div class="form-group">
      <label 
        *ngIf="props['label']" 
        [for]="id" 
        class="form-label"
      >
        {{ props['label'] }}
        <span *ngIf="props['required']" class="text-danger">*</span>
      </label>

      <div class="select-wrapper">
        <!-- Search input for searchable select -->
        <input
          *ngIf="props['searchable']"
          type="text"
          class="form-control search-input"
          [placeholder]="'Search ' + (props['label'] || 'options') + '...'"
          (input)="onSearch($event)"
          [(ngModel)]="searchTerm"
        />

        <!-- Select element -->
        <select
          [id]="id"
          [formControl]="formControl"
          [formlyAttributes]="field"
          [class]="props['className'] || 'form-control'"
          [multiple]="props['multiple']"
          [class.is-invalid]="showError"
          [attr.size]="props['multiple'] ? 5 : undefined"
        >
          <option *ngIf="!props['multiple']" value="">
            {{ props['placeholder'] || 'Select an option' }}
          </option>

          <ng-container *ngIf="!props['groupBy']">
            <option 
              *ngFor="let option of filteredOptions$ | async" 
              [value]="getOptionValue(option)"
              [disabled]="option.disabled"
            >
              {{ getOptionLabel(option) }}
            </option>
          </ng-container>

          <ng-container *ngIf="props['groupBy']">
            <optgroup 
              *ngFor="let group of groupedOptions$ | async" 
              [label]="group.label"
            >
              <option 
                *ngFor="let option of group.options" 
                [value]="getOptionValue(option)"
                [disabled]="option.disabled"
              >
                {{ getOptionLabel(option) }}
              </option>
            </optgroup>
          </ng-container>
        </select>

        <!-- Clear button -->
        <button
          *ngIf="props['clearable'] && formControl.value"
          type="button"
          class="btn-clear"
          (click)="clearValue()"
          title="Clear selection"
        >
          ×
        </button>
      </div>

      <!-- Help text -->
      <small *ngIf="props['helpText']" class="form-text text-muted">
        {{ props['helpText'] }}
      </small>

      <!-- Error message -->
      <div *ngIf="showError" class="invalid-feedback d-block">
        <formly-validation-message [field]="field"></formly-validation-message>
      </div>

      <!-- Selected items display for multiple select -->
      <div *ngIf="props['multiple'] && formControl.value?.length" class="selected-items">
        <span 
          *ngFor="let value of formControl.value" 
          class="badge bg-primary me-1"
        >
          {{ getSelectedLabel(value) }}
          <button type="button" class="btn-close-badge" (click)="removeValue(value)">×</button>
        </span>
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

    .select-wrapper {
      position: relative;
    }

    .search-input {
      margin-bottom: 0.5rem;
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

    .btn-clear {
      position: absolute;
      right: 10px;
      top: 50%;
      transform: translateY(-50%);
      background: transparent;
      border: none;
      font-size: 1.5rem;
      line-height: 1;
      color: #6c757d;
      cursor: pointer;
      padding: 0;
      width: 20px;
      height: 20px;
    }

    .btn-clear:hover {
      color: #dc3545;
    }

    .selected-items {
      margin-top: 0.5rem;
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
    }

    .badge {
      display: inline-flex;
      align-items: center;
      padding: 0.25rem 0.5rem;
      font-size: 0.875rem;
      font-weight: 500;
      border-radius: 0.25rem;
    }

    .bg-primary {
      background-color: #0d6efd !important;
      color: white;
    }

    .btn-close-badge {
      background: transparent;
      border: none;
      color: white;
      font-size: 1.2rem;
      line-height: 1;
      margin-left: 0.25rem;
      cursor: pointer;
      padding: 0;
    }

    .btn-close-badge:hover {
      opacity: 0.75;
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

    .me-1 {
      margin-right: 0.25rem;
    }
  `]
})
export class EnhancedSelectType extends FieldType<FieldTypeConfig> implements OnInit {
  searchTerm = '';
  private searchSubject$ = new Subject<string>();
  filteredOptions$!: Observable<any[]>;
  groupedOptions$!: Observable<any[]>;
  private allOptions: any[] = [];

  ngOnInit(): void {
    this.initializeOptions();
    this.setupSearch();
  }

  private initializeOptions(): void {
    const options = this.props['options'];
    
    if (options instanceof Observable) {
      options.subscribe(opts => {
        this.allOptions = opts;
        this.filteredOptions$ = of(opts);
        if (this.props['groupBy']) {
          this.groupedOptions$ = of(this.groupOptions(opts));
        }
      });
    } else {
      this.allOptions = options || [];
      this.filteredOptions$ = of(this.allOptions);
      if (this.props['groupBy']) {
        this.groupedOptions$ = of(this.groupOptions(this.allOptions));
      }
    }
  }

  private setupSearch(): void {
    if (this.props['searchable']) {
      this.filteredOptions$ = this.searchSubject$.pipe(
        startWith(''),
        debounceTime(300),
        switchMap(term => {
          if (this.props['loadOptions']) {
            return this.props['loadOptions'](term) as Observable<any[]>;
          }
          return of(this.filterOptions(term));
        })
      ) as Observable<any[]>;

      if (this.props['groupBy']) {
        this.groupedOptions$ = this.filteredOptions$.pipe(
          switchMap(opts => of(this.groupOptions(opts)))
        );
      }
    }
  }

  private filterOptions(term: string): any[] {
    if (!term) {
      return this.allOptions;
    }

    const searchTerm = term.toLowerCase();
    return this.allOptions.filter(option => {
      const label = this.getOptionLabel(option).toLowerCase();
      return label.includes(searchTerm);
    });
  }

  private groupOptions(options: any[]): any[] {
    const groupBy = this.props['groupBy'] as string;
    const grouped = new Map<string, any[]>();

    options.forEach(option => {
      const groupKey = option[groupBy] || 'Other';
      if (!grouped.has(groupKey)) {
        grouped.set(groupKey, []);
      }
      grouped.get(groupKey)!.push(option);
    });

    return Array.from(grouped.entries()).map(([label, opts]) => ({
      label,
      options: opts
    }));
  }

  onSearch(event: Event): void {
    const term = (event.target as HTMLInputElement).value;
    this.searchTerm = term;
    this.searchSubject$.next(term);
  }

  getOptionLabel(option: any): string {
    const bindLabel = this.props['bindLabel'] as string;
    if (bindLabel && typeof option === 'object') {
      return option[bindLabel];
    }
    return option.label || option.toString();
  }

  getOptionValue(option: any): any {
    const bindValue = this.props['bindValue'] as string;
    if (bindValue && typeof option === 'object') {
      return option[bindValue];
    }
    return option.value !== undefined ? option.value : option;
  }

  getSelectedLabel(value: any): string {
    const option = this.allOptions.find(opt => this.getOptionValue(opt) === value);
    return option ? this.getOptionLabel(option) : value;
  }

  clearValue(): void {
    this.formControl.setValue(this.props['multiple'] ? [] : '');
    this.searchTerm = '';
  }

  removeValue(value: any): void {
    if (this.props['multiple']) {
      const currentValue = this.formControl.value || [];
      const newValue = currentValue.filter((v: any) => v !== value);
      this.formControl.setValue(newValue);
    }
  }

  override get showError(): boolean {
    return !!(this.formControl && this.formControl.invalid && this.formControl.touched);
  }
}

