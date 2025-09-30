import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, FormGroup, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Pictures } from '../../core/pictures';

type PostForm = {
  title: FormControl<string>;
  description: FormControl<string>;
};

@Component({
  selector: 'app-post-picture',
  imports: [ReactiveFormsModule],
  templateUrl: './post-picture.html',
  styleUrl: './post-picture.css'
})

export class PostPicture {
  readonly form: FormGroup<PostForm>;
  readonly fileError = signal<string | null>(null);
  file: File | null = null;

  constructor(
    private readonly fb: NonNullableFormBuilder,
    private readonly pictures: Pictures,
    private readonly router: Router
  ) {
    this.form = this.fb.group({
      title: this.fb.control('', [Validators.required, Validators.maxLength(200)]),
      description: this.fb.control('', [Validators.maxLength(4000)])
    });
  }

  onFile(e: Event): void {
    const input = e.target as HTMLInputElement;
    const f = input.files && input.files[0] ? input.files[0] : null;
    this.file = f;
    if (!f) { this.fileError.set('Fichier requis'); return; }
    if (!f.type.startsWith('image/')) { this.fileError.set('Le fichier doit être une image'); this.file = null; return; }
    this.fileError.set(null);
  }

  submit(): void {
    if (this.form.invalid || !this.file) { this.fileError.set(!this.file ? 'Fichier requis' : null); return; }
    const { title, description } = this.form.getRawValue();

    // 1) Upload multipart → renvoie le nom/URL stocké côté serveur
    this.pictures.uploadImage(this.file).subscribe({
      next: (filename) => {
        // 2) Création de l’entité avec le nom du fichier
        this.pictures.createPicture({ title, description, image: filename }).subscribe(created => {
          this.router.navigate(['/navigate', created.id]);
        });
      },
      error: () => this.fileError.set("Échec de l'upload")
    });
  }
}
