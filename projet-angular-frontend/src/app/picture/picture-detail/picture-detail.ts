import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Pictures } from '../../core/pictures';
import { Auth } from '../../core/auth';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { PictureUi, PictureComment } from '../../core/models';
import { ImageSrcPipe } from '../../shared/image-src-pipe';

@Component({
  selector: 'app-picture-detail',
  imports: [ReactiveFormsModule, CommonModule, ImageSrcPipe, RouterLink],
  templateUrl: './picture-detail.html',
  styleUrl: './picture-detail.css'
})
export class PictureDetail {

  readonly id = signal<number>(0);
  readonly picture = signal<PictureUi | null>(null);
  readonly pictures = inject(Pictures);
  readonly comments = signal<readonly PictureComment[]>([]);
  readonly commentCtrl = new FormControl<string>('', {
    nonNullable: true,
    validators: [Validators.required]
  });

  constructor(
    private readonly route: ActivatedRoute,
    private readonly pic: Pictures,
    public readonly auth: Auth
  ) {
    // Init id ici pour éviter "used before initialization"
    this.id.set(Number(this.route.snapshot.paramMap.get('id')));
    this.load();
  }

  private load(): void {
    const pid = this.id();
    this.pic.getOne(pid).subscribe(p => this.picture.set(p));
    this.pic.getComments(pid).subscribe((cs: PictureComment[]) => this.comments.set(cs));
  }

  toggleLike(): void {
    this.pic.like(this.id()).subscribe(pUi => this.picture.set(pUi));
  }

  post(): void {
    const text = (this.commentCtrl.value ?? '').trim();
    if (!text) return;

    // on mémorise l'id de l'image
    const pid = this.id();

    this.pictures.postComment(pid, text).subscribe({
      next: (saved) => {
        // 1) insérer en tête de liste (affichage instantané)
        this.comments.update(list => [saved, ...list]);

        // 2) nettoyer le formulaire
        this.commentCtrl.setValue('');
        this.commentCtrl.markAsPristine();
        this.commentCtrl.markAsUntouched();

        // (optionnel) faire défiler jusqu’au nouveau commentaire
        // setTimeout(() => document.querySelector('.list-group-item')?.scrollIntoView({ behavior: 'smooth' }), 0);
      },
      error: () => {
        // (optionnel) afficher un message utilisateur
        // this.error.set('Impossible de poster le commentaire');
      }
    });
  }

}