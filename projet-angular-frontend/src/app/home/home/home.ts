import { Component, signal } from '@angular/core';
import { Pictures } from '../../core/pictures';
import { PictureUi } from '../../core/models';
import { RouterLink } from '@angular/router';
import { ImageSrcPipe } from "../../shared/image-src-pipe";

@Component({
  selector: 'app-home',
  imports: [RouterLink, ImageSrcPipe],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  readonly pictures = signal<readonly PictureUi[]>([]);
  readonly page = signal(0);
  readonly totalPages = signal(1);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  private readonly pageSize = 5;


  constructor(private readonly picturesSrv: Pictures) {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.picturesSrv.getLatest(this.page(), this.pageSize).subscribe({
      next: res => {
        this.pictures.set(res.content);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger les images.');
        this.loading.set(false);
      }
    });
  }

  next(): void {
    if (this.page() < this.totalPages() - 1) {
      this.page.update(p => p + 1);
      this.load();
    }
  }

  prev(): void {
    if (this.page() > 0) {
      this.page.update(p => p - 1);
      this.load();
    }
  }
}
