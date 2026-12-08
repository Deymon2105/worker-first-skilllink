import { Pipe, PipeTransform } from '@angular/core';

/** Formatea el rango de precios en CLP: "$350.000 – $1.500.000". */
@Pipe({ name: 'precioRango' })
export class PrecioRangoPipe implements PipeTransform {
  private readonly formato = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  });

  transform(
    minimo: number | null | undefined,
    maximo?: number | null,
    moneda = 'CLP',
  ): string {
    const fmt = this.formateador(moneda);
    if (minimo == null && maximo == null) {
      return 'A convenir';
    }
    if (minimo != null && maximo != null) {
      return minimo === maximo
        ? fmt.format(minimo)
        : `${fmt.format(minimo)} – ${fmt.format(maximo)}`;
    }
    return fmt.format((minimo ?? maximo) as number);
  }

  private formateador(moneda: string): Intl.NumberFormat {
    if (moneda === 'CLP') {
      return this.formato;
    }
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: moneda,
      maximumFractionDigits: 0,
    });
  }
}
