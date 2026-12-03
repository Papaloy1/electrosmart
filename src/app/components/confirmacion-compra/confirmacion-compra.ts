import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Pedido } from '../../models/producto.model';
import { Productos } from '../../services/productos';

@Component({
  selector: 'app-confirmacion-compra',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './confirmacion-compra.html',
  styleUrl: './confirmacion-compra.css',
})
export class ConfirmacionCompra {
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  productosService = inject(Productos);

  metodoPago: 'Tarjeta' | 'Transferencia' | 'Billetera digital' = 'Tarjeta';
  nombreTarjeta = '';
  numeroTarjeta = '';
  fechaVencimiento = '';
  cvv = '';

  pedidoConfirmado: Pedido | null = null;
  mensajeError = '';

  get costoEnvio(): number {
    const subtotal = this.productosService.obtenerSubtotalCarrito();
    if (subtotal === 0) {
      return 0;
    }
    return subtotal >= 500 ? 0 : 15;
  }

  get totalPagar(): number {
    return this.productosService.obtenerSubtotalCarrito() + this.costoEnvio;
  }

  procesarCompra(): void {
    this.mensajeError = '';

    if (this.productosService.carrito.length === 0) {
      this.mensajeError = 'No hay productos en el carrito para procesar.';
      return;
    }

    if (this.metodoPago === 'Tarjeta' && (!this.nombreTarjeta.trim() || !this.numeroTarjeta.trim())) {
      this.mensajeError = 'Completa el nombre y número de tarjeta para continuar.';
      return;
    }

    this.productosService.confirmarCompra(this.metodoPago).subscribe({
      next: (pedido) => {
        this.pedidoConfirmado = pedido;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.mensajeError = err.error?.mensaje || 'Error al procesar la compra en Supabase.';
        this.cdr.detectChanges();
      },
    });
  }

  irAHistorial(): void {
    this.router.navigate(['/mi-cuenta'], { queryParams: { tab: 'historial' } });
  }

  volverAlCatalogo(): void {
    this.router.navigate(['/catalogo']);
  }
}