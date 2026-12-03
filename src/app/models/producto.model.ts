// Estructura de cada reseña de usuario (datos NoSQL)
export interface Resena {
  usuario: string;
  iniciales: string;
  calificacion: number;
  comentario: string;
  fecha: string;
  imagenes: string[];
  caracteristicas?: string[];
}

// Estructura principal del producto (datos SQL)
export interface Producto {
  id: number;
  nombre: string;
  marca: string;
  categoria: string;
  precio: number;
  stock: number;
  imagenPrincipal: string;
  galeria: string[];
  vendedorCorreo?: string;
  vendedorNombre?: string;
  resenas: Resena[];
}

// Elemento dentro del carrito con su cantidad
export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

// Registro de una compra confirmada
export interface Pedido {
  id: string;
  fecha: string;
  items: ItemCarrito[];
  subtotal: number;
  envio: number;
  total: number;
  metodoPago: string;
  estado: string;
}

// Opciones de perfil, configuración y visualización del usuario
export interface ConfiguracionUsuario {
  nombre: string;
  correo: string;
  telefono: string;
  direccion: string;
  metodoPagoPreferido: string;
  notificacionesCorreo: boolean;
  notificacionesPedidos: boolean;
  vistaCompacta: boolean;
  mostrarStockExacto: boolean;
  moneda: 'USD' | 'MXN';
}