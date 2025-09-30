import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Page, PictureComment, PictureRaw, PictureUi } from './models';
import { Auth } from './auth';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Pictures {

  private readonly http = inject(HttpClient);
  private readonly auth = inject(Auth);

  /** Dernières images (pagination Spring) */
  getLatest(page = 0, size = 5, sort = 'createdAt,desc') {
    const params = new HttpParams()
      .set('pageNumber', String(page))
      .set('pageSize', String(size))
      .set('sort', sort);

    return this.http.get<Page<PictureRaw>>('/api/picture', { params }).pipe(
      map(res => ({
        ...res,
        content: res.content.map(p => this.toUi(p))
      }))
    );
  }

  /** Détail */
  getOne(id: number) {
    return this.http.get<PictureRaw>(`/api/picture/${id}`).pipe(
      map(p => this.toUi(p))
    );
  }

  /** Mapping entité -> UI */
  private toUi(p: PictureRaw): PictureUi {
    const me = this.auth.currentUser();
    const likesCount = p.likes?.length ?? 0;
    const likedByMe = !!me && !!p.likes?.some(u => u.id === me.id);
    return { ...p, likesCount, likedByMe };
  }

  /** Commentaires, upload, like... (inchangés) */
  getComments(pictureId: number) {
    return this.http.get<PictureComment[]>(`/api/picture/${pictureId}/comment`);
  }

  postComment(pictureId: number, content: string) {
    return this.http.post<PictureComment>('/api/comment', { pictureId, content });
  }

  like(pictureId: number) {
    // si ton backend renvoie l'entité PictureRaw après le like, on remappe vers UI
    return this.http.patch<PictureRaw>(`/api/picture/${pictureId}/like`, {}).pipe(
      map(p => this.toUi(p))
    );
  }

  getByUser(userId: number, page = 0, size = 12, sort = 'createdAt,desc') {
    const params = new HttpParams()
      .set('page', String(page))
      .set('size', String(size))
      .set('sort', sort);

    return this.http.get<Page<PictureRaw>>(`/api/picture/user/${userId}`, { params })
      .pipe(map(res => ({ ...res, content: res.content.map(p => this.toUi(p)) })));
  }

  uploadImage(file: File) {
    const form = new FormData();
    form.append('image', file);
    return this.http.post<{ filename: string }>(`/api/picture/upload`, form)
      .pipe(map(res => res.filename));
  }

  createPicture(payload: { readonly title: string; readonly description: string; readonly image: string }) {
    return this.http.post<PictureRaw>(`/api/picture`, payload).pipe(map(p => this.toUi(p)));
  }

}
