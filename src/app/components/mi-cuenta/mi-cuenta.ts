import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Pedido, Producto } from '../../models/producto.model';
import { Productos } from '../../services/productos';
import { AgregarResena } from '../agregar-resena/agregar-resena';

@Component({
  selector: 'app-mi-cuenta',
  standalone: true,
  imports: [CommonModule, FormsModule, AgregarResena],
  templateUrl: './mi-cuenta.html',
  styleUrl: './mi-cuenta.css',
})
export class MiCuenta implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  productosService = inject(Productos);

  tabActiva: 'perfil' | 'historial' | 'configuracion' | 'visualizacion' = 'perfil';
  passwordActual = '';
  passwordNueva = '';
  mensajeGuardado = '';
  productoParaResena: Producto | null = null;

  ngOnInit(): void {
    const tab = this.route.snapshot.queryParamMap.get('tab');
    if (tab === 'historial' || tab === 'configuracion' || tab === 'visualizacion') {
      this.tabActiva = tab;
    }

    this.cargarHistorialDesdeSql();
  }

  // Sincroniza el historial de compras desde Supabase
  cargarHistorialDesdeSql(): void {
    this.productosService.obtenerHistorialPedidos().subscribe({
      next: (filas) => {
        this.productosService.pedidos = filas.map((p): Pedido => ({
          id: p.codigo_orden,
          fecha: new Date(p.created_at).toLocaleDateString('es-MX', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          }),
          subtotal: Number(p.subtotal),
          envio: Number(p.envio),
          total: Number(p.total),
          metodoPago: p.metodo_pago,
          estado: p.estado,
          items: (p.pedido_items || []).map((item: any) => {
            const prodEncontrado = this.productosService.listaProductos.find(
              (lp) => lp.id === Number(item.producto_id)
            );
            return {
              cantidad: item.cantidad,
              producto: prodEncontrado || {
                id: Number(item.producto_id),
                nombre: item.nombre_producto,
                marca: '',
                categoria: '',
                precio: Number(item.precio_unitario),
                stock: 0,
                imagenPrincipal: 'https://placehold.co/150x150?text=Producto',
                galeria: [],
                resenas: [],
              },
            };
          }),
        }));
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar historial:', err),
    });
  }

  guardarCambios(texto: string): void {
    this.mensajeGuardado = texto;
    this.passwordActual = '';
    this.passwordNueva = '';
    this.productosService.guardarEstadoLocal();
    setTimeout(() => {
      this.mensajeGuardado = '';
      this.cdr.detectChanges();
    }, 3500);
    
  }

  abrirModalResena(producto: Producto): void {
    this.productoParaResena = producto;
  }

  irAlCatalogo(): void {
    this.router.navigate(['/catalogo']);
  }

cerrarSesion(): void {
    this.productosService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}