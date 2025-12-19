
import { Component, input, output, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { StoreService, Ticket } from '../services/store.service';
import { AiService } from '../services/ai.service';

@Component({
  selector: 'app-ticket-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div class="bg-[#1f1f1f] border border-[#333] rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col shadow-2xl">
        
        <!-- Header -->
        <div class="flex justify-between items-center p-6 border-b border-[#333] bg-[#252525]">
          <div>
            <span class="text-accent text-sm font-bold uppercase tracking-wider">{{ ticketForm.value.id || 'New Request' }}</span>
            <h2 class="text-2xl font-bold text-white mt-1">{{ isNew() ? 'Crear Nuevo Requerimiento' : 'Editar Ticket' }}</h2>
          </div>
          <button (click)="close.emit()" class="text-gray-400 hover:text-white transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Body -->
        <div class="p-6 grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 overflow-y-auto">
          
          <!-- Main Form -->
          <div class="lg:col-span-2 space-y-6" [formGroup]="ticketForm">
            
            <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">Título</label>
              <input formControlName="title" type="text" class="w-full bg-[#121212] border border-[#333] rounded p-3 text-white focus:border-accent focus:outline-none transition-colors">
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">Descripción</label>
              <textarea formControlName="description" rows="4" class="w-full bg-[#121212] border border-[#333] rounded p-3 text-white focus:border-accent focus:outline-none transition-colors"></textarea>
            </div>

            <div>
              <div class="flex justify-between items-center mb-2">
                <label class="block text-sm font-medium text-gray-400">Criterios de Aceptación (Gherkin)</label>
                <button 
                  type="button" 
                  (click)="generateAiGherkin()"
                  [disabled]="isGenerating()"
                  class="text-xs bg-accent/10 text-accent px-2 py-1 rounded hover:bg-accent hover:text-white transition-colors flex items-center gap-1 disabled:opacity-50">
                  @if (isGenerating()) {
                     <span>Generando...</span>
                  } @else {
                     <span>✨ Generar con IA</span>
                  }
                </button>
              </div>
              <textarea formControlName="gherkin" rows="6" class="w-full bg-[#121212] border border-[#333] rounded p-3 text-sm font-mono text-green-400 focus:border-accent focus:outline-none transition-colors" placeholder="Feature: ..."></textarea>
            </div>

             <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">Mockup URL (Figma)</label>
              <input formControlName="figmaUrl" type="text" class="w-full bg-[#121212] border border-[#333] rounded p-3 text-white focus:border-accent focus:outline-none transition-colors">
            </div>

          </div>

          <!-- Sidebar Meta -->
          <div class="space-y-6" [formGroup]="ticketForm">
             <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">Estado</label>
              <select formControlName="status" class="w-full bg-[#121212] border border-[#333] rounded p-3 text-white focus:border-accent focus:outline-none">
                <option value="Backlog">Backlog</option>
                <option value="Sprint">Sprint Backlog</option>
                <option value="Analysis">En Análisis</option>
                <option value="Review">En Revisión</option>
                <option value="Done">Terminado</option>
                <option value="Closed">Cerrado</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">Severidad</label>
              <select formControlName="severity" class="w-full bg-[#121212] border border-[#333] rounded p-3 text-white focus:border-accent focus:outline-none">
                <option value="Low">Baja</option>
                <option value="Medium">Media</option>
                <option value="High">Alta</option>
                <option value="Critical">Crítica</option>
              </select>
            </div>

             <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">Tipo</label>
              <select formControlName="type" class="w-full bg-[#121212] border border-[#333] rounded p-3 text-white focus:border-accent focus:outline-none">
                <option value="Request">Requerimiento (PR)</option>
                <option value="Bug">Bug</option>
                <option value="Feature">Feature</option>
                <option value="Support">Soporte</option>
              </select>
            </div>

             <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">Producto</label>
              <select formControlName="productId" class="w-full bg-[#121212] border border-[#333] rounded p-3 text-white focus:border-accent focus:outline-none">
                @for (prod of products(); track prod.id) {
                  <option [value]="prod.id">{{ prod.name }}</option>
                }
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-400 mb-2">Asignado a</label>
              <select formControlName="assignedTo" class="w-full bg-[#121212] border border-[#333] rounded p-3 text-white focus:border-accent focus:outline-none">
                <option [ngValue]="null">Sin asignar</option>
                @for (user of users(); track user.id) {
                  <option [value]="user.id">{{ user.name }} ({{user.role}})</option>
                }
              </select>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="p-6 border-t border-[#333] bg-[#252525] flex justify-end gap-3">
          <button (click)="close.emit()" class="px-6 py-2 rounded text-white hover:bg-[#333] transition-colors">Cancelar</button>
          <button (click)="save()" class="px-6 py-2 rounded bg-accent text-white hover:bg-orange-600 transition-colors font-medium">
            {{ isNew() ? 'Crear Requerimiento' : 'Guardar Cambios' }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class TicketModalComponent {
  ticket = input<Ticket | null>(null);
  close = output<void>();
  
  store = inject(StoreService);
  aiService = inject(AiService);
  fb: FormBuilder = inject(FormBuilder);
  
  products = this.store.products;
  users = this.store.users;
  isGenerating = signal(false);

  ticketForm: FormGroup;
  isNew = computed(() => !this.ticket());

  constructor() {
    this.ticketForm = this.fb.group({
      id: [''],
      title: ['', Validators.required],
      description: ['', Validators.required],
      status: ['Backlog', Validators.required],
      severity: ['Medium', Validators.required],
      type: ['Request', Validators.required],
      productId: ['', Validators.required],
      assignedTo: [null],
      figmaUrl: [''],
      gherkin: ['']
    });

    effect(() => {
      const t = this.ticket();
      if (t) {
        this.ticketForm.patchValue(t);
      } else {
        this.ticketForm.reset({
          status: 'Backlog',
          severity: 'Medium',
          type: 'Request',
          productId: this.products()[0]?.id
        });
      }
    });
  }

  async generateAiGherkin() {
    const title = this.ticketForm.get('title')?.value;
    const desc = this.ticketForm.get('description')?.value;

    if (!title || !desc) return;

    this.isGenerating.set(true);
    const gherkin = await this.aiService.generateGherkin(title, desc);
    this.ticketForm.patchValue({ gherkin });
    this.isGenerating.set(false);
  }

  save() {
    if (this.ticketForm.invalid) return;
    
    const formValue = this.ticketForm.value;
    
    if (this.isNew()) {
      this.store.addTicket(formValue);
    } else {
      this.store.updateTicket({
        ...this.ticket()!,
        ...formValue,
      });
    }
    this.close.emit();
  }
}