import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";

@Component({
  selector: "app-angular-forms-view",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <h2>Angular Forms Test</h2>
    <form [formGroup]="form" (ngSubmit)="onSubmit()">
      <div style="margin-bottom: 1rem;">
        <label for="email">Email:</label>
        <input
          id="email"
          type="email"
          formControlName="email"
          style="display: block; width: 100%; max-width: 300px; padding: 0.5rem; margin-top: 0.25rem;"
        />
        <span
          *ngIf="form.get('email')?.invalid && form.get('email')?.touched"
          style="color: red; font-size: 0.875rem;"
        >
          Email is required and must be valid
        </span>
      </div>

      <div style="margin-bottom: 1rem;">
        <label for="name">Name:</label>
        <input
          id="name"
          type="text"
          formControlName="name"
          style="display: block; width: 100%; max-width: 300px; padding: 0.5rem; margin-top: 0.25rem;"
        />
        <span
          *ngIf="form.get('name')?.invalid && form.get('name')?.touched"
          style="color: red; font-size: 0.875rem;"
        >
          Name is required
        </span>
      </div>

      <div style="margin-bottom: 1rem;">
        <label>
          <input type="checkbox" formControlName="subscribe" />
          Subscribe to newsletter
        </label>
      </div>

      <button
        type="submit"
        [disabled]="form.invalid"
        style="padding: 0.5rem 1rem; background: #1976d2; color: white; border: none; border-radius: 4px; cursor: pointer;"
      >
        Submit
      </button>
    </form>

    <div
      *ngIf="submitted"
      style="margin-top: 1rem; padding: 1rem; background: #f0f0f0; border-radius: 4px;"
    >
      <h3>Form Submitted:</h3>
      <pre>{{ formValue | json }}</pre>
    </div>
  `,
  styles: [
    `
      label {
        font-weight: 500;
      }
      button:disabled {
        background: #ccc !important;
        cursor: not-allowed;
      }
    `,
  ],
})
export class AngularFormsViewComponent {
  form: FormGroup;
  submitted = false;
  formValue: any;

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      email: ["", [Validators.required, Validators.email]],
      name: ["", Validators.required],
      subscribe: [false],
    });
  }

  onSubmit() {
    if (this.form.valid) {
      this.formValue = this.form.value;
      this.submitted = true;
      console.log("Form submitted:", this.formValue);
    }
  }
}
