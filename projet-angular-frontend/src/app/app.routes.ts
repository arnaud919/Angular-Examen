import { Routes } from '@angular/router';
import { Home } from './home/home/home';
import { Login } from './auth/login/login';
import { PictureDetail } from './picture/picture-detail/picture-detail';
import { PostPicture } from './picture/post-picture/post-picture';
import { Register } from './auth/register/register';
import { NotFound } from './misc/not-found/not-found';

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'login', component: Login },
    { path: 'register', component: Register },
    { path: 'picture/:id', component: PictureDetail },
    { path: 'post', component: PostPicture },
    {
        path: 'user/:id',
        loadComponent: () => import('./user/user-pictures/user-pictures').then(m => m.UserPictures)
    },
    { path: '**', component: NotFound },
];