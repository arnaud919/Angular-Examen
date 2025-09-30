import { Component, inject } from '@angular/core';
import { Auth } from '../../core/auth';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-menu',
  imports: [RouterLink],
  templateUrl: './menu.html',
  styleUrl: './menu.css'
})
export class Menu {
  readonly auth = inject(Auth);

  logout(): void {
    this.auth.logout().subscribe(() => this.auth.setLoggedUser(null));
  }
}
