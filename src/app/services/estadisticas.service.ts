
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';

export interface DistribucionGenero {
  genero: string;
  cantidad: number;
  porcentaje: number;
}

export interface DistribucionEdad {
  rango: string;
  cantidad: number;
  porcentaje: number;
}

export interface DistribucionCarrera {
  nombre: string;
  cantidad: number;
  porcentaje: number;
}

export interface Canales {
  whatsapp: number;
  web: number;
  presencial: number;
  correo: number;
}

export interface Metricas {
  total: number;
  carreraMasConsultada: string;
  maxConsultas: number;

  distribucionCarreras: DistribucionCarrera[];
  canales: Canales;

  // Nuevas distribuciones
  distribucionGenero: DistribucionGenero[];
  distribucionEdad: DistribucionEdad[];

  // Totales de referencia de cada distribución
  totalDistribucionGenero: number;
  totalDistribucionEdad: number;
}

export interface FiltrosEstadisticas {
  canal?: string;
  fechaDesde?: string;
  fechaHasta?: string;
  genero?: string;
  rangoEdad?: string;
  tipoCarrera?: string;
}

@Injectable({ providedIn: 'root' })
export class EstadisticasService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiUrl}/estadisticas`;

  obtenerMetricas(
    filtros: FiltrosEstadisticas
  ): Observable<Metricas> {
    let params = new HttpParams();

    if (filtros.canal && filtros.canal !== 'todos') {
      params = params.set('canal', filtros.canal);
    }

    if (filtros.genero && filtros.genero !== 'todos') {
      params = params.set('genero', filtros.genero);
    }

    if (filtros.rangoEdad && filtros.rangoEdad !== 'todos') {
      params = params.set('rangoEdad', filtros.rangoEdad);
    }

    if (filtros.tipoCarrera && filtros.tipoCarrera !== 'todos') {
      params = params.set('tipoCarrera', filtros.tipoCarrera);
    }

    if (filtros.fechaDesde) {
      params = params.set('fechaDesde', filtros.fechaDesde);
    }

    if (filtros.fechaHasta) {
      params = params.set('fechaHasta', filtros.fechaHasta);
    }

    return this.http.get<Metricas>(this.apiUrl, { params });
  }
}
