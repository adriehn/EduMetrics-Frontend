export interface Plantilla {
    id: string;
    institucion_id: string;
    titulo: string;
    descripcion: string;
    es_predeterminada: boolean;
    carpeta_id: string | null;
    creado_en: string;
    actualizado_en: string;
}

export interface CrearPlantillaPayload {
    titulo: string;
    descripcion: string;
    carpeta_id?: string | null;
}

export interface ActualizarPlantillaPayload {
    titulo: string;
    descripcion: string;
    carpeta_id: string | null;
}