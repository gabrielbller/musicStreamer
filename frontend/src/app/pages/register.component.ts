import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink, IconComponent],
  template: `
    <div class="auth">
      <div class="brand-panel">
        <div class="brand"><span class="logo"><app-icon name="music" [size]="20" /></span> Music Streamer</div>
        <h2>Comece a ouvir hoje.</h2>
        <ul>
          <li><app-icon name="check" [size]="18" /> Crie sua conta em segundos</li>
          <li><app-icon name="check" [size]="18" /> Escolha um plano e ouça sem limites</li>
          <li><app-icon name="check" [size]="18" /> Monte playlists e importe músicas</li>
        </ul>
      </div>

      <div class="form-panel">
        <div class="form-card">
          <h1>Criar conta</h1>
          <form (ngSubmit)="submit()">
            <div class="field">
              <label>Nome</label>
              <input class="input" name="name" [(ngModel)]="name" required placeholder="Seu nome" />
            </div>
            <div class="field">
              <label>E-mail</label>
              <input class="input" type="email" name="email" [(ngModel)]="email" required placeholder="voce@email.com" />
            </div>
            <div class="field">
              <label>Senha (mín. 6 caracteres)</label>
              <input class="input" type="password" name="password" [(ngModel)]="password" required minlength="6" placeholder="••••••••" />
            </div>
            @if (error) { <p class="error">{{ error }}</p> }
            <button class="btn btn-primary" type="submit" style="width:100%; margin-top:6px" [disabled]="loading">
              {{ loading ? 'Criando…' : 'Cadastrar' }}
            </button>
          </form>
          <p class="muted center" style="margin-top:18px">
            Já tem conta? <a routerLink="/login" class="btn-link">Entrar</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth { min-height: calc(100vh - 120px); display: grid; grid-template-columns: 1.1fr 1fr;
      border-radius: 18px; overflow: hidden; border: 1px solid var(--border); }
    .brand-panel {
      padding: 48px 40px; color: #eafff2;
      background: radial-gradient(900px 500px at 20% 10%, #1f6b41, #0a3b22 70%);
      display: flex; flex-direction: column; gap: 18px;
    }
    .brand-panel .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 1.25rem; }
    .brand-panel .brand .logo { width: 34px; height: 34px; border-radius: 9px; display: grid; place-items: center;
      background: var(--accent); color: #07210f; }
    .brand-panel h2 { font-size: 2rem; line-height: 1.15; margin-top: 8px; max-width: 360px; }
    .brand-panel ul { list-style: none; padding: 0; margin: auto 0 0; display: grid; gap: 12px; }
    .brand-panel li { display: flex; align-items: center; gap: 10px; color: #c7f6db; }
    .brand-panel li app-icon { color: var(--accent); }

    .form-panel { background: var(--panel); display: grid; place-items: center; padding: 36px; }
    .form-card { width: 100%; max-width: 360px; }
    .form-card h1 { font-size: 1.8rem; margin-bottom: 8px; }
    .field { margin: 14px 0; }
    .field label { display: block; margin-bottom: 6px; color: var(--muted); font-size: .85rem; }
    @media (max-width: 820px) {
      .auth { grid-template-columns: 1fr; }
      .brand-panel { display: none; }
    }
  `]
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router, private toast: ToastService) {}

  submit(): void {
    this.error = '';
    this.loading = true;
    this.auth.register(this.name, this.email, this.password).subscribe({
      next: () => { this.toast.success('Conta criada! Escolha um plano para começar.'); this.router.navigate(['/plans']); },
      error: (e) => { this.error = e?.error?.detail ?? 'Falha no cadastro.'; this.loading = false; }
    });
  }
}
