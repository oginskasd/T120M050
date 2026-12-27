import { Component, input, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Button } from '../../shared/button';

@Component({
  selector: 'app-header',
  imports: [Button, RouterLink, RouterLinkActive],
  templateUrl: './header.html',
})
export class Header {
  // null: nobody is signed in
  readonly userName = input.required<string | null>();
  readonly logout = output<void>();

  protected readonly links = [
    { path: '/tasks', label: 'Užduotys' },
    { path: '/projects', label: 'Projektai' },
  ];
}
