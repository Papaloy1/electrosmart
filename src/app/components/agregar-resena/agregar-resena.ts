import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Producto, Resena } from '../../models/producto.model';
import { Productos } from '../../services/productos';

@Component({
  selector: 'app-agregar-resena',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './agregar-resena.html',
  styleUrl: './agregar-resena.css',
})
export class AgregarResena {
  private productosService = inject(Productos);

  // Producto al que pertenece la reseña
  @Input({ required: true }) producto!: Producto;

  // Eventos para cerrar el modal o notificar que se publicó la reseña
  @Output() cerrar = new EventEmitter<void>();
  @Output() resenaPublicada = new EventEmitter<void>();

  // Campos del formulario
  calificacion = 5;
  comentario = '';
  imagenesAnexas: string[] = [];

  // Características sugeridas y seleccionadas
  caracteristicasDisponibles: string[] = [
    'Sonido',
    'Comodidad',
    'Batería',
    'Diseño',
    'Conectividad',
  ];
  caracteristicasSeleccionadas: string[] = ['Sonido', 'Diseño'];

  // Control para agregar una nueva característica personalizada
  mostrandoInputCaracteristica = false;
  nuevaCaracteristica = '';

  // Cambia la calificación con estrellas
  seleccionarEstrella(valor: number): void {
    this.calificacion = valor;
  }

  // Marca o desmarca una característica
  alternarCaracteristica(nombre: string): void {
    const index = this.caracteristicasSeleccionadas.indexOf(nombre);
    if (index >= 0) {
      this.caracteristicasSeleccionadas.splice(index, 1);
    } else {
      this.caracteristicasSeleccionadas.push(nombre);
    }
  }

  // Crea una característica nueva y la selecciona
  guardarNuevaCaracteristica(): void {
    const limpia = this.nuevaCaracteristica.trim();
    if (!limpia) {
      return;
    }
    if (!this.caracteristicasDisponibles.includes(limpia)) {
      this.caracteristicasDisponibles.push(limpia);
    }
    if (!this.caracteristicasSeleccionadas.includes(limpia)) {
      this.caracteristicasSeleccionadas.push(limpia);
    }
    this.nuevaCaracteristica = '';
    this.mostrandoInputCaracteristica = false;
  }

  // Carga imágenes seleccionadas desde el dispositivo para vista previa
  onSeleccionarImagenes(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files) {
      return;
    }

    const archivos = Array.from(input.files).slice(0, 5 - this.imagenesAnexas.length);
    for (const archivo of archivos) {
      const lector = new FileReader();
      lector.onload = () => {
        if (typeof lector.result === 'string') {
          this.imagenesAnexas.push(lector.result);
        }
      };
      lector.readAsDataURL(archivo);
    }
  }

  // Elimina una imagen anexa
  quitarImagen(indice: number): void {
    this.imagenesAnexas.splice(indice, 1);
  }

  // Genera el objeto JSON en tiempo real para la vista previa NoSQL
  get vistaPreviaJson(): string {
    const doc = {
      productoId: `PSKU-${this.producto.id}`,
      usuarioId: 'USR-55421',
      calificacion: this.calificacion,
      comentarios: this.comentario || 'Excelente producto',
      caracteristicas: this.caracteristicasSeleccionadas,
    };
    return JSON.stringify(doc, null, 2);
  }

 // Envía la reseña al backend para guardarla en MongoDB
  publicarResena(): void {
    if (!this.comentario.trim()) {
      return;
    }

    const nombreUsuario = this.productosService.configuracion.nombre || 'Comprador Verificado';
    const iniciales = nombreUsuario
      .split(' ')
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');

    const nuevaResena = {
      usuario: nombreUsuario,
      iniciales: iniciales || 'CV',
      calificacion: this.calificacion,
      comentario: this.comentario.trim(),
      imagenes: [...this.imagenesAnexas],
      caracteristicas: [...this.caracteristicasSeleccionadas],
    };

    this.productosService.agregarResena(this.producto.id, nuevaResena).subscribe({
      next: () => {
        this.resenaPublicada.emit();
        this.cerrar.emit();
      },
      error: (err) => console.error('Error al guardar reseña en MongoDB:', err),
    });
  }
}