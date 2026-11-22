
import { Component } from '@angular/core';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-login-elegante',
  standalone: true,
  templateUrl: './login-elegante.component.html',
  styleUrl: './login-elegante.component.css'
})
export class LoginEleganteComponent {

  // Inicia la autenticación mediante Azure Easy Auth.
iniciarSesion(): void {

  // Desarrollo local
  if (!environment.production) {
    window.location.href = '/dashboard';
    return;
  }

  // Producción: conservar autenticación Azure actual
  const bffUrl =
    environment.apiUrl;

  const destino =
    `${window.location.origin}/dashboard`;

  const loginUrl =
    `${bffUrl}/.auth/login/leggaexternal` +
    `?post_login_redirect_uri=${encodeURIComponent(destino)}`;

  window.location.href = loginUrl;
}

}

