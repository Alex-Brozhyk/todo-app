import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  readonly passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

  form: FormGroup = this.fb.group({
    login: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.pattern(this.passwordPattern)]],
    rememberMe: [false]
  });

  showPassword = false;
  serverError = '';
  isLoading = false;

  ngOnInit(): void {
    const remembered = localStorage.getItem('rememberedLogin');
    if (remembered) {
      this.form.patchValue({ login: remembered, rememberMe: true });
    }
  }

  get loginCtrl() { return this.form.get('login')!; }
  get passwordCtrl() { return this.form.get('password')!; }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.serverError = '';

    const { login, password, rememberMe } = this.form.value;

    this.authService.login({ login, password }).subscribe({
      next: () => {
        if (rememberMe) {
          localStorage.setItem('rememberedLogin', login);
        } else {
          localStorage.removeItem('rememberedLogin');
        }
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.serverError = 'Invalid login or password';
        this.isLoading = false;
      }
    });
  }
}
