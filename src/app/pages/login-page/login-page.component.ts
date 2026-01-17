// src/app/pages/login/login.component.ts
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.scss',
})
export class LoginPageComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = false;
  errorMsg = '';

  form = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(4)]],
  });

  submit() {
    this.errorMsg = '';

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { username, password } = this.form.getRawValue();

    this.loading = true;
    this.auth.login(username!, password!).subscribe({
      next: ({ role }) => {
        this.loading = false;

        // Optional: role-based redirect
        // if (role === 'admin') this.router.navigate(['/add-product']);
        // else this.router.navigate(['/home']);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/home';
        this.router.navigateByUrl(returnUrl);

        this.router.navigate(['/home']);
      },
      error: (err) => {
        this.loading = false;
        // dummyjson returns 400 for invalid creds
        this.errorMsg = err?.error?.message || 'Login failed. Please check credentials.';
      },
    });
  }

  // quick helper for demo (optional)
  fillDemoUser() {
    // dummyjson demo creds (commonly used):
    // username: kminchelle
    // password: 0lelplR
    this.form.patchValue({ username: 'kminchelle', password: '0lelplR' });
  }
}
