
import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreService } from '../services/store.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-8 animate-fade-in">
      <!-- KPI Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-[#252525] p-6 rounded-lg border border-[#333]">
          <h3 class="text-gray-400 text-sm font-semibold uppercase">Total Tickets</h3>
          <p class="text-3xl font-bold text-white mt-2">{{ store.stats().total }}</p>
        </div>
        <div class="bg-[#252525] p-6 rounded-lg border border-[#333]">
          <h3 class="text-gray-400 text-sm font-semibold uppercase">Tickets Críticos</h3>
          <p class="text-3xl font-bold text-red-500 mt-2">{{ store.stats().critical }}</p>
        </div>
        <div class="bg-[#252525] p-6 rounded-lg border border-[#333]">
          <h3 class="text-gray-400 text-sm font-semibold uppercase">Bugs Reportados</h3>
          <p class="text-3xl font-bold text-orange-400 mt-2">{{ store.stats().bugs }}</p>
        </div>
        <div class="bg-[#252525] p-6 rounded-lg border border-[#333]">
          <h3 class="text-gray-400 text-sm font-semibold uppercase">Terminados</h3>
          <p class="text-3xl font-bold text-green-500 mt-2">{{ store.stats().done }}</p>
        </div>
      </div>

      <!-- Main Visualizations Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <!-- Status Distribution Chart (CSS/SVG) -->
        <div class="bg-[#252525] p-6 rounded-lg border border-[#333]">
          <h3 class="text-xl font-bold text-white mb-6">Estado del Sprint Actual</h3>
          <div class="space-y-4">
            @for (stat of statusDistribution(); track stat.label) {
              <div>
                <div class="flex justify-between text-sm mb-1">
                  <span class="text-gray-300">{{ stat.label }}</span>
                  <span class="text-gray-400">{{ stat.count }} ({{stat.percent}}%)</span>
                </div>
                <div class="w-full bg-[#121212] rounded-full h-2.5">
                  <div class="bg-accent h-2.5 rounded-full transition-all duration-500" [style.width.%]="stat.percent"></div>
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Project Status Grid -->
        <div class="bg-[#252525] p-6 rounded-lg border border-[#333]">
           <h3 class="text-xl font-bold text-white mb-6">Estado por Producto</h3>
           <div class="overflow-x-auto">
             <table class="w-full text-left">
               <thead>
                 <tr class="text-gray-400 text-sm border-b border-[#333]">
                   <th class="pb-3 font-medium">Producto</th>
                   <th class="pb-3 font-medium">Tickets Activos</th>
                   <th class="pb-3 font-medium">Salud</th>
                 </tr>
               </thead>
               <tbody class="divide-y divide-[#333]">
                 @for (prod of productHealth(); track prod.name) {
                   <tr>
                     <td class="py-4 font-medium text-white">{{ prod.name }}</td>
                     <td class="py-4 text-gray-300">{{ prod.activeTickets }}</td>
                     <td class="py-4">
                        <span class="px-2 py-1 rounded text-xs font-bold" 
                          [class.bg-green-500]="prod.health === 'Good'" [class.text-black]="prod.health === 'Good'"
                          [class.bg-yellow-500]="prod.health === 'Warning'" [class.text-black]="prod.health === 'Warning'"
                          [class.bg-red-500]="prod.health === 'Critical'" [class.text-white]="prod.health === 'Critical'">
                          {{ prod.health }}
                        </span>
                     </td>
                   </tr>
                 }
               </tbody>
             </table>
           </div>
        </div>

      </div>
    </div>
  `
})
export class DashboardComponent {
  store = inject(StoreService);

  statusDistribution = computed(() => {
    const tickets = this.store.tickets();
    const total = tickets.length || 1;
    const counts: Record<string, number> = {};
    
    tickets.forEach(t => {
      counts[t.status] = (counts[t.status] || 0) + 1;
    });

    const labels = ['Backlog', 'Sprint', 'Analysis', 'Review', 'Done', 'Closed'];
    return labels.map(label => ({
      label,
      count: counts[label as any] || 0,
      percent: Math.round(((counts[label as any] || 0) / total) * 100)
    }));
  });

  productHealth = computed(() => {
    const products = this.store.products();
    const tickets = this.store.tickets();

    return products.map(p => {
      const prodTickets = tickets.filter(t => t.productId === p.id);
      const criticals = prodTickets.filter(t => t.severity === 'Critical' && t.status !== 'Closed' && t.status !== 'Done').length;
      const active = prodTickets.filter(t => t.status !== 'Closed' && t.status !== 'Done').length;
      
      let health = 'Good';
      if (criticals > 0) health = 'Critical';
      else if (active > 5) health = 'Warning';

      return {
        name: p.name,
        activeTickets: active,
        health
      };
    });
  });
}
