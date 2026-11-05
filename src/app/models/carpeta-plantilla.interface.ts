export interface CarpetaPlantilla {
    id: string;
    institucion_id: string;
    nombre: string;
    creado_en: string;
    actualizado_en: string;
}

export interface CrearCarpetaPayload {
    nombre: string;
}