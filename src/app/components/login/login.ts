import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Productos } from '../../services/productos';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private productosService = inject(Productos);

  correo = '';
  password = '';
  mensajeError = '';

  iniciarSesion(): void {
    this.mensajeError = '';
    this.productosService.iniciarSesion(this.correo, this.password).subscribe({
      next: () => {
        this.router.navigate(['/catalogo']);
      },
      error: (err) => {
        this.mensajeError = err.error?.mensaje || 'No se pudo iniciar sesión';
        this.cdr.detectChanges();
      },
    });
  }
  // Navega al formulario de registro de nuevo usuario
  irARegistro(): void {
    this.router.navigate(['/registro']);
  }
}