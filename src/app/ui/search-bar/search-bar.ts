import { Component, EventEmitter, Output } from '@angular/core';
import { InputTextModule } from 'primeng/inputtext';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [InputTextModule],
  template: `
    <span class="p-input-icon-left">
      <i class="pi pi-search"></i>
      <input type="text" pInputText placeholder="Buscar acción…" (input)="onInput($event)">
    </span>
  `
})
export class SearchBarComponent {
  @Output() search = new EventEmitter<string>();
  onInput(ev: Event){ this.search.emit((ev.target as HTMLInputElement).value); }
}
