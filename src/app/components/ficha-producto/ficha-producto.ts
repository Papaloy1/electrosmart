import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Producto } from '../../models/producto.model';
import { Productos } from '../../services/productos';
import { AgregarResena } from '../agregar-resena/agregar-resena';

@Component({
  selector: 'app-ficha-producto',
  standalone: true,
  imports: [CommonModule, AgregarResena],
  templateUrl: './ficha-producto.html',
  styleUrl: './ficha-producto.css',
})
export class FichaProducto implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  productosService = inject(Productos);

  producto: Producto | undefined;
  imagenActiva = '';
  mensajeConfirmacion = '';
  mostrarModalResena = false;

  ngOnInit(): void {
    this.cargarDetalleMixto();
  }

  // Carga el producto desde Supabase y sus reseñas desde MongoDB
  cargarDetalleMixto(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.productosService.obtenerProductoPorId(id).subscribe({
      next: (detalle) => {
        this.producto = detalle;
        if (!this.imagenActiva) {
          this.imagenActiva = detalle.imagenPrincipal;
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.router.navigate(['/catalogo']);
      },
    });
  }

  agregarAlCarrito(): void {
    if (!this.producto) {
      return;
    }
    this.productosService.agregarAlCarrito(this.producto);
    this.mensajeConfirmacion = `"${this.producto.nombre}" se agregó al carrito.`;
  }

  comprarAhora(): void {
    if (!this.producto) {
      return;
    }
    this.productosService.agregarAlCarrito(this.producto);
    this.router.navigate(['/confirmar-compra']);
  }

  volverAlCatalogo(): void {
    this.router.navigate(['/catalogo']);
  }
}