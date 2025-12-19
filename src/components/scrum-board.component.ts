
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreService, Ticket, Status } from '../services/store.service';

@Component({
  selector: 'app-scrum-board',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="h-full overflow-x-auto pb-4">
      <div class="flex gap-4 min-w-max h-full">
        @for (col of columns; track col.id) {
          <div class="w-80 flex flex-col h-full bg-[#161616] rounded-lg border border-[#333]">
            <!-- Column Header -->
            <div class="p-3 border-b border-[#333] flex justify-between items-center bg-[#202020] rounded-t-lg sticky top-0">
              <div class="flex items-center gap-2">
                <span class="w-3 h-3 rounded-full" [style.background-color]="col.color"></span>
                <h3 class="font-bold text-gray-200 text-sm">{{ col.title }}</h3>
              </div>
              <span class="text-xs bg-[#333] px-2 py-0.5 rounded text-gray-400">
                {{ getTicketsByStatus(col.id).length }}
              </span>
            </div>

            <!-- Column Body -->
            <div class="flex-1 overflow-y-auto p-3 space-y-3">
              @for (ticket of getTicketsByStatus(col.id); track ticket.id) {
                <div 
                  (click)="store.selectTicket(ticket.id)"
                  class="bg-[#252525] p-3 rounded border border-[#333] hover:border-accent cursor-pointer group shadow-sm transition-all hover:translate-y-[-2px]">
                  
                  <!-- Ticket Tags -->
                  <div class="flex gap-2 mb-2 flex-wrap">
                    <span class="text-[10px] px-1.5 py-0.5 rounded border"
                      [class.border-red-500]="ticket.severity === 'Critical'"
                      [class.text-red-500]="ticket.severity === 'Critical'"
                      [class.border-orange-500]="ticket.severity === 'High'"
                      [class.text-orange-500]="ticket.severity === 'High'"
                      [class.border-blue-500]="ticket.severity === 'Medium'"
                      [class.text-blue-500]="ticket.severity === 'Medium'"
                      [class.border-green-500]="ticket.severity === 'Low'"
                      [class.text-green-500]="ticket.severity === 'Low'">
                      {{ ticket.severity }}
                    </span>
                    <span class="text-[10px] px-1.5 py-0.5 rounded bg-[#333] text-gray-400">{{ ticket.type }}</span>
                  </div>

                  <p class="text-sm font-medium text-white mb-2 leading-tight">{{ ticket.title }}</p>
                  
                  <div class="flex justify-between items-center mt-3">
                    <span class="text-xs text-gray-500 font-mono">{{ ticket.id }}</span>
                    
                    <!-- Action Buttons (Move) -->
                    <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      @if (col.id !== 'Backlog') {
                        <button (click)="moveTicket(ticket.id, -1, $event)" class="p-1 hover:bg-[#333] rounded text-gray-400 hover:text-white" title="Move Left">←</button>
                      }
                      @if (col.id !== 'Closed') {
                         <button (click)="moveTicket(ticket.id, 1, $event)" class="p-1 hover:bg-[#333] rounded text-gray-400 hover:text-white" title="Move Right">→</button>
                      }
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `
})
export class ScrumBoardComponent {
  store = inject(StoreService);

  columns: {id: Status, title: string, color: string}[] = [
    { id: 'Backlog', title: 'Product Backlog', color: '#6b7280' },
    { id: 'Sprint', title: 'Sprint Backlog', color: '#8b5cf6' },
    { id: 'Analysis', title: 'En Análisis', color: '#3b82f6' },
    { id: 'Review', title: 'En Revisión (QA)', color: '#eab308' },
    { id: 'Done', title: 'Terminado', color: '#22c55e' },
    { id: 'Closed', title: 'Cerrado', color: '#ef4444' }
  ];

  getTicketsByStatus(status: Status) {
    return this.store.tickets().filter(t => t.status === status);
  }

  moveTicket(id: string, direction: number, event: Event) {
    event.stopPropagation();
    const ticket = this.store.tickets().find(t => t.id === id);
    if (!ticket) return;

    const currentIndex = this.columns.findIndex(c => c.id === ticket.status);
    const newIndex = currentIndex + direction;

    if (newIndex >= 0 && newIndex < this.columns.length) {
      this.store.updateTicketStatus(id, this.columns[newIndex].id);
    }
  }
}
