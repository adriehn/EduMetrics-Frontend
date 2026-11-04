import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EstadisticasService, Metricas } from '../../services/estadisticas.service';
import {
  LucideX,
  LucideClipboardList,
  LucideGraduationCap,
  LucideChartNoAxesCombined,
  LucideMessagesSquare,
  LucideMessageCircle,
  LucideGlobe,
  LucideBuilding2,
  LucideMail, LucideDownload
} from '@lucide/angular';
import ExcelJS from 'exceljs';
@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideX,
    LucideClipboardList,
    LucideGraduationCap,
    LucideChartNoAxesCombined,
    LucideMessagesSquare,
    LucideMessageCircle,
    LucideGlobe,
    LucideBuilding2,
    LucideMail, LucideDownload],
  templateUrl: './estadisticas.html',
  styleUrl: './estadisticas.css' // Usa el CSS que te pasé en el mensaje anterior
})
export class Estadisticas implements OnInit {
  estadisticasService = inject(EstadisticasService);

  metricas = signal<Metricas | null>(null);
  isLoading = signal<boolean>(true);

  // Filtros
  filtroCanal = signal<string>('todos');
  filtroGenero = signal<string>('todos');
  filtroEdad = signal<string>('todos');
  filtroTipoCarrera = signal<string>('todos'); // NUEVO
  fechaDesde = signal<string>('');
  fechaHasta = signal<string>('');

  //ExcelJS
  isExporting = signal(false);


  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos() {
    this.isLoading.set(true);
    const filtros = {
      canal: this.filtroCanal(),
      genero: this.filtroGenero(),
      rangoEdad: this.filtroEdad(),
      tipoCarrera: this.filtroTipoCarrera(), // NUEVO
      fechaDesde: this.fechaDesde(),
      fechaHasta: this.fechaHasta()
    };

    this.estadisticasService.obtenerMetricas(filtros).subscribe({
      next: (data) => {
        this.metricas.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar métricas:', err);
        this.isLoading.set(false);
      }
    });
  }

  limpiarFiltros() {
    this.filtroCanal.set('todos');
    this.filtroGenero.set('todos');
    this.filtroEdad.set('todos');
    this.filtroTipoCarrera.set('todos'); // NUEVO
    this.fechaDesde.set('');
    this.fechaHasta.set('');
    this.cargarDatos();
  }



  async exportarExcel(): Promise<void> {
    const data = this.metricas();

    if (!data || this.isLoading() || this.isExporting()) {
      return;
    }

    this.isExporting.set(true);

    try {
      const workbook = new ExcelJS.Workbook();

      workbook.creator = 'EduMetrics';
      workbook.lastModifiedBy = 'EduMetrics';
      workbook.title = 'Informe de Estadísticas';
      workbook.subject = 'Análisis de demanda académica';
      workbook.created = new Date();

      const colors = {
        navy: 'FF263B4B',
        teal: 'FF347E80',
        tealSoft: 'FFE1EEEC',
        ink: 'FF263B4B',
        muted: 'FF6C7C87',
        white: 'FFFFFFFF',
        background: 'FFF6F8F9',
        alternate: 'FFF0F4F5',
        border: 'FFDCE4E8',
        track: 'FFEDF2F4',
        green: 'FF589181',
        blue: 'FF527D9B',
        gold: 'FFB08B54',
        purple: 'FF8575A5'
      };

      const fontName = 'Aptos';

      const total = Number(data.total ?? 0);

      const carreras = [...(data.distribucionCarreras ?? [])]
        .map(item => ({
          nombre: item.nombre,
          cantidad: Number(item.cantidad ?? 0),
          porcentaje: Number(item.porcentaje ?? 0)
        }))
        .sort((a, b) => b.cantidad - a.cantidad);

      const canales = [
        {
          nombre: 'WhatsApp',
          cantidad: Number(data.canales.whatsapp ?? 0),
          color: colors.green
        },
        {
          nombre: 'Web',
          cantidad: Number(data.canales.web ?? 0),
          color: colors.blue
        },
        {
          nombre: 'Presencial',
          cantidad: Number(data.canales.presencial ?? 0),
          color: colors.gold
        },
        {
          nombre: 'Correo',
          cantidad: Number(data.canales.correo ?? 0),
          color: colors.purple
        }
      ].sort((a, b) => b.cantidad - a.cantidad);

      const carreraPrincipal =
        data.carreraMasConsultada ||
        carreras[0]?.nombre ||
        'Sin datos';

      const cantidadCarreraPrincipal =
        Number(data.maxConsultas ?? carreras[0]?.cantidad ?? 0);

      const porcentajeCarreraPrincipal =
        carreras.find(c => c.nombre === carreraPrincipal)?.porcentaje ??
        (total > 0 ? cantidadCarreraPrincipal / total * 100 : 0);

      const canalPrincipal = canales[0];
      // =====================================================
      // DISTRIBUCIONES DEMOGRÁFICAS
      // =====================================================

      const distribucionGenero = (data.distribucionGenero ?? []).map(item => ({
        etiqueta: item.genero,
        cantidad: Number(item.cantidad ?? 0),
        porcentaje: Number(item.porcentaje ?? 0)
      }));

      const distribucionEdad = (data.distribucionEdad ?? []).map(item => ({
        etiqueta: item.rango,
        cantidad: Number(item.cantidad ?? 0),
        porcentaje: Number(item.porcentaje ?? 0)
      }));

      const totalDistribucionGenero = Number(
        data.totalDistribucionGenero ??
        distribucionGenero.reduce((sum, item) => sum + item.cantidad, 0)
      );

      const totalDistribucionEdad = Number(
        data.totalDistribucionEdad ??
        distribucionEdad.reduce((sum, item) => sum + item.cantidad, 0)
      );

      // =====================================================
      // FUNCIONES DE DISEÑO
      // =====================================================

      const fill = (color: string) => ({
        type: 'pattern' as const,
        pattern: 'solid' as const,
        fgColor: { argb: color }
      });

      const borderBottom = {
        bottom: {
          style: 'thin' as const,
          color: { argb: colors.border }
        }
      };

      const setTitle = (
        sheet: ExcelJS.Worksheet,
        endColumn: string,
        title: string,
        subtitle: string
      ) => {
        sheet.mergeCells(`A1:${endColumn}2`);

        const titleCell = sheet.getCell('A1');
        titleCell.value = title;
        titleCell.font = {
          name: fontName,
          size: 20,
          bold: true,
          color: { argb: colors.white }
        };
        titleCell.fill = fill(colors.navy);
        titleCell.alignment = {
          vertical: 'middle',
          horizontal: 'left',
          indent: 1
        };

        sheet.mergeCells(`A3:${endColumn}3`);

        const subtitleCell = sheet.getCell('A3');
        subtitleCell.value = subtitle;
        subtitleCell.font = {
          name: fontName,
          size: 10,
          color: { argb: colors.muted },
          italic: true
        };
        subtitleCell.alignment = {
          vertical: 'middle',
          horizontal: 'left'
        };

        sheet.getRow(1).height = 30;
        sheet.getRow(2).height = 22;
        sheet.getRow(3).height = 25;
        sheet.properties.defaultRowHeight = 23;
      };

      const setSection = (
        sheet: ExcelJS.Worksheet,
        row: number,
        endColumn: string,
        title: string
      ) => {
        sheet.mergeCells(`A${row}:${endColumn}${row}`);

        const cell = sheet.getCell(`A${row}`);
        cell.value = title;
        cell.font = {
          name: fontName,
          size: 10,
          bold: true,
          color: { argb: colors.white }
        };
        cell.fill = fill(colors.navy);
        cell.alignment = {
          vertical: 'middle',
          horizontal: 'left',
          indent: 1
        };

        sheet.getRow(row).height = 25;
      };

      const setHeader = (
        sheet: ExcelJS.Worksheet,
        row: number,
        start: number,
        end: number
      ) => {
        for (let col = start; col <= end; col++) {
          const cell = sheet.getCell(row, col);

          cell.font = {
            name: fontName,
            size: 10,
            bold: true,
            color: { argb: colors.white }
          };

          cell.fill = fill(colors.teal);

          cell.alignment = {
            vertical: 'middle',
            horizontal: 'center',
            wrapText: true
          };

          cell.border = borderBottom;
        }

        sheet.getRow(row).height = 30;
      };

      const setDataRow = (
        sheet: ExcelJS.Worksheet,
        row: number,
        start: number,
        end: number,
        alternate = false
      ) => {
        for (let col = start; col <= end; col++) {
          const cell = sheet.getCell(row, col);

          cell.font = {
            name: fontName,
            size: 10,
            color: { argb: colors.ink }
          };

          if (alternate) {
            cell.fill = fill(colors.background);
          }

          cell.border = borderBottom;

          cell.alignment = {
            vertical: 'middle',
            horizontal: col === start ? 'left' : 'center',
            wrapText: true
          };
        }

        sheet.getRow(row).height = 23;
      };

      const setBarCell = (
        cell: ExcelJS.Cell,
        color: string
      ) => {
        cell.fill = fill(color);

        cell.border = {
          left: {
            style: 'thin',
            color: { argb: colors.white }
          },
          right: {
            style: 'thin',
            color: { argb: colors.white }
          }
        };
      };


      // =====================================================
      // HOJA 1 — RESUMEN EJECUTIVO
      // =====================================================

      const resumen = workbook.addWorksheet('Resumen ejecutivo');

      resumen.columns = [
        { width: 27 },
        { width: 19 },
        { width: 19 },
        { width: 23 },
        { width: 19 },
        { width: 19 }
      ];

      setTitle(
        resumen,
        'F',
        'EDUMETRICS | INFORME DE ESTADÍSTICAS',
        `Análisis de demanda académica · Generado el ${new Date().toLocaleDateString('es-AR')}`
      );

      setSection(resumen, 5, 'F', 'INDICADORES PRINCIPALES');

      // Tarjeta total

      resumen.mergeCells('A6:C6');
      resumen.mergeCells('A7:C8');
      resumen.mergeCells('A9:C9');

      resumen.getCell('A6').value = 'TOTAL DE CONSULTAS';
      resumen.getCell('A7').value = total;
      resumen.getCell('A9').value = 'Consultas del período filtrado';

      // Tarjeta carrera principal

      resumen.mergeCells('D6:F6');
      resumen.mergeCells('D7:F8');
      resumen.mergeCells('D9:F9');

      resumen.getCell('D6').value = 'CARRERA MÁS CONSULTADA';
      resumen.getCell('D7').value = carreraPrincipal;
      resumen.getCell('D9').value =
        `${cantidadCarreraPrincipal} consultas · ${porcentajeCarreraPrincipal.toFixed(1)}% del total`;

      for (const address of ['A6', 'D6']) {
        const cell = resumen.getCell(address);
        cell.font = {
          name: fontName,
          size: 9,
          bold: true,
          color: { argb: colors.muted }
        };
        cell.fill = fill(colors.alternate);
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      }

      for (const address of ['A7', 'D7']) {
        const cell = resumen.getCell(address);
        cell.fill = fill(colors.tealSoft);
        cell.font = {
          name: fontName,
          size: address === 'A7' ? 25 : 16,
          bold: true,
          color: { argb: colors.navy }
        };
        cell.alignment = {
          vertical: 'middle',
          horizontal: 'center',
          wrapText: true
        };
      }

      for (const address of ['A9', 'D9']) {
        const cell = resumen.getCell(address);
        cell.font = {
          name: fontName,
          size: 9,
          color: { argb: colors.muted }
        };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      }

      resumen.getRow(7).height = 30;
      resumen.getRow(8).height = 24;
      resumen.getRow(9).height = 25;


      // Canales

      setSection(resumen, 11, 'F', 'DISTRIBUCIÓN POR CANAL');

      resumen.getCell('A12').value = 'Canal';
      resumen.getCell('B12').value = 'Consultas';
      resumen.getCell('C12').value = 'Participación';

      setHeader(resumen, 12, 1, 3);

      canales.forEach((canal, index) => {
        const row = 13 + index;

        resumen.getCell(row, 1).value = canal.nombre;
        resumen.getCell(row, 2).value = canal.cantidad;
        resumen.getCell(row, 3).value =
          total > 0 ? canal.cantidad / total : 0;

        setDataRow(resumen, row, 1, 3, index % 2 === 0);

        resumen.getCell(row, 2).numFmt = '#,##0';
        resumen.getCell(row, 3).numFmt = '0.0%';
      });

      resumen.mergeCells('A18:F18');

      resumen.getCell('A18').value = canalPrincipal
        ? `Canal con mayor actividad: ${canalPrincipal.nombre} · ${canalPrincipal.cantidad} consultas (${total > 0 ? (canalPrincipal.cantidad / total * 100).toFixed(1) : '0.0'}%)`
        : 'Sin información de canales';

      resumen.getCell('A18').font = {
        name: fontName,
        size: 10,
        bold: true,
        color: { argb: colors.teal }
      };
      resumen.getCell('A18').fill = fill(colors.tealSoft);
      resumen.getCell('A18').alignment = {
        vertical: 'middle',
        indent: 1,
        wrapText: true
      };


      // Filtros aplicados

      setSection(resumen, 20, 'F', 'CRITERIOS DEL INFORME');

      const filtros = [
        ['Canal', this.filtroCanal()],
        ['Género', this.filtroGenero()],
        ['Rango de edad', this.filtroEdad()],
        ['Tipo de programa', this.filtroTipoCarrera()],
        ['Fecha desde', this.fechaDesde() || 'Sin límite'],
        ['Fecha hasta', this.fechaHasta() || 'Sin límite']
      ];

      resumen.mergeCells('A21:C21');
      resumen.mergeCells('D21:F21');

      resumen.getCell('A21').value = 'FILTRO';
      resumen.getCell('D21').value = 'VALOR';

      for (const address of ['A21', 'D21']) {
        const cell = resumen.getCell(address);
        cell.font = {
          name: fontName,
          size: 9,
          bold: true,
          color: { argb: colors.white }
        };
        cell.fill = fill(colors.teal);
        cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
      }

      filtros.forEach(([nombre, valor], index) => {
        const row = 22 + index;

        resumen.mergeCells(`A${row}:C${row}`);
        resumen.mergeCells(`D${row}:F${row}`);

        resumen.getCell(`A${row}`).value = nombre;
        resumen.getCell(`D${row}`).value = valor;

        for (const address of [`A${row}`, `D${row}`]) {
          const cell = resumen.getCell(address);
          cell.font = {
            name: fontName,
            size: 10,
            color: { argb: colors.ink }
          };
          cell.fill = fill(index % 2 === 0 ? colors.background : colors.white);
          cell.border = borderBottom;
          cell.alignment = { vertical: 'middle', indent: 1 };
        }
      });

      setSection(resumen, 30, 'F', 'ALCANCE DEL INFORME');

      resumen.mergeCells('A31:F33');

      resumen.getCell('A31').value =
        'Este documento contiene indicadores agregados obtenidos del servidor de EduMetrics. ' +
        'Incluye distribuciones por carrera, canal de comunicación, género y rango de edad. ' +
        'Los porcentajes se calculan sobre la población correspondiente a cada distribución. ' +
        'No incluye datos personales ni registros individuales de interesados.';

      resumen.getCell('A31').font = {
        name: fontName,
        size: 10,
        color: { argb: colors.muted }
      };
      resumen.getCell('A31').fill = fill(colors.background);
      resumen.getCell('A31').alignment = {
        vertical: 'middle',
        horizontal: 'left',
        wrapText: true,
        indent: 1
      };


      // =====================================================
      // HOJA 2 — DISTRIBUCIÓN POR CARRERA
      // =====================================================

      const hojaCarreras = workbook.addWorksheet('Por carrera');

      const segmentos = 20;
      const inicioBarras = 5;
      const finBarras = inicioBarras + segmentos - 1;

      hojaCarreras.getColumn(1).width = 9;
      hojaCarreras.getColumn(2).width = 43;
      hojaCarreras.getColumn(3).width = 17;
      hojaCarreras.getColumn(4).width = 19;

      for (let col = inicioBarras; col <= finBarras; col++) {
        hojaCarreras.getColumn(col).width = 2.5;
      }

      setTitle(
        hojaCarreras,
        'X',
        'DISTRIBUCIÓN DE CONSULTAS POR CARRERA',
        'Ranking de programas académicos según la demanda registrada'
      );

      hojaCarreras.mergeCells('A4:X4');
      hojaCarreras.getCell('A4').value =
        'La longitud de cada barra representa su cantidad de consultas en relación con la carrera de mayor demanda. Los colores distinguen programas.';

      hojaCarreras.getCell('A4').font = {
        name: fontName,
        size: 9,
        italic: true,
        color: { argb: colors.muted }
      };

      hojaCarreras.getCell('A4').alignment = {
        vertical: 'middle',
        wrapText: true
      };

      hojaCarreras.getRow(4).height = 30;

      hojaCarreras.getCell('A5').value = 'Puesto';
      hojaCarreras.getCell('B5').value = 'Carrera';
      hojaCarreras.getCell('C5').value = 'Consultas';
      hojaCarreras.getCell('D5').value = 'Participación';

      hojaCarreras.mergeCells('E5:X5');
      hojaCarreras.getCell('E5').value = 'DISTRIBUCIÓN VISUAL';

      setHeader(hojaCarreras, 5, 1, 4);

      hojaCarreras.getCell('E5').fill = fill(colors.navy);
      hojaCarreras.getCell('E5').font = {
        name: fontName,
        size: 10,
        bold: true,
        color: { argb: colors.white }
      };
      hojaCarreras.getCell('E5').alignment = {
        vertical: 'middle',
        horizontal: 'center'
      };

      hojaCarreras.views = [
        { state: 'frozen', ySplit: 5 }
      ];

      const maxCarrera = Math.max(
        0,
        ...carreras.map(c => c.cantidad)
      );

      const barColors = [
        'FF347E80',
        'FF527D9B',
        'FF589181',
        'FFB08B54',
        'FF8575A5',
        'FF477C83',
        'FF708A9D'
      ];

      const firstCareerRow = 6;

      carreras.forEach((item, index) => {
        const row = firstCareerRow + index;

        const percentage = Math.min(
          100,
          Math.max(0, item.porcentaje)
        );

        hojaCarreras.getCell(row, 1).value = index + 1;
        hojaCarreras.getCell(row, 2).value = item.nombre;
        hojaCarreras.getCell(row, 3).value = item.cantidad;
        hojaCarreras.getCell(row, 4).value = percentage / 100;

        setDataRow(hojaCarreras, row, 1, 4, index % 2 === 0);

        hojaCarreras.getCell(row, 1).alignment = {
          horizontal: 'center',
          vertical: 'middle'
        };

        hojaCarreras.getCell(row, 3).numFmt = '#,##0';
        hojaCarreras.getCell(row, 4).numFmt = '0.0%';

        const filledSegments = maxCarrera > 0
          ? Math.max(1, Math.round(
            (item.cantidad / maxCarrera) * segmentos
          ))
          : 0;

        const barColor = barColors[index % barColors.length];

        for (let segment = 0; segment < segmentos; segment++) {
          const cell = hojaCarreras.getCell(
            row,
            inicioBarras + segment
          );

          setBarCell(
            cell,
            segment < filledSegments
              ? barColor
              : colors.track
          );
        }

        hojaCarreras.getRow(row).height = 25;
      });


      // Fila total

      const totalCareerRow = firstCareerRow + carreras.length;

      hojaCarreras.getCell(totalCareerRow, 1).value = '';
      hojaCarreras.getCell(totalCareerRow, 2).value = 'TOTAL DEL PERÍODO';
      hojaCarreras.getCell(totalCareerRow, 3).value = total;
      hojaCarreras.getCell(totalCareerRow, 4).value = total > 0 ? 1 : 0;
      hojaCarreras.getCell(totalCareerRow, 4).numFmt = '0.0%';

      for (let col = 1; col <= 4; col++) {
        const cell = hojaCarreras.getCell(totalCareerRow, col);

        cell.fill = fill(colors.navy);
        cell.font = {
          name: fontName,
          size: 10,
          bold: true,
          color: { argb: colors.white }
        };

        cell.alignment = {
          vertical: 'middle',
          horizontal: col === 2 ? 'left' : 'center'
        };
      }

      hojaCarreras.mergeCells(
        totalCareerRow,
        inicioBarras,
        totalCareerRow,
        finBarras
      );

      hojaCarreras.getCell(totalCareerRow, inicioBarras).value =
        'Consultas del período seleccionado';

      hojaCarreras.getCell(totalCareerRow, inicioBarras).fill = fill(colors.teal);
      hojaCarreras.getCell(totalCareerRow, inicioBarras).font = {
        name: fontName,
        size: 9,
        bold: true,
        color: { argb: colors.white }
      };
      hojaCarreras.getCell(totalCareerRow, inicioBarras).alignment = {
        horizontal: 'center',
        vertical: 'middle'
      };

      hojaCarreras.getRow(totalCareerRow).height = 27;

      if (carreras.length > 0) {
        hojaCarreras.autoFilter = {
          from: 'A5',
          to: `D${totalCareerRow - 1}`
        };
      }


      // =====================================================
      // HOJA 3 — DISTRIBUCIÓN POR CANAL
      // =====================================================

      const hojaCanales = workbook.addWorksheet('Por canal');

      hojaCanales.getColumn(1).width = 25;
      hojaCanales.getColumn(2).width = 18;
      hojaCanales.getColumn(3).width = 19;

      for (let col = 4; col <= 23; col++) {
        hojaCanales.getColumn(col).width = 2.8;
      }

      setTitle(
        hojaCanales,
        'W',
        'DISTRIBUCIÓN POR CANAL DE COMUNICACIÓN',
        'Origen de las consultas registradas en la institución'
      );

      hojaCanales.getCell('A5').value = 'Canal';
      hojaCanales.getCell('B5').value = 'Consultas';
      hojaCanales.getCell('C5').value = 'Participación';

      hojaCanales.mergeCells('D5:W5');
      hojaCanales.getCell('D5').value = 'DISTRIBUCIÓN VISUAL';

      setHeader(hojaCanales, 5, 1, 3);

      hojaCanales.getCell('D5').fill = fill(colors.navy);
      hojaCanales.getCell('D5').font = {
        name: fontName,
        size: 10,
        bold: true,
        color: { argb: colors.white }
      };
      hojaCanales.getCell('D5').alignment = {
        vertical: 'middle',
        horizontal: 'center'
      };

      hojaCanales.views = [
        { state: 'frozen', ySplit: 5 }
      ];

      const maxCanal = Math.max(
        0,
        ...canales.map(c => c.cantidad)
      );

      canales.forEach((canal, index) => {
        const row = 6 + index;

        hojaCanales.getCell(row, 1).value = canal.nombre;
        hojaCanales.getCell(row, 2).value = canal.cantidad;
        hojaCanales.getCell(row, 3).value =
          total > 0 ? canal.cantidad / total : 0;

        setDataRow(hojaCanales, row, 1, 3, index % 2 === 0);

        hojaCanales.getCell(row, 2).numFmt = '#,##0';
        hojaCanales.getCell(row, 3).numFmt = '0.0%';

        const filledSegments = maxCanal > 0
          ? Math.max(1, Math.round(
            (canal.cantidad / maxCanal) * segmentos
          ))
          : 0;

        for (let segment = 0; segment < segmentos; segment++) {
          const cell = hojaCanales.getCell(row, 4 + segment);

          setBarCell(
            cell,
            segment < filledSegments
              ? canal.color
              : colors.track
          );
        }

        hojaCanales.getRow(row).height = 27;
      });

      const totalChannelRow = 6 + canales.length;

      hojaCanales.getCell(totalChannelRow, 1).value = 'TOTAL';
      hojaCanales.getCell(totalChannelRow, 2).value =
        canales.reduce((sum, canal) => sum + canal.cantidad, 0);

      hojaCanales.getCell(totalChannelRow, 3).value =
        total > 0
          ? canales.reduce((sum, canal) => sum + canal.cantidad, 0) / total
          : 0;

      hojaCanales.getCell(totalChannelRow, 2).numFmt = '#,##0';
      hojaCanales.getCell(totalChannelRow, 3).numFmt = '0.0%';

      for (let col = 1; col <= 3; col++) {
        const cell = hojaCanales.getCell(totalChannelRow, col);

        cell.fill = fill(colors.navy);
        cell.font = {
          name: fontName,
          size: 10,
          bold: true,
          color: { argb: colors.white }
        };
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      }

      hojaCanales.mergeCells(
        totalChannelRow,
        4,
        totalChannelRow,
        23
      );

      hojaCanales.getCell(totalChannelRow, 4).value =
        'Resumen de canales del período';

      hojaCanales.getCell(totalChannelRow, 4).fill = fill(colors.teal);
      hojaCanales.getCell(totalChannelRow, 4).font = {
        name: fontName,
        size: 9,
        bold: true,
        color: { argb: colors.white }
      };
      hojaCanales.getCell(totalChannelRow, 4).alignment = {
        horizontal: 'center',
        vertical: 'middle'
      };

      hojaCanales.getRow(totalChannelRow).height = 27;


      // =====================================================
      // HOJA 4 — FILTROS Y ALCANCE
      // =====================================================

      // =====================================================
      // HOJAS 4 Y 5 — DISTRIBUCIONES DEMOGRÁFICAS
      // =====================================================

      const crearHojaDemografica = (
        nombreHoja: string,
        titulo: string,
        descripcion: string,
        items: {
          etiqueta: string;
          cantidad: number;
          porcentaje: number;
        }[],
        totalDistribucion: number,
        paleta: string[]
      ) => {
        const sheet = workbook.addWorksheet(nombreHoja);

        sheet.getColumn(1).width = 36;
        sheet.getColumn(2).width = 18;
        sheet.getColumn(3).width = 19;

        const inicioBarra = 4;
        const finBarra = inicioBarra + segmentos - 1;

        for (let col = inicioBarra; col <= finBarra; col++) {
          sheet.getColumn(col).width = 2.8;
        }

        setTitle(
          sheet,
          'W',
          titulo,
          descripcion
        );

        sheet.getCell('A5').value = 'Categoría';
        sheet.getCell('B5').value = 'Consultas';
        sheet.getCell('C5').value = 'Participación';

        sheet.mergeCells('D5:W5');
        sheet.getCell('D5').value = 'DISTRIBUCIÓN VISUAL';

        setHeader(sheet, 5, 1, 3);

        sheet.getCell('D5').fill = fill(colors.navy);
        sheet.getCell('D5').font = {
          name: fontName,
          size: 10,
          bold: true,
          color: { argb: colors.white }
        };

        sheet.getCell('D5').alignment = {
          vertical: 'middle',
          horizontal: 'center'
        };

        sheet.views = [
          { state: 'frozen', ySplit: 5 }
        ];

        const maxCantidad = Math.max(
          0,
          ...items.map(item => item.cantidad)
        );

        items.forEach((item, index) => {
          const row = 6 + index;

          sheet.getCell(row, 1).value = item.etiqueta;
          sheet.getCell(row, 2).value = item.cantidad;
          sheet.getCell(row, 3).value = item.porcentaje / 100;

          setDataRow(sheet, row, 1, 3, index % 2 === 0);

          sheet.getCell(row, 2).numFmt = '#,##0';
          sheet.getCell(row, 3).numFmt = '0.0%';

          const segmentosCompletos = maxCantidad > 0
            ? Math.max(
              1,
              Math.round((item.cantidad / maxCantidad) * segmentos)
            )
            : 0;

          const colorBarra = paleta[index % paleta.length];

          for (let segmento = 0; segmento < segmentos; segmento++) {
            const cell = sheet.getCell(row, inicioBarra + segmento);

            setBarCell(
              cell,
              segmento < segmentosCompletos
                ? colorBarra
                : colors.track
            );
          }

          sheet.getRow(row).height = 27;
        });

        // Total de la distribución

        const filaTotal = 6 + items.length;

        sheet.getCell(filaTotal, 1).value = 'TOTAL';
        sheet.getCell(filaTotal, 2).value = totalDistribucion;
        sheet.getCell(filaTotal, 3).value =
          totalDistribucion > 0 ? 1 : 0;

        sheet.getCell(filaTotal, 2).numFmt = '#,##0';
        sheet.getCell(filaTotal, 3).numFmt = '0.0%';

        for (let col = 1; col <= 3; col++) {
          const cell = sheet.getCell(filaTotal, col);

          cell.fill = fill(colors.navy);
          cell.font = {
            name: fontName,
            size: 10,
            bold: true,
            color: { argb: colors.white }
          };

          cell.alignment = {
            vertical: 'middle',
            horizontal: 'center'
          };
        }

        sheet.mergeCells(
          filaTotal,
          inicioBarra,
          filaTotal,
          finBarra
        );

        sheet.getCell(filaTotal, inicioBarra).value =
          'Total de registros considerados en esta distribución';

        sheet.getCell(filaTotal, inicioBarra).fill = fill(colors.teal);
        sheet.getCell(filaTotal, inicioBarra).font = {
          name: fontName,
          size: 9,
          bold: true,
          color: { argb: colors.white }
        };

        sheet.getCell(filaTotal, inicioBarra).alignment = {
          horizontal: 'center',
          vertical: 'middle'
        };

        sheet.getRow(filaTotal).height = 27;

        if (items.length > 0) {
          sheet.autoFilter = {
            from: 'A5',
            to: `C${filaTotal - 1}`
          };
        }

        // Nota metodológica

        const filaNota = filaTotal + 2;

        sheet.mergeCells(`A${filaNota}:W${filaNota + 1}`);

        sheet.getCell(`A${filaNota}`).value =
          'Los porcentajes se calculan sobre el total de registros de esta distribución. ' +
          'Las barras comparan la cantidad de consultas de cada categoría respecto de la categoría con mayor cantidad.';

        sheet.getCell(`A${filaNota}`).font = {
          name: fontName,
          size: 9,
          italic: true,
          color: { argb: colors.muted }
        };

        sheet.getCell(`A${filaNota}`).fill = fill(colors.background);

        sheet.getCell(`A${filaNota}`).alignment = {
          vertical: 'middle',
          horizontal: 'left',
          wrapText: true,
          indent: 1
        };
      };

      // Hoja por género

      crearHojaDemografica(
        'Por género',
        'DISTRIBUCIÓN DE CONSULTAS POR GÉNERO',
        'Distribución de las consultas según el género registrado',
        distribucionGenero,
        totalDistribucionGenero,
        [
          colors.teal,
          colors.blue,
          colors.green,
          colors.gold,
          colors.purple,
          'FF73818C'
        ]
      );

      // Hoja por edad

      crearHojaDemografica(
        'Por edad',
        'DISTRIBUCIÓN DE CONSULTAS POR EDAD',
        'Distribución de las consultas según el rango etario',
        distribucionEdad,
        totalDistribucionEdad,
        [
          colors.blue,
          colors.teal,
          colors.green,
          colors.gold,
          colors.purple,
          'FF73818C'
        ]
      );

      const hojaFiltros = workbook.addWorksheet('Filtros');

      hojaFiltros.columns = [
        { width: 28 },
        { width: 46 }
      ];

      setTitle(
        hojaFiltros,
        'B',
        'CRITERIOS DE CONSULTA',
        'Configuración utilizada para generar este informe'
      );

      setSection(hojaFiltros, 5, 'B', 'FILTROS APLICADOS');

      const etiqueta = (valor: string): string => {
        const etiquetas: Record<string, string> = {
          todos: 'Todos',
          whatsapp: 'WhatsApp',
          web: 'Web',
          presencial: 'Presencial',
          correo: 'Correo',
          masculino: 'Masculino',
          femenino: 'Femenino',
          otro: 'Otro',
          prefiero_no_decirlo: 'Prefiero no decirlo',
          '17-25': '17 a 25 años',
          '26-35': '26 a 35 años',
          '36-50': '36 a 50 años',
          '51+': 'Más de 50 años',
          carrera: 'Carrera de Grado',
          licenciatura: 'Licenciatura',
          tecnicatura: 'Tecnicatura',
          master: 'Máster / Posgrado',
          diplomatura: 'Diplomatura',
          curso: 'Curso',
          taller: 'Taller',
          seminario: 'Seminario'
        };

        return etiquetas[valor] ?? valor;
      };

      const filtrosAplicados = [
        ['Canal de ingreso', etiqueta(this.filtroCanal())],
        ['Género', etiqueta(this.filtroGenero())],
        ['Rango de edad', etiqueta(this.filtroEdad())],
        ['Tipo de programa', etiqueta(this.filtroTipoCarrera())],
        ['Fecha desde', this.fechaDesde() || 'Sin límite'],
        ['Fecha hasta', this.fechaHasta() || 'Sin límite'],
        ['Fecha de generación', new Date().toLocaleString('es-AR')]
      ];

      hojaFiltros.getCell('A6').value = 'Criterio';
      hojaFiltros.getCell('B6').value = 'Selección';

      setHeader(hojaFiltros, 6, 1, 2);

      filtrosAplicados.forEach(([criterio, valor], index) => {
        const row = 7 + index;

        hojaFiltros.getCell(row, 1).value = criterio;
        hojaFiltros.getCell(row, 2).value = valor;

        setDataRow(hojaFiltros, row, 1, 2, index % 2 === 0);
      });

      setSection(hojaFiltros, 16, 'B', 'NOTAS Y ALCANCE');

      const notas = [
        'Los datos de este archivo corresponden a las métricas agregadas obtenidas del servidor.',
        'Los porcentajes se calculan sobre el total de registros de cada distribución.',
        'Las barras comparativas utilizan como referencia el valor máximo de cada categoría.',
        'No se exportan teléfonos, correos electrónicos ni datos identificatorios de interesados.',
        'Las distribuciones por género y edad respetan los demás filtros aplicados, pero no se limitan por su propio filtro.'
      ];

      notas.forEach((nota, index) => {
        const row = 17 + index;

        hojaFiltros.mergeCells(`A${row}:B${row}`);
        hojaFiltros.getCell(row, 1).value = `• ${nota}`;

        hojaFiltros.getCell(row, 1).font = {
          name: fontName,
          size: 10,
          color: { argb: colors.muted }
        };
        hojaFiltros.getCell(row, 1).fill = fill(colors.background);
        hojaFiltros.getCell(row, 1).alignment = {
          vertical: 'middle',
          wrapText: true,
          indent: 1
        };

        hojaFiltros.getRow(row).height = 32;
      });


      // =====================================================
      // CONFIGURACIÓN GENERAL DE LAS HOJAS
      // =====================================================

      for (const sheet of workbook.worksheets) {
        sheet.properties.defaultRowHeight = 23;

        sheet.pageSetup = {
          orientation: 'landscape',
          fitToPage: true,
          fitToWidth: 1,
          fitToHeight: 0,
          paperSize: 9
        };
      }

      workbook.views = [
        {
          x: 0,
          y: 0,
          width: 18000,
          height: 10000,
          firstSheet: 0,
          activeTab: 0,
          visibility: 'visible'
        }
      ];


      // =====================================================
      // GENERAR ARCHIVO
      // =====================================================

      const buffer = await workbook.xlsx.writeBuffer();

      const bytes = new Uint8Array(
        buffer as unknown as ArrayLike<number>
      );

      const blob = new Blob(
        [bytes.buffer as ArrayBuffer],
        {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        }
      );

      const url = URL.createObjectURL(blob);

      const fecha = new Date();
      const nombreArchivo =
        `EduMetrics_Informe_${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}.xlsx`;

      const link = document.createElement('a');

      link.href = url;
      link.download = nombreArchivo;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    } catch (error) {
      console.error('Error al generar el informe Excel:', error);
    } finally {
      this.isExporting.set(false);
    }
  }


}