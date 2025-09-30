import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'imageSrc', standalone: true })
export class ImageSrcPipe implements PipeTransform {
  transform(value: string | null | undefined, base = '/images/'): string {
    if (!value) return 'data:,';
    if (/^https?:\/\//i.test(value)) return value; // URL absolue
    if (value.startsWith('/')) return value;       // déjà préfixé (/images/...)
    return base.endsWith('/') ? base + value : `${base}/${value}`;
  }
}
