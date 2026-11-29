import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../environments/environment';

/** Formats UTC instants in the pharmacy zone, independently of the browser zone. */
@Pipe({ name: 'pharmacyTime' })
export class PharmacyTime implements PipeTransform {
  transform(value: string | null | undefined, zone = environment.pharmacyTimezone): string {
    if (!value) return '';
    const parts = new Intl.DateTimeFormat('pt-BR', {
      timeZone: zone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date(value));
    const part = (type: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === type)?.value;
    return `${part('day')}/${part('month')}/${part('year')} ${part('hour')}:${part('minute')}`;
  }
}
