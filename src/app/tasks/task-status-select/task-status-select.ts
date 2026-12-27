import { Component, model } from '@angular/core';
import { form } from '@angular/forms/signals';
import { SelectField } from '../../shared/select-field/select-field';
import { TASK_STATUS_OPTIONS, TaskStatus } from '../task';

@Component({
  selector: 'app-task-status-select',
  imports: [SelectField],
  template: '<app-select-field [field]="statusField" label="Būsena" [options]="options" />',
})
export class TaskStatusSelect {
  readonly status = model.required<TaskStatus>();

  protected readonly statusField = form(this.status);
  protected readonly options = TASK_STATUS_OPTIONS;
}
