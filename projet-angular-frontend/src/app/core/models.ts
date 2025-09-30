export interface User {
  id: number;
  email: string;
  displayName: string;
  role: string;
}

export interface PictureComment {
  id: number;
  content: string;
  createdAt: string; // ISO
  author: User;
}

export interface PictureRaw {
  readonly id: number;
  readonly image: string;
  readonly description: string;
  readonly title: string;
  readonly createdAt: string; // LocalDateTime -> ISO string en JSON
  readonly author: User;      // @ManyToOne(fetch = EAGER)
  readonly likes: readonly User[]; // @ManyToMany
  // comments est @JsonIgnore -> non présent dans la réponse, on les charge via un endpoint dédié
}

/** Modèle UI enrichi (dérivé côté front) */
export interface PictureUi extends PictureRaw {
  readonly likesCount: number;
  readonly likedByMe: boolean;
}

export interface Page<T> {
  readonly content: readonly T[];
  readonly totalPages: number;
  readonly totalElements?: number;
}

export interface RegisterPayload {
  readonly displayName: string;
  readonly email: string;
  readonly password: string;
}
