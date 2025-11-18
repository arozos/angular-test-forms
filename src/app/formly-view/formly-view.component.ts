import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormlyFieldConfig, FormlyModule } from '@ngx-formly/core';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';

@Component({
  selector: 'app-formly-view',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormlyModule],
  template: `
    <h2>Formly Test</h2>
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <formly-form [form]="form" [fields]="fields" [model]="model"></formly-form>
      <button 
        type="submit" 
        [disabled]="form.invalid"
        class="btn btn-primary"
        style="margin-top: 1rem;"
      >
        Submit
      </button>
    </form>
    
    <div *ngIf="submitted" style="margin-top: 1rem; padding: 1rem; background: #f0f0f0; border-radius: 4px;">
      <h3>Form Submitted:</h3>
      <pre>{{ model | json }}</pre>
    </div>
  `,
  styles: [],
})
export class FormlyViewComponent {
  form = new FormGroup({});
  model: any = {};
  submitted = false;

  fields: FormlyFieldConfig[] = [
    {
      key: 'email',
      type: 'input',
      props: {
        label: 'Email address',
        placeholder: 'Enter email',
        required: true,
      },
      validators: {
        validation: ['email'],
      },
    },
    {
      key: 'name',
      type: 'input',
      props: {
        label: 'Name',
        placeholder: 'Enter your name',
        required: true,
      },
    },
    {
      key: 'subscribe',
      type: 'checkbox',
      props: {
        label: 'Subscribe to newsletter',
      },
    },
  ];

  onSubmit() {
    if (this.form.valid) {
      this.submitted = true;
      console.log('Form submitted:', this.model);
    }
  }
}
