import { Component, Input, OnInit, forwardRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Observable, of, Subject } from 'rxjs';
import { debounceTime, switchMap, startWith, takeUntil } from 'rxjs/operators';
import { BaseControlValueAccessor } from './base-control-value-accessor.component';

export interface SelectOption {
  label: string;
  value: any;
  disabled?: boolean;
  group?: string;
  [key: string]: any;
}

@Component({
  selector: 'app-enhanced-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="form-group">
      <label 
        *ngIf="label" 
        [for]="selectId" 
        class="form-label"
      >
        {{ label }}
        <span *ngIf="required" class="text-danger">*</span>
      </label>

      <div class="select-wrapper">
        <!-- Search input for searchable select -->
        <input
          *ngIf="searchable"
          type="text"
          class="form-control search-input"
          [placeholder]="'Search ' + (label || 'options') + '...'"
          [(ngModel)]="searchTerm"
          (ngModelChange)="onSearch($event)"
        />

        <!-- Select element -->
        <select
          [id]="selectId"
          [value]="value"
          [class]="className"
          [multiple]="multiple"
          [disabled]="disabled"
          [class.is-invalid]="isInvalid"
          [attr.size]="multiple ? 5 : undefined"
          (change)="onSelectChange($event)"
          (blur)="onBlur()"
        >
          <option *ngIf="!multiple" value="">
            {{ placeholder || 'Select an option' }}
          </option>

          <ng-container *ngIf="!groupBy">
            <option 
              *ngFor="let option of filteredOptions$ | async" 
              [value]="getOptionValue(option)"
              [disabled]="option.disabled"
            >
              {{ getOptionLabel(option) }}
            </option>
          </ng-container>

          <ng-container *ngIf="groupBy">
            <optgroup 
              *ngFor="let group of groupedOptions$ | async" 
              [label]="group.label"
            >
              <option 
                *ngFor="let option of group['options']" 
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
          *ngIf="clearable && value"
          type="button"
          class="btn-clear"
          (click)="clearValue()"
          title="Clear selection"
        >
          ×
        </button>
      </div>

      <!-- Help text -->
      <small *ngIf="helpText" class="form-text text-muted">
        {{ helpText }}
      </small>

      <!-- Error message -->
      <div *ngIf="isInvalid && errorMessage" class="invalid-feedback d-block">
        {{ errorMessage }}
      </div>

      <!-- Selected items display for multiple select -->
      <div *ngIf="multiple && getArrayValue()?.length" class="selected-items">
        <span 
          *ngFor="let value of getArrayValue()" 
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
  `],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => EnhancedSelectComponent),
      multi: true
    }
  ]
})
export class EnhancedSelectComponent extends BaseControlValueAccessor<any> implements OnInit, OnDestroy {
  @Input() label?: string;
  @Input() placeholder?: string;
  @Input() required = false;
  @Input() multiple = false;
  @Input() searchable = false;
  @Input() clearable = false;
  @Input() groupBy?: string;
  @Input() bindLabel?: string;
  @Input() bindValue?: string;
  @Input() options: SelectOption[] | Observable<SelectOption[]> = [];
  @Input() loadOptions?: (search: string) => Observable<SelectOption[]>;
  @Input() className = 'form-control';
  @Input() helpText?: string;
  @Input() errorMessage?: string;
  @Input() isInvalid = false;
  @Input() selectId = `select-${Math.random().toString(36).substr(2, 9)}`;

  searchTerm = '';
  private searchSubject$ = new Subject<string>();
  filteredOptions$!: Observable<SelectOption[]>;
  groupedOptions$!: Observable<SelectOption[]>;
  private allOptions: SelectOption[] = [];
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.initializeOptions();
    this.setupSearch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeOptions(): void {
    if (this.options instanceof Observable) {
      this.options.pipe(takeUntil(this.destroy$)).subscribe(opts => {
        this.allOptions = opts;
        this.filteredOptions$ = of(opts);
        if (this.groupBy) {
          this.groupedOptions$ = of(this.groupOptions(opts));
        }
      });
    } else {
      this.allOptions = this.options || [];
      this.filteredOptions$ = of(this.allOptions);
      if (this.groupBy) {
        this.groupedOptions$ = of(this.groupOptions(this.allOptions));
      }
    }
  }

  private setupSearch(): void {
    if (this.searchable) {
      this.filteredOptions$ = this.searchSubject$.pipe(
        startWith(''),
        debounceTime(300),
        switchMap(term => {
          if (this.loadOptions) {
            return this.loadOptions(term) as Observable<SelectOption[]>;
          }
          return of(this.filterOptions(term));
        }),
        takeUntil(this.destroy$)
      ) as Observable<SelectOption[]>;

      if (this.groupBy) {
        this.groupedOptions$ = this.filteredOptions$.pipe(
          switchMap(opts => of(this.groupOptions(opts))),
          takeUntil(this.destroy$)
        );
      }
    }
  }

  private filterOptions(term: string): SelectOption[] {
    if (!term) {
      return this.allOptions;
    }

    const searchTerm = term.toLowerCase();
    return this.allOptions.filter(option => {
      const label = this.getOptionLabel(option).toLowerCase();
      return label.includes(searchTerm);
    });
  }

  private groupOptions(options: SelectOption[]): any[] {
    if (!this.groupBy) return [];
    
    const grouped = new Map<string, SelectOption[]>();

    options.forEach(option => {
      const groupKey = option[this.groupBy!] || 'Other';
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

  onSearch(term: string): void {
    this.searchSubject$.next(term);
  }

  onSelectChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    const selectedOptions = Array.from(target.selectedOptions);
    const values = selectedOptions.map(opt => opt.value);
    
    if (this.multiple) {
      this.updateValue(values);
    } else {
      this.updateValue(target.value || null);
    }
  }

  onBlur(): void {
    this.onTouched();
  }

  getOptionLabel(option: SelectOption): string {
    if (this.bindLabel && typeof option === 'object') {
      return option[this.bindLabel];
    }
    return option.label || option.toString();
  }

  getOptionValue(option: SelectOption): any {
    if (this.bindValue && typeof option === 'object') {
      return option[this.bindValue];
    }
    return option.value !== undefined ? option.value : option;
  }

  getSelectedLabel(value: any): string {
    const option = this.allOptions.find(opt => this.getOptionValue(opt) === value);
    return option ? this.getOptionLabel(option) : value;
  }

  clearValue(): void {
    this.updateValue(this.multiple ? [] : null);
    this.searchTerm = '';
  }

  removeValue(value: any): void {
    if (this.multiple && Array.isArray(this.value)) {
      const newValue = this.value.filter((v: any) => v !== value);
      this.updateValue(newValue);
    }
  }

  getArrayValue(): any[] {
    return Array.isArray(this.value) ? this.value : [];
  }
}

