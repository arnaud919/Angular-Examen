import { Component, computed, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Auth } from '../../core/auth';
import { AbstractControl, FormControl, FormGroup, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';

type RegisterForm = {
  displayName: FormControl<string>;
  email: FormControl<string>;
  password: FormControl<string>;
  confirm: FormControl<string>;
};

function passwordsMatchValidator(group: AbstractControl<RegisterForm>): ValidationErrors | null {
  const pw = group.get('password')?.value;
  const cf = group.get('confirm')?.value;
  return pw && cf && pw !== cf ? { passwordMismatch: true } : null;
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
  readonly error = signal<string | null>(null);
  readonly form: FormGroup<RegisterForm>;

  constructor(
    private readonly fb: NonNullableFormBuilder,
    private readonly router: Router,
    private readonly auth: Auth
  ) {
    this.form = this.fb.group({
      displayName: this.fb.control('', [Validators.required, Validators.minLength(2)]),
      email: this.fb.control('', [Validators.required, Validators.email]),
      password: this.fb.control('', [Validators.required, Validators.minLength(4)]),
      confirm: this.fb.control('', [Validators.required]),
    }, { validators: [passwordsMatchValidator] });
  }

submit(): void {
    this.error.set(null);
    if (this.form.invalid) return;

    const { displayName, email, password } = this.form.getRawValue();

    this.auth.register({ displayName, email, password }).subscribe({
      next: () => this.router.navigateByUrl('/login'),
      error: () => this.error.set('Inscription impossible pour le moment.')
    });

    // Temporaire : on redirige vers /login
    this.router.navigateByUrl('/login');
  }
}
