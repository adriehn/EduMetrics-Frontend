
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, finalize } from 'rxjs';

import {
    Plantilla,
    CrearPlantillaPayload,
    ActualizarPlantillaPayload
} from '../models/plantilla.interface';

import {
    CarpetaPlantilla,
    CrearCarpetaPayload
} from '../models/carpeta-plantilla.interface';
import { environment } from '../../environments/environment';

@Injectable({
    providedIn: 'root'
})
export class PlantillasService {
    private http = inject(HttpClient);
    private readonly apiPlantillas = `${environment.apiUrl}/plantillas`;
    private readonly apiCarpetas = `${environment.apiUrl}/carpetas-plantillas`;

    readonly plantillas = signal<Plantilla[]>([]);
    readonly carpetas = signal<CarpetaPlantilla[]>([]);
    readonly isLoading = signal(false);

    obtenerPlantillas(): Observable<Plantilla[]> {
        this.isLoading.set(true);

        return this.http.get<Plantilla[]>(this.apiPlantillas).pipe(
            tap(data => this.plantillas.set(data)),
            finalize(() => this.isLoading.set(false))
        );
    }

    obtenerCarpetas(): Observable<CarpetaPlantilla[]> {
        return this.http.get<CarpetaPlantilla[]>(this.apiCarpetas).pipe(
            tap(data => this.carpetas.set(data))
        );
    }

    crearPlantilla(payload: CrearPlantillaPayload): Observable<Plantilla> {
        return this.http.post<Plantilla>(this.apiPlantillas, payload).pipe(
            tap(nueva => this.plantillas.update(actuales => [...actuales, nueva]))
        );
    }

    actualizarPlantilla(
        id: string,
        payload: ActualizarPlantillaPayload
    ): Observable<Plantilla> {
        return this.http.put<Plantilla>(
            `${this.apiPlantillas}/${id}`,
            payload
        ).pipe(
            tap(actualizada => {
                this.plantillas.update(actuales =>
                    actuales.map(p => p.id === id ? actualizada : p)
                );
            })
        );
    }

    eliminarPlantilla(id: string): Observable<{ mensaje: string }> {
        return this.http.delete<{ mensaje: string }>(
            `${this.apiPlantillas}/${id}`
        ).pipe(
            tap(() => {
                this.plantillas.update(actuales =>
                    actuales.filter(p => p.id !== id)
                );
            })
        );
    }

    crearCarpeta(payload: CrearCarpetaPayload): Observable<CarpetaPlantilla> {
        return this.http.post<CarpetaPlantilla>(
            this.apiCarpetas,
            payload
        ).pipe(
            tap(nueva => {
                this.carpetas.update(actuales =>
                    [...actuales, nueva].sort((a, b) =>
                        a.nombre.localeCompare(b.nombre)
                    )
                );
            })
        );
    }

    actualizarCarpeta(
        id: string,
        payload: CrearCarpetaPayload
    ): Observable<CarpetaPlantilla> {
        return this.http.put<CarpetaPlantilla>(
            `${this.apiCarpetas}/${id}`,
            payload
        ).pipe(
            tap(actualizada => {
                this.carpetas.update(actuales =>
                    actuales.map(c => c.id === id ? actualizada : c)
                        .sort((a, b) => a.nombre.localeCompare(b.nombre))
                );
            })
        );
    }

    eliminarCarpeta(id: string): Observable<{ mensaje: string }> {
        return this.http.delete<{ mensaje: string }>(
            `${this.apiCarpetas}/${id}`
        ).pipe(
            tap(() => {
                this.carpetas.update(actuales =>
                    actuales.filter(c => c.id !== id)
                );

                // Las plantillas quedan disponibles en "Sin carpeta".
                this.plantillas.update(actuales =>
                    actuales.map(p =>
                        p.carpeta_id === id
                            ? { ...p, carpeta_id: null }
                            : p
                    )
                );
            })
        );
    }
}
