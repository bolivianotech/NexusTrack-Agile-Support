
import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreService } from './services/store.service';
import { DashboardComponent } from './components/dashboard.component';
import { ScrumBoardComponent } from './components/scrum-board.component';
import { TicketModalComponent } from './components/ticket-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, DashboardComponent, ScrumBoardComponent, TicketModalComponent],
  template: `
    <div class="flex h-screen overflow-hidden bg-[#1f1f1f] text-white font-sans selection:bg-accent selection:text-white">
      
      <!-- Sidebar Navigation -->
      <aside class="w-64 bg-[#181818] border-r border-[#333] flex flex-col flex-shrink-0">
        <div class="p-6 border-b border-[#333] flex items-center gap-3">
          <div class="w-8 h-8 rounded bg-accent flex items-center justify-center font-bold text-white">N</div>
          <h1 class="font-bold text-xl tracking-tight">Nexus<span class="text-accent">Track</span></h1>
        </div>

        <nav class="flex-1 p-4 space-y-2">
          <button 
            (click)="currentView.set('dashboard')"
            [class.bg-[#2a2a2a]]="currentView() === 'dashboard'"
            [class.text-accent]="currentView() === 'dashboard'"
            class="w-full text-left px-4 py-3 rounded-md hover:bg-[#2a2a2a] transition-colors flex items-center gap-3 text-gray-300 font-medium">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
            Dashboard
          </button>
          
          <button 
            (click)="currentView.set('board')"
            [class.bg-[#2a2a2a]]="currentView() === 'board'"
            [class.text-accent]="currentView() === 'board'"
            class="w-full text-left px-4 py-3 rounded-md hover:bg-[#2a2a2a] transition-colors flex items-center gap-3 text-gray-300 font-medium">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
            Scrum Board
          </button>

          <div class="mt-8 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Productos</div>
          <div class="mt-2 space-y-1">
             @for (prod of store.products(); track prod.id) {
               <div class="px-4 py-2 text-sm text-gray-400 hover:text-white cursor-pointer flex items-center gap-2">
                 <span class="w-2 h-2 rounded-full bg-gray-600"></span>
                 {{ prod.name }}
               </div>
             }
          </div>
        </nav>

        <div class="p-4 border-t border-[#333]">
           <div class="flex items-center gap-3">
             <img [src]="currentUser.avatar" class="w-10 h-10 rounded-full border border-gray-600">
             <div>
               <p class="text-sm font-medium text-white">{{ currentUser.name }}</p>
               <p class="text-xs text-gray-500">{{ currentUser.role }}</p>
             </div>
           </div>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 flex flex-col min-w-0">
        <!-- Topbar -->
        <header class="h-16 border-b border-[#333] bg-[#1f1f1f] flex items-center justify-between px-8 flex-shrink-0">
          <h2 class="text-xl font-bold text-white">
            @if (currentView() === 'dashboard') { Dashboard General }
            @else { Tablero Scrum }
          </h2>
          
          <button (click)="openNewTicket()" class="bg-accent hover:bg-orange-600 text-white px-4 py-2 rounded-md font-medium text-sm flex items-center gap-2 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
            Crear Requerimiento (PR)
          </button>
        </header>

        <!-- View Content -->
        <div class="flex-1 overflow-auto p-6 relative">
          @if (currentView() === 'dashboard') {
            <app-dashboard />
          } @else {
            <app-scrum-board />
          }
        </div>
      </main>

    </div>

    <!-- Modals -->
    @if (store.selectedTicketId() || isCreatingNew()) {
      <app-ticket-modal 
        [ticket]="selectedTicket()" 
        (close)="closeModal()" />
    }
  `
})
export class AppComponent {
  store = inject(StoreService);
  currentView = signal<'dashboard' | 'board'>('dashboard');
  isCreatingNew = signal(false);

  // Mock current logged in user
  currentUser = this.store.users()[0];

  selectedTicket = computed(() => {
    const id = this.store.selectedTicketId();
    if (!id) return null;
    return this.store.tickets().find(t => t.id === id) || null;
  });

  openNewTicket() {
    this.store.selectTicket(null);
    this.isCreatingNew.set(true);
  }

  closeModal() {
    this.store.selectTicket(null);
    this.isCreatingNew.set(false);
  }
}
