import { Component, signal } from '@angular/core';
import { PictureUi } from '../../core/models';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Pictures } from '../../core/pictures';
import { HttpParams } from '@angular/common/http';
import { ImageSrcPipe } from '../../shared/image-src-pipe';

@Component({
  selector: 'app-user-pictures',
  imports: [RouterLink, ImageSrcPipe],
  templateUrl: './user-pictures.html',
  styleUrl: './user-pictures.css'
})

export class UserPictures {
  readonly uid = signal<number>(0);
  readonly pictures = signal<readonly PictureUi[]>([]);
  readonly page = signal(0);
  readonly totalPages = signal(1);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  private readonly size = 8;

  constructor(private readonly route: ActivatedRoute, private readonly pics: Pictures) {
    this.uid.set(Number(this.route.snapshot.paramMap.get('id')));
    this.load();
  }

  private load(): void {
    this.loading.set(true); this.error.set(null);
    const params = new HttpParams().set('page', this.page()).set('size', this.size);
    // Adapte l’URL à ton back (expose /api/picture/user/{id} paginé)
    this.pics.getByUser(this.uid(), this.page(), this.size).subscribe({
      next: (res) => { this.pictures.set(res.content); this.totalPages.set(res.totalPages); this.loading.set(false); },
      error: () => { this.error.set('Impossible de charger les images'); this.loading.set(false); }
    });
  }

  next(): void { if (this.page() < this.totalPages() - 1) { this.page.update(p => p + 1); this.load(); } }
  prev(): void { if (this.page() > 0) { this.page.update(p => p - 1); this.load(); } }
}
