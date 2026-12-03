import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Productos } from '../../services/productos';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro {
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private productosService = inject(Productos);

  // Campos requeridos para el registro
  nombre = '';
  correo = '';
  telefono = '';
  direccion = '';
  password = '';
  confirmarPassword = '';

  // Estados de validación y carga
  cargando = false;
  mensajeError = '';

  // Valida los datos y envía el registro al backend
  registrarCuenta(): void {
    this.mensajeError = '';

    if (
      !this.nombre.trim() ||
      !this.correo.trim() ||
      !this.telefono.trim() ||
      !this.direccion.trim() ||
      !this.password
    ) {
      this.mensajeError = 'Por favor completa todos los campos obligatorios.';
      return;
    }

    if (this.password.length < 6) {
      this.mensajeError = 'La contraseña debe tener al menos 6 caracteres.';
      return;
    }

    if (this.password !== this.confirmarPassword) {
      this.mensajeError = 'Las contraseñas no coinciden.';
      return;
    }

    this.cargando = true;

    this.productosService
      .registrarUsuario({
        nombre: this.nombre.trim(),
        correo: this.correo.trim(),
        telefono: this.telefono.trim(),
        direccion: this.direccion.trim(),
        password: this.password,
      })
      .subscribe({
        next: () => {
          this.cargando = false;
          this.router.navigate(['/catalogo']);
        },
        error: (err) => {
          this.cargando = false;
          this.mensajeError = err.error?.mensaje || 'No se pudo completar el registro.';
          this.cdr.detectChanges();
        },
      });
  }

  // Regresa a la pantalla de inicio de sesión
  irALogin(): void {
    this.router.navigate(['/login']);
  }
}