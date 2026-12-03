import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Productos } from '../../services/productos';
import { Producto } from '../../models/producto.model';

@Component({
  selector: 'app-vender-producto',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vender-producto.html',
  styleUrl: './vender-producto.css',
})
export class VenderProducto implements OnInit {
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  productosService = inject(Productos);

  // Campos del formulario de publicación
  nombre = '';
  marca = '';
  categoria = 'Accesorios';
  precio: number | null = null;
  stock: number | null = 1;
  imagenPrincipal = '';
  imagenSecundaria = '';

  // Estados de la vista
  guardando = false;
  mensajeError = '';
  mensajeExito = '';
  misProductos: Producto[] = [];

  get esInvitado(): boolean {
    return this.productosService.configuracion.correo === 'invitado@electrosmart.com';
  }

  ngOnInit(): void {
    this.cargarMisPublicaciones();
  }

  // Filtra los productos publicados por el usuario actual
  cargarMisPublicaciones(): void {
    this.productosService.obtenerProductos().subscribe({
      next: (todos) => {
        const correoActual = this.productosService.configuracion.correo;
        this.misProductos = todos.filter((p) => p.vendedorCorreo === correoActual);
        this.cdr.detectChanges();
      },
    });
  }

  // Envía el nuevo producto al backend para guardarlo en Supabase
  publicar(): void {
    this.mensajeError = '';
    this.mensajeExito = '';

    if (this.esInvitado) {
      this.mensajeError = 'Debes iniciar sesión con una cuenta registrada para vender productos.';
      return;
    }

    if (
      !this.nombre.trim() ||
      !this.marca.trim() ||
      !this.categoria ||
      !this.precio ||
      this.precio <= 0 ||
      !this.stock ||
      this.stock < 1 ||
      !this.imagenPrincipal.trim()
    ) {
      this.mensajeError = 'Completa todos los campos obligatorios con valores válidos.';
      return;
    }

    const galeria = [this.imagenPrincipal.trim()];
    if (this.imagenSecundaria.trim()) {
      galeria.push(this.imagenSecundaria.trim());
    }

    this.guardando = true;

    this.productosService
      .publicarProducto({
        nombre: this.nombre.trim(),
        marca: this.marca.trim(),
        categoria: this.categoria,
        precio: Number(this.precio),
        stock: Number(this.stock),
        imagenPrincipal: this.imagenPrincipal.trim(),
        galeria,
      })
      .subscribe({
        next: (creado) => {
          this.guardando = false;
          this.mensajeExito = `¡Tu producto "${creado.nombre}" ya está publicado en el catálogo!`;
          this.misProductos.unshift(creado);

          // Limpiar formulario
          this.nombre = '';
          this.marca = '';
          this.precio = null;
          this.stock = 1;
          this.imagenPrincipal = '';
          this.imagenSecundaria = '';
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.guardando = false;
          this.mensajeError = err.error?.mensaje || 'No se pudo publicar el producto.';
          this.cdr.detectChanges();
        },
      });
  }

  volverCatalogo(): void {
    this.router.navigate(['/catalogo']);
  }

  verProducto(id: number): void {
    this.router.navigate(['/producto', id]);
  }

  irALogin(): void {
    this.router.navigate(['/login']);
  }
}