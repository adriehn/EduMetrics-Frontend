
import { CommonModule } from '@angular/common';
import {
    Component,
    OnInit,
    OnDestroy,
    computed,
    inject,
    signal
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { PlantillasService } from '../../services/plantillas.service';
import { Plantilla } from '../../models/plantilla.interface';
import { CarpetaPlantilla } from '../../models/carpeta-plantilla.interface';

type SeccionCarpetas = 'todas' | 'predeterminada' | 'sin-carpeta';
type TipoConfirmacion =
    | 'eliminar-plantilla'
    | 'eliminar-carpeta'
    | 'mover-plantilla';
interface ConfirmacionModal {
    tipo: TipoConfirmacion;
    titulo: string;
    mensaje: string;
    elementoNombre: string;
    elementoId: string;
    carpetaDestinoId?: string | null;
    destinoNombre?: string;
}

@Component({
    selector: 'app-plantillas',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './plantillas.html',
    styleUrl: './plantillas.css'
})
export class Plantillas implements OnInit, OnDestroy {
    ngOnDestroy(): void {
        if (this.toastTimeout) {
            clearTimeout(this.toastTimeout);
        }
    }
    readonly service = inject(PlantillasService);

    readonly carpetas = this.service.carpetas;
    readonly plantillas = this.service.plantillas;
    readonly isLoading = this.service.isLoading;

    readonly seccionSeleccionada = signal<SeccionCarpetas | string>('todas');
    readonly plantillaSeleccionadaId = signal<string | null>(null);

    readonly busqueda = signal('');
    readonly toast = signal<{
        texto: string;
        tipo: 'success' | 'error';
    } | null>(null);

    private toastTimeout: ReturnType<typeof setTimeout> | null = null;
    readonly carpetaSeleccionadaControl = signal<string | null>(null);
    readonly modalPlantillaAbierto = signal(false);
    readonly modalCarpetaAbierto = signal(false);
    readonly modalConfirmacion = signal<ConfirmacionModal | null>(null);

    readonly guardando = signal(false);

    readonly plantillaEditando = signal<Plantilla | null>(null);
    readonly carpetaEditando = signal<CarpetaPlantilla | null>(null);

    readonly titulo = signal('');
    readonly descripcion = signal('');
    readonly nombreCarpeta = signal('');

    readonly tipoModalPlantilla = computed(() =>
        this.plantillaEditando() ? 'Editar plantilla' : 'Nueva plantilla'
    );

    readonly carpetaActiva = computed(() => {
        const seleccion = this.seccionSeleccionada();

        return this.carpetas().find(c => c.id === seleccion) ?? null;
    });

    readonly tituloSeccion = computed(() => {
        const seleccion = this.seccionSeleccionada();

        if (seleccion === 'todas') return 'Todas las plantillas';
        if (seleccion === 'predeterminada') return 'Predeterminada';
        if (seleccion === 'sin-carpeta') return 'Sin carpeta';

        return this.carpetaActiva()?.nombre ?? 'Carpeta';
    });

    readonly plantillasFiltradas = computed(() => {
        const seleccion = this.seccionSeleccionada();
        const termino = this.busqueda().trim().toLocaleLowerCase();

        return this.plantillas()
            .filter(p => {
                if (seleccion === 'predeterminada') {
                    return p.es_predeterminada;
                }

                if (seleccion === 'sin-carpeta') {
                    return !p.es_predeterminada && !p.carpeta_id;
                }

                if (seleccion === 'todas') {
                    return true;
                }

                return p.carpeta_id === seleccion;
            })
            .filter(p => {
                if (!termino) return true;

                return (
                    p.titulo.toLocaleLowerCase().includes(termino) ||
                    p.descripcion.toLocaleLowerCase().includes(termino)
                );
            })
            .sort((a, b) => {
                if (a.es_predeterminada) return -1;
                if (b.es_predeterminada) return 1;

                return a.titulo.localeCompare(b.titulo);
            });
    });

    readonly plantillaSeleccionada = computed(() => {
        const id = this.plantillaSeleccionadaId();

        if (!id) return null;

        return this.plantillasFiltradas().find(
            plantilla => plantilla.id === id
        ) ?? null;
    });
    readonly cantidadPorCarpeta = (carpetaId: string): number =>
        this.plantillas().filter(p => p.carpeta_id === carpetaId).length;

    readonly cantidadTodas = computed(() => this.plantillas().length);

    readonly cantidadSinCarpeta = computed(() =>
        this.plantillas().filter(
            p => !p.es_predeterminada && !p.carpeta_id
        ).length
    );

    readonly cantidadPredeterminada = computed(() =>
        this.plantillas().filter(p => p.es_predeterminada).length
    );

    ngOnInit(): void {
        this.cargarDatos();
    }

    cargarDatos(): void {
        this.service.obtenerPlantillas().subscribe({
            next: () => this.seleccionarPrimeraPlantilla(),
            error: () => this.mostrarMensaje(
                'No se pudieron cargar las plantillas.',
                'error'
            )
        });

        this.service.obtenerCarpetas().subscribe({
            error: () => this.mostrarMensaje(
                'No se pudieron cargar las carpetas.',
                'error'
            )
        });
    }

    seleccionarSeccion(seccion: SeccionCarpetas | string): void {
        this.seccionSeleccionada.set(seccion);
        this.busqueda.set('');
        this.plantillaSeleccionadaId.set(null);
        this.seleccionarPrimeraPlantilla();
    }

    seleccionarPrimeraPlantilla(): void {
        const disponibles = this.plantillasFiltradas();

        const primera = this.seccionSeleccionada() === 'todas'
            ? disponibles.find(p => !p.es_predeterminada) ?? disponibles[0] ?? null
            : disponibles[0] ?? null;

        this.plantillaSeleccionadaId.set(primera?.id ?? null);
        this.carpetaSeleccionadaControl.set(primera?.carpeta_id ?? null);
    }

    seleccionarPlantilla(plantilla: Plantilla): void {
        this.plantillaSeleccionadaId.set(plantilla.id);
        this.carpetaSeleccionadaControl.set(plantilla.carpeta_id ?? null);
    }


    onBusquedaChange(valor: string): void {
        this.busqueda.set(valor);

        const seleccionada = this.plantillaSeleccionadaId();
        const sigueVisible = this.plantillasFiltradas()
            .some(p => p.id === seleccionada);

        if (!sigueVisible) {
            this.seleccionarPrimeraPlantilla();
        }
    }

    nombreCarpetaDe(id: string | null): string {
        if (!id) return 'Sin carpeta';

        return this.carpetas().find(c => c.id === id)?.nombre ?? 'Carpeta';
    }

    esCarpetaSeleccionada(): boolean {
        return ![
            'todas',
            'predeterminada',
            'sin-carpeta'
        ].includes(this.seccionSeleccionada());
    }

    // -------------------------
    // PLANTILLAS
    // -------------------------

    abrirNuevaPlantilla(): void {
        if (this.guardando()) return;

        this.plantillaEditando.set(null);
        this.titulo.set('');
        this.descripcion.set('');
        this.modalPlantillaAbierto.set(true);
    }

    abrirEditarPlantilla(): void {
        if (this.guardando()) return;

        const plantilla = this.plantillaSeleccionada();
        if (!plantilla) return;

        this.plantillaEditando.set(plantilla);
        this.titulo.set(plantilla.titulo);
        this.descripcion.set(plantilla.descripcion);
        this.modalPlantillaAbierto.set(true);
    }

    guardarPlantilla(): void {
        if (this.guardando()) return;

        const titulo = this.titulo().trim();
        const descripcion = this.descripcion().trim();

        if (!titulo || !descripcion) {
            this.mostrarMensaje(
                'Completá el título y el contenido de la plantilla.',
                'error'
            );
            return;
        }

        this.guardando.set(true);

        const actual = this.plantillaEditando();

        const payload = {
            titulo,
            descripcion,
            carpeta_id: actual?.carpeta_id ?? (
                this.esCarpetaSeleccionada()
                    ? this.seccionSeleccionada() as string
                    : null
            )
        };

        const peticion = actual
            ? this.service.actualizarPlantilla(actual.id, payload)
            : this.service.crearPlantilla(payload);

        peticion.subscribe({
            next: plantilla => {
                this.guardando.set(false);
                this.modalPlantillaAbierto.set(false);

                this.seccionSeleccionada.set(
                    plantilla.carpeta_id ?? 'sin-carpeta'
                );

                this.busqueda.set('');
                this.plantillaSeleccionadaId.set(plantilla.id);
                this.carpetaSeleccionadaControl.set(plantilla.carpeta_id ?? null);
                this.mostrarMensaje(
                    actual
                        ? 'Plantilla actualizada correctamente.'
                        : 'Plantilla creada correctamente.',
                    'success'
                );
            },
            error: error => {
                this.guardando.set(false);
                this.mostrarMensaje(
                    error.error?.error ?? 'No se pudo guardar la plantilla.',
                    'error'
                );
            }
        });
    }

    eliminarPlantilla(): void {
        const plantilla = this.plantillaSeleccionada();

        if (!plantilla || plantilla.es_predeterminada) return;

        this.modalConfirmacion.set({
            tipo: 'eliminar-plantilla',
            titulo: 'Eliminar plantilla',
            mensaje: 'Esta acción eliminará definitivamente la plantilla seleccionada.',
            elementoNombre: plantilla.titulo,
            elementoId: plantilla.id
        });
    }

    // -------------------------
    // CARPETAS
    // -------------------------

    abrirNuevaCarpeta(): void {
        if (this.guardando()) return;

        this.carpetaEditando.set(null);
        this.nombreCarpeta.set('');
        this.modalCarpetaAbierto.set(true);
    }

    abrirEditarCarpeta(carpeta: CarpetaPlantilla): void {
        if (this.guardando()) return;

        this.carpetaEditando.set(carpeta);
        this.nombreCarpeta.set(carpeta.nombre);
        this.modalCarpetaAbierto.set(true);
    }

    guardarCarpeta(): void {
        if (this.guardando()) return;

        const nombre = this.nombreCarpeta().trim();

        if (!nombre) {
            this.mostrarMensaje(
                'Ingresá un nombre para la carpeta.',
                'error'
            );
            return;
        }

        this.guardando.set(true);

        const actual = this.carpetaEditando();

        const peticion = actual
            ? this.service.actualizarCarpeta(actual.id, { nombre })
            : this.service.crearCarpeta({ nombre });

        peticion.subscribe({
            next: carpeta => {
                this.guardando.set(false);
                this.modalCarpetaAbierto.set(false);
                this.seleccionarSeccion(carpeta.id);

                this.mostrarMensaje(
                    actual
                        ? 'Carpeta actualizada correctamente.'
                        : 'Carpeta creada correctamente.',
                    'success'
                );
            },
            error: error => {
                this.guardando.set(false);
                this.mostrarMensaje(
                    error.error?.error ?? 'No se pudo guardar la carpeta.',
                    'error'
                );
            }
        });
    }

    eliminarCarpeta(carpeta: CarpetaPlantilla): void {
        this.modalConfirmacion.set({
            tipo: 'eliminar-carpeta',
            titulo: 'Eliminar carpeta',
            mensaje: 'Las plantillas que contiene no se eliminarán. Pasarán a la sección «Sin carpeta».',
            elementoNombre: carpeta.nombre,
            elementoId: carpeta.id
        });
    }

    // -------------------------
    // CONFIRMACIONES
    // -------------------------

    confirmarAccion(): void {
        if (this.guardando()) return;

        const confirmacion = this.modalConfirmacion();
        if (!confirmacion) return;

        this.guardando.set(true);

        // =====================================
        // MOVER PLANTILLA
        // =====================================

        if (confirmacion.tipo === 'mover-plantilla') {
            const plantilla = this.plantillas().find(
                p => p.id === confirmacion.elementoId
            );

            if (!plantilla) {
                this.guardando.set(false);
                this.modalConfirmacion.set(null);
                this.mostrarMensaje(
                    'No se encontró la plantilla que querés mover.',
                    'error'
                );
                return;
            }

            const carpetaDestinoId = confirmacion.carpetaDestinoId ?? null;

            this.service.actualizarPlantilla(plantilla.id, {
                titulo: plantilla.titulo,
                descripcion: plantilla.descripcion,
                carpeta_id: carpetaDestinoId
            }).subscribe({
                next: actualizada => {
                    this.guardando.set(false);
                    this.modalConfirmacion.set(null);

                    // Actualizamos la sección hacia el destino.
                    this.seccionSeleccionada.set(
                        actualizada.carpeta_id ?? 'sin-carpeta'
                    );

                    this.busqueda.set('');
                    this.plantillaSeleccionadaId.set(actualizada.id);
                    this.carpetaSeleccionadaControl.set(
                        actualizada.carpeta_id ?? null
                    );

                    this.mostrarMensaje(
                        `Plantilla movida a "${confirmacion.destinoNombre}".`,
                        'success'
                    );
                },
                error: error => {
                    this.guardando.set(false);

                    // Restauramos el selector a su ubicación original.
                    this.carpetaSeleccionadaControl.set(
                        plantilla.carpeta_id ?? null
                    );

                    this.mostrarMensaje(
                        error.error?.error ?? 'No se pudo mover la plantilla.',
                        'error'
                    );
                }
            });

            return;
        }

        // =====================================
        // ELIMINAR PLANTILLA
        // =====================================

        if (confirmacion.tipo === 'eliminar-plantilla') {
            this.service.eliminarPlantilla(confirmacion.elementoId)
                .subscribe({
                    next: () => {
                        this.guardando.set(false);
                        this.modalConfirmacion.set(null);
                        this.plantillaSeleccionadaId.set(null);

                        this.seleccionarPrimeraPlantilla();

                        this.mostrarMensaje(
                            'Plantilla eliminada correctamente.',
                            'success'
                        );
                    },
                    error: error => {
                        this.guardando.set(false);

                        this.mostrarMensaje(
                            error.error?.error ?? 'No se pudo eliminar la plantilla.',
                            'error'
                        );
                    }
                });

            return;
        }

        // =====================================
        // ELIMINAR CARPETA
        // =====================================

        this.service.eliminarCarpeta(confirmacion.elementoId)
            .subscribe({
                next: () => {
                    this.guardando.set(false);
                    this.modalConfirmacion.set(null);

                    this.seleccionarSeccion('sin-carpeta');

                    this.mostrarMensaje(
                        'Carpeta eliminada. Las plantillas se conservaron.',
                        'success'
                    );
                },
                error: error => {
                    this.guardando.set(false);

                    this.mostrarMensaje(
                        error.error?.error ?? 'No se pudo eliminar la carpeta.',
                        'error'
                    );
                }
            });
    }

    cerrarConfirmacion(): void {
        if (this.guardando()) return;

        const confirmacion = this.modalConfirmacion();

        if (confirmacion?.tipo === 'mover-plantilla') {
            const plantilla = this.plantillas().find(
                p => p.id === confirmacion.elementoId
            );

            this.carpetaSeleccionadaControl.set(
                plantilla?.carpeta_id ?? null
            );
        }

        this.modalConfirmacion.set(null);
    }

    // -------------------------
    // MOVER PLANTILLAS
    // -------------------------

    moverPlantilla(carpetaId: string | null): void {
        const plantilla = this.plantillaSeleccionada();

        if (!plantilla || plantilla.es_predeterminada || this.guardando()) {
            return;
        }

        // Si seleccionó la misma carpeta, no hacemos nada.
        if (carpetaId === plantilla.carpeta_id) {
            this.carpetaSeleccionadaControl.set(plantilla.carpeta_id);
            return;
        }

        const carpetaDestino = carpetaId
            ? this.carpetas().find(c => c.id === carpetaId)
            : null;

        const destinoNombre = carpetaDestino?.nombre ?? 'Sin carpeta';

        // Conservamos visualmente la selección pendiente.
        this.carpetaSeleccionadaControl.set(carpetaId);

        this.modalConfirmacion.set({
            tipo: 'mover-plantilla',
            titulo: 'Confirmar movimiento',
            mensaje: `¿Estás seguro de que querés mover esta plantilla a "${destinoNombre}"?`,
            elementoNombre: plantilla.titulo,
            elementoId: plantilla.id,
            carpetaDestinoId: carpetaId,
            destinoNombre
        });
    }

    // -------------------------
    // PORTAPAPELES
    // -------------------------

    copiarPlantilla(): void {
        const plantilla = this.plantillaSeleccionada();

        if (!plantilla) {
            this.mostrarMensaje('Seleccioná una plantilla primero.', 'error');
            return;
        }

        const contenido = plantilla.descripcion?.trim();

        if (!contenido) {
            this.mostrarMensaje('Esta plantilla no tiene contenido para copiar.', 'error');
            return;
        }

        navigator.clipboard.writeText(contenido)
            .then(() => {
                this.mostrarMensaje('Contenido copiado al portapapeles.', 'success');
            })
            .catch(() => {
                this.mostrarMensaje('No se pudo copiar el contenido.', 'error');
            });
    }

    // -------------------------
    // CIERRE DE MODALES
    // -------------------------

    cerrarModalPlantilla(): void {
        if (this.guardando()) return;
        this.modalPlantillaAbierto.set(false);
    }

    cerrarModalCarpeta(): void {
        if (this.guardando()) return;
        this.modalCarpetaAbierto.set(false);
    }

    // -------------------------
    // NOTIFICACIONES TOAST
    // -------------------------

    mostrarMensaje(
        texto: string,
        tipo: 'success' | 'error'
    ): void {
        if (this.toastTimeout) {
            clearTimeout(this.toastTimeout);
        }

        this.toast.set({ texto, tipo });

        this.toastTimeout = setTimeout(() => {
            this.toast.set(null);
            this.toastTimeout = null;
        }, 3500);
    }

    limpiarMensaje(): void {
        if (this.toastTimeout) {
            clearTimeout(this.toastTimeout);
            this.toastTimeout = null;
        }

        this.toast.set(null);
    }
}
