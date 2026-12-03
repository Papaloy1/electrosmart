import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  ConfiguracionUsuario,
  ItemCarrito,
  Pedido,
  Producto,
  Resena,
} from '../models/producto.model';

@Injectable({
  providedIn: 'root',
})
export class Productos {
  private http = inject(HttpClient);
private apiUrl = 'https://electrosmart-api.onrender.com/api';

  readonly categorias: string[] = [
    'Celulares',
    'Laptops',
    'Tablets',
    'Accesorios',
    'Audio',
    'Wearables',
    'Hogar inteligente',
  ];

  listaProductos: Producto[] = [];
  carrito: ItemCarrito[] = [];
  pedidos: Pedido[] = [];

  configuracion: ConfiguracionUsuario = {
    nombre: 'Usuario ElectroSmart',
    correo: 'usuario@electrosmart.com',
    telefono: '+52 644 123 4567',
    direccion: 'Av. Tecnológico 450, Ciudad Obregón, Sonora',
    metodoPagoPreferido: 'Tarjeta',
    notificacionesCorreo: true,
    notificacionesPedidos: true,
    vistaCompacta: false,
    mostrarStockExacto: true,
    moneda: 'USD',
  };

  constructor() {
    this.cargarEstadoLocal();
  }

  // Recupera el carrito y los datos de sesión guardados en el navegador
  private cargarEstadoLocal(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const carritoGuardado = localStorage.getItem('electrosmart_carrito');
    if (carritoGuardado) {
      this.carrito = JSON.parse(carritoGuardado);
    }

    const configGuardada = localStorage.getItem('electrosmart_config');
    if (configGuardada) {
      this.configuracion = { ...this.configuracion, ...JSON.parse(configGuardada) };
    }
  }

  // Guarda el carrito y la configuración actual en el navegador
  guardarEstadoLocal(): void {
    if (typeof window === 'undefined') {
      return;
    }

    localStorage.setItem('electrosmart_carrito', JSON.stringify(this.carrito));
    localStorage.setItem('electrosmart_config', JSON.stringify(this.configuracion));
  }

// Inicia sesión contra el backend y limpia datos de sesiones previas
  iniciarSesion(correo: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, { correo, password }).pipe(
      tap((resp) => {
        if (resp?.usuario) {
          this.pedidos = [];
          this.carrito = [];
          this.configuracion.nombre = resp.usuario.nombre;
          this.configuracion.correo = resp.usuario.correo;
          this.configuracion.telefono = resp.usuario.telefono || '';
          this.configuracion.direccion = resp.usuario.direccion || '';
          this.guardarEstadoLocal();
        }
      })
    );
  }

  // Registra un usuario nuevo e inicializa su sesión limpia
  registrarUsuario(datos: {
    nombre: string;
    correo: string;
    password: string;
    telefono: string;
    direccion: string;
  }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/registro`, datos).pipe(
      tap((resp) => {
        if (resp?.usuario) {
          this.pedidos = [];
          this.carrito = [];
          this.configuracion.nombre = resp.usuario.nombre;
          this.configuracion.correo = resp.usuario.correo;
          this.configuracion.telefono = resp.usuario.telefono;
          this.configuracion.direccion = resp.usuario.direccion;
          this.guardarEstadoLocal();
        }
      })
    );
  }

  // Limpia los datos locales al cerrar sesión
  cerrarSesion(): void {
    this.pedidos = [];
    this.carrito = [];
    this.configuracion.nombre = 'Invitado ElectroSmart';
    this.configuracion.correo = 'invitado@electrosmart.com';
    this.configuracion.telefono = '';
    this.configuracion.direccion = '';
    if (typeof window !== 'undefined') {
      localStorage.removeItem('electrosmart_carrito');
      localStorage.removeItem('electrosmart_config');
    }
  }

  obtenerProductos(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.apiUrl}/productos`).pipe(
      tap((productos) => {
        this.listaProductos = productos;
      })
    );
  }

  // Publica un nuevo producto en Supabase a nombre del usuario autenticado
  publicarProducto(nuevoProducto: {
    nombre: string;
    marca: string;
    categoria: string;
    precio: number;
    stock: number;
    imagenPrincipal: string;
    galeria: string[];
  }): Observable<Producto> {
    const payload = {
      ...nuevoProducto,
      vendedorCorreo: this.configuracion.correo,
      vendedorNombre: this.configuracion.nombre,
    };

    return this.http.post<Producto>(`${this.apiUrl}/productos`, payload).pipe(
      tap((productoCreado) => {
        this.listaProductos.push(productoCreado);
      })
    );
  }

  obtenerProductoPorId(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.apiUrl}/productos/${id}`);
  }

  agregarResena(productoId: number, nuevaResena: Omit<Resena, 'fecha'>): Observable<Resena> {
    return this.http.post<Resena>(`${this.apiUrl}/productos/${productoId}/resenas`, nuevaResena);
  }

  agregarAlCarrito(producto: Producto): void {
    if (producto.stock <= 0) {
      return;
    }
    const existente = this.carrito.find((item) => item.producto.id === producto.id);
    if (existente) {
      if (existente.cantidad < producto.stock) {
        existente.cantidad++;
      }
    } else {
      this.carrito.push({ producto, cantidad: 1 });
    }
    this.guardarEstadoLocal();
  }

  cambiarCantidadCarrito(productoId: number, delta: number): void {
    const index = this.carrito.findIndex((item) => item.producto.id === productoId);
    if (index === -1) {
      return;
    }

    const item = this.carrito[index];
    const nuevaCantidad = item.cantidad + delta;

    if (nuevaCantidad <= 0) {
      this.carrito.splice(index, 1);
    } else if (nuevaCantidad <= item.producto.stock) {
      item.cantidad = nuevaCantidad;
    }
    this.guardarEstadoLocal();
  }

  vaciarCarrito(): void {
    this.carrito = [];
    this.guardarEstadoLocal();
  }

  obtenerTotalArticulosCarrito(): number {
    return this.carrito.reduce((total, item) => total + item.cantidad, 0);
  }

  obtenerSubtotalCarrito(): number {
    return this.carrito.reduce((total, item) => total + item.producto.precio * item.cantidad, 0);
  }

  confirmarCompra(metodoPago: string): Observable<Pedido> {
    const subtotal = this.obtenerSubtotalCarrito();
    const envio = subtotal >= 500 ? 0 : 15;
    const total = subtotal + envio;

    const payload = {
      usuarioCorreo: this.configuracion.correo,
      subtotal,
      envio,
      total,
      metodoPago,
      items: this.carrito.map((item) => ({
        productoId: item.producto.id,
        nombre: item.producto.nombre,
        cantidad: item.cantidad,
        precio: item.producto.precio,
      })),
    };

    const itemsCopia = this.carrito.map((i) => ({ ...i }));

    return this.http.post<Pedido>(`${this.apiUrl}/pedidos`, payload).pipe(
      tap((pedidoCreado) => {
        pedidoCreado.items = itemsCopia;
        this.pedidos.unshift(pedidoCreado);
        this.vaciarCarrito();
      })
    );
  }

// Carga únicamente el historial de pedidos del usuario actual
  obtenerHistorialPedidos(): Observable<any[]> {
    const correo = encodeURIComponent(this.configuracion.correo);
    return this.http.get<any[]>(`${this.apiUrl}/pedidos?correo=${correo}`);
  }

  formatearPrecio(montoUsd: number): string {
    if (this.configuracion.moneda === 'MXN') {
      return `$${(montoUsd * 20).toFixed(2)} MXN`;
    }
    return `$${montoUsd.toFixed(2)}`;
  }
}