import { Component, signal } from '@angular/core';
import { Auth } from '../../core/auth';
import { Router } from '@angular/router';
import { FormControl, FormGroup, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

type LoginForm = {
  email: FormControl<string>;
  password: FormControl<string>;
};

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})

export class Login {

  readonly error = signal<string | null>(null);
  readonly form: FormGroup<LoginForm>;

  constructor(
    private readonly fb: NonNullableFormBuilder,
    private readonly auth: Auth,
    private readonly router: Router
  ) {
    this.form = this.fb.group({
      email: this.fb.control('', [Validators.required, Validators.email]),
      password: this.fb.control('', [Validators.required]),
    });
  }

  submit(): void {
    this.error.set(null);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: user => { this.auth.setLoggedUser(user); this.router.navigateByUrl('/'); },
      error: () => this.error.set('Identifiants invalides')
    });
  }
}
