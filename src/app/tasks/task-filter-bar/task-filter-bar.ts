import { Component, computed, input } from '@angular/core';
import { FieldTree } from '@angular/forms/signals';
import { SelectField } from '../../shared/select-field/select-field';
import { TextField } from '../../shared/text-field/text-field';
import { TASK_STATUS_OPTIONS } from '../task';
import { TaskFilters } from '../task-filters';

@Component({
  selector: 'app-task-filter-bar',
  imports: [SelectField, TextField],
  templateUrl: './task-filter-bar.html',
  host: {
    role: 'search',
    class: 'grid gap-4 rounded-xl bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-4',
  },
})
export class TaskFilterBar {
  readonly filters = input.required<FieldTree<TaskFilters>>();
  readonly projects = input.required<{ id: string; name: string }[]>();

  protected readonly projectOptions = computed(() => [
    { value: '', label: 'Visi projektai' },
    ...this.projects().map(({ id, name }) => ({ value: id, label: name })),
  ]);
  protected readonly statusOptions = [
    { value: '', label: 'Visos būsenos' },
    ...TASK_STATUS_OPTIONS,
  ];
  protected readonly showOptions = [
    { value: 'all', label: 'Visos užduotys' },
    { value: 'created', label: 'Mano sukurtos' },
    { value: 'assigned', label: 'Man priskirtos' },
  ];
  protected readonly sortOptions = [
    { value: 'newest', label: 'Naujausios viršuje' },
    { value: 'dueDate', label: 'Artimiausias terminas' },
  ];
}
