import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verificar-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './verificar-email.html',
  styleUrl: './verificar-email.css'
})
export class VerificarEmail implements OnInit {
  private route = inject(ActivatedRoute);
  private authService = inject(AuthService);

  estado = signal<'cargando' | 'exito' | 'error'>('cargando');
  mensaje = signal<string>('Verificando tu cuenta...');

  ngOnInit(): void {
    const token = this.route.snapshot.paramMap.get('token');

    if (!token) {
      this.estado.set('error');
      this.mensaje.set('Enlace de verificación no válido.');
      return;
    }

    this.authService.verificarEmail(token).subscribe({
      next: () => {
        this.estado.set('exito');
        this.mensaje.set('¡Tu correo ha sido verificado con éxito!');
      },
      error: (err) => {
        this.estado.set('error');
        this.mensaje.set(
          err.error?.error ||
          'No se pudo verificar la cuenta o el enlace expiró.'
        );
      }
    });
  }
}