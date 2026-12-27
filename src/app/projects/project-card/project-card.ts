import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Project } from '../project';

@Component({
  selector: 'app-project-card',
  imports: [RouterLink],
  templateUrl: './project-card.html',
  host: { class: 'grid gap-x-6 gap-y-2 px-5 py-4 md:grid-cols-[1fr_15rem]' },
})
export class ProjectCard {
  readonly project = input.required<Project>();
  readonly ownerName = input.required<string>();
  readonly taskCount = input.required<number>();
}
