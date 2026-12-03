import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Producto } from '../../models/producto.model';
import { Productos } from '../../services/productos';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
})
export class Catalogo implements OnInit {
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  productosService = inject(Productos);

  productos: Producto[] = [];
  categorias: string[] = [];
  marcas: string[] = ['TechNova', 'SonicPro', 'Apple'];

busqueda = '';
  categoriaSeleccionada = 'Todas';
  marcaSeleccionada = 'Todas';
  disponibilidadSeleccionada = 'Todos';
  mostrarCarrito = false;

  // Controla el mensaje mientras responde el servidor
  cargando = true;

  ngOnInit(): void {
    this.categorias = this.productosService.categorias;
    this.cargarProductos();
  }

  // Consulta los productos desde Supabase a través del backend
  cargarProductos(): void {
    if (this.productosService.listaProductos.length > 0) {
      this.productos = [...this.productosService.listaProductos];
      this.cargando = false;
    } else {
      this.cargando = true;
    }

   

    
    this.productosService.obtenerProductos().subscribe({
      next: (datos) => {
        this.productos = datos;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar productos:', err);
        this.cargando = false;
        this.cdr.detectChanges();
      },
    });
  }

  get productosFiltrados(): Producto[] {
    const texto = this.busqueda.trim().toLowerCase();

    return this.productos.filter((prod) => {
      const coincideTexto =
        !texto ||
        prod.nombre.toLowerCase().includes(texto) ||
        prod.marca.toLowerCase().includes(texto) ||
        prod.categoria.toLowerCase().includes(texto);

      const coincideCategoria =
        this.categoriaSeleccionada === 'Todas' || prod.categoria === this.categoriaSeleccionada;

      const coincideMarca =
        this.marcaSeleccionada === 'Todas' || prod.marca === this.marcaSeleccionada;

      const coincideStock =
        this.disponibilidadSeleccionada === 'Todos' || prod.stock > 0;

      return coincideTexto && coincideCategoria && coincideMarca && coincideStock;
    });
  }

  limpiarFiltros(): void {
    this.busqueda = '';
    this.categoriaSeleccionada = 'Todas';
    this.marcaSeleccionada = 'Todas';
    this.disponibilidadSeleccionada = 'Todos';
  }

  verProducto(id: number): void {
    this.router.navigate(['/producto', id]);
  }

  irAVender(): void {
    this.router.navigate(['/vender']);
  }

  irAMiCuenta(): void {
    this.router.navigate(['/mi-cuenta']);
  }

  irAConfirmarCompra(): void {
    this.mostrarCarrito = false;
    this.router.navigate(['/confirmar-compra']);
  }
}