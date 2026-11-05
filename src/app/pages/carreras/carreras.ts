import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators, FormControl } from '@angular/forms';
import { CarrerasService } from '../../services/carreras.service';
import { Carrera, ConfirmacionCarrera } from '../../models';
import { LucideArchive, LucideGraduationCap } from '@lucide/angular';
@Component({
  selector: 'app-carreras',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideArchive,
    LucideGraduationCap],
  templateUrl: './carreras.html',
  styleUrl: './carreras.css'
})
export class Carreras implements OnInit {
  carrerasService = inject(CarrerasService);
  private fb = inject(FormBuilder);

  // Control de pestañas
  pestanaActiva = signal<'activas' | 'inactivas'>('activas');
  // Búsqueda de carreras
  terminoBusqueda = signal('');

  carrerasFiltradas = computed(() => {
    const termino = this.terminoBusqueda().trim().toLowerCase();
    const carreras = this.carrerasService.carreras();

    if (!termino) {
      return carreras;
    }

    return carreras.filter(carrera =>
      carrera.nombre?.toLowerCase().includes(termino) ||
      carrera.codigo?.toLowerCase().includes(termino) ||
      carrera.tipo?.toLowerCase().includes(termino) ||
      carrera.duracion?.toLowerCase().includes(termino)
    );
  });
  // Modales de alta y edición
  mostrarModal = signal<boolean>(false);
  mostrarModalEdicion = signal<boolean>(false);
  carreraSeleccionada = signal<Carrera | null>(null);

  // Modal de confirmación (Alta / Baja)
  carreraAccion = signal<ConfirmacionCarrera | null>(null);

  // Estados de carga y error
  isSubmitting = signal<boolean>(false);
  isProcessing = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  //Señales modal info
  mostrarModalInfo = signal<boolean>(false);
  carreraInfoSeleccionada = signal<Carrera | null>(null);
  infoCtrl = new FormControl('');
  private guardandoInfo = false;


  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    tipo: ['carrera', [Validators.required]],
    codigo: [''],
    duracion: ['']
  });

  ngOnInit() {
    this.cargarCarreras();
  }

  cambiarPestana(pestana: 'activas' | 'inactivas') {
    this.pestanaActiva.set(pestana);
    this.terminoBusqueda.set('');
    this.cargarCarreras();
  }

  cargarCarreras() {
    const soloActivas = this.pestanaActiva() === 'activas';
    this.carrerasService.obtenerCarreras(soloActivas).subscribe();
  }

  // --- Modal Alta ---
  abrirModal() {
    this.form.reset({
      nombre: '',
      tipo: 'carrera',
      codigo: '',
      duracion: ''
    });
    this.errorMessage.set(null);
    this.mostrarModal.set(true);
  }

  cerrarModal() {
    this.mostrarModal.set(false);
    this.errorMessage.set(null);
  }

  guardarCarrera() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const raw = this.form.getRawValue();
    const payload = {
      nombre: raw.nombre!.trim(),
      tipo: raw.tipo!,
      codigo: raw.codigo ? raw.codigo.trim() : null,
      duracion: raw.duracion ? raw.duracion.trim() : null
    };

    this.carrerasService.crearCarrera(payload).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.cerrarModal();
        this.cargarCarreras();
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.error || 'Error al crear la carrera');
      }
    });
  }

  // --- Modal Edición ---
  abrirModalEdicion(carrera: Carrera) {
    this.carreraSeleccionada.set(carrera);
    this.form.reset({
      nombre: carrera.nombre,
      tipo: carrera.tipo || 'carrera',
      codigo: carrera.codigo || '',
      duracion: carrera.duracion || ''
    });
    this.errorMessage.set(null);
    this.mostrarModalEdicion.set(true);
  }

  cerrarModalEdicion() {
    this.mostrarModalEdicion.set(false);
    this.carreraSeleccionada.set(null);
    this.errorMessage.set(null);
  }

  guardarEdicion() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const seleccionada = this.carreraSeleccionada();
    if (!seleccionada) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);

    const raw = this.form.getRawValue();
    const payload = {
      nombre: raw.nombre!.trim(),
      tipo: raw.tipo!,
      codigo: raw.codigo ? raw.codigo.trim() : null,
      duracion: raw.duracion ? raw.duracion.trim() : null // 
    };

    this.carrerasService.actualizarCarrera(seleccionada.id, payload).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.cerrarModalEdicion();
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.error || 'Error al actualizar la carrera');
      }
    });
  }

  // --- Modal Confirmación (Alta / Baja) ---
  solicitarCambioEstado(carrera: Carrera, tipo: 'alta' | 'baja') {
    this.errorMessage.set(null);
    this.carreraAccion.set({ carrera, tipo });
  }

  cerrarModalConfirmacion() {
    if (this.isProcessing()) return;
    this.carreraAccion.set(null);
    this.errorMessage.set(null);
  }

  confirmarCambioEstado() {
    const accion = this.carreraAccion();
    if (!accion) return;

    this.isProcessing.set(true);
    this.errorMessage.set(null);

    const nuevoEstado = accion.tipo === 'alta';

    this.carrerasService.cambiarEstado(accion.carrera.id, nuevoEstado).subscribe({
      next: () => {
        this.isProcessing.set(false);
        this.cerrarModalConfirmacion();
        this.cargarCarreras();
      },
      error: (err) => {
        this.isProcessing.set(false);
        this.errorMessage.set(err.error?.error || `Error al dar de ${accion.tipo} la carrera`);
      }
    });
  }



  cerrarYGuardarInfo() {
    const carrera = this.carreraInfoSeleccionada();
    if (!carrera || this.guardandoInfo) return;

    const nuevaInfo = this.infoCtrl.value?.trim() || null;

    // Si no hubo cambios, solo cerramos
    if (nuevaInfo === (carrera.informacion || null)) {
      this.mostrarModalInfo.set(false);
      this.carreraInfoSeleccionada.set(null);
      return;
    }

    this.guardandoInfo = true;
    const payload = {
      nombre: carrera.nombre,
      tipo: carrera.tipo || 'carrera',
      codigo: carrera.codigo,
      duracion: carrera.duracion,
      informacion: nuevaInfo
    };

    this.carrerasService.actualizarCarrera(carrera.id, payload).subscribe({
      next: () => {
        this.guardandoInfo = false;
        this.mostrarModalInfo.set(false);
        this.carreraInfoSeleccionada.set(null);
        this.cargarCarreras();
      },
      error: () => {
        this.guardandoInfo = false;
      }
    });
  }

  //Modal Info
  abrirModalInfo(carrera: Carrera) {
    this.carreraInfoSeleccionada.set(carrera);
    this.infoCtrl.setValue(carrera.informacion || '');
    this.mostrarModalInfo.set(true);

    // Ajuste inicial al abrir (por si ya tiene mucho texto guardado)
    setTimeout(() => {
      const textarea = document.querySelector('.info-textarea') as HTMLTextAreaElement;
      if (textarea) {
        this.ajustarAltura(textarea);
      }
    }, 0);
  }

  // Evento que se dispara al tipear
  autoResize(event: Event) {
    const textarea = event.target as HTMLTextAreaElement;
    this.ajustarAltura(textarea);
  }

  // Lógica de ajuste (el CSS max-height se encarga de ponerle el freno)
  private ajustarAltura(textarea: HTMLTextAreaElement) {
    textarea.style.height = 'auto'; // Resetea para medir bien
    textarea.style.height = `${textarea.scrollHeight}px`; // Empuja la altura
  }
  // Cierra el modal descartando lo que se haya escrito si no se guardó
  cerrarInfoSinGuardar() {
    this.mostrarModalInfo.set(false);
    this.carreraInfoSeleccionada.set(null);
  }
  limpiarBusqueda() {
    this.terminoBusqueda.set('');
  }
}