
import { Injectable, signal, computed } from '@angular/core';

export type Status = 'Backlog' | 'Sprint' | 'Analysis' | 'Review' | 'Done' | 'Closed';
export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';
export type TicketType = 'Bug' | 'Feature' | 'Support' | 'Request';

export interface User {
  id: string;
  name: string;
  role: 'Admin' | 'PO' | 'Dev' | 'Stakeholder';
  avatar: string;
}

export interface Product {
  id: string;
  name: string;
  code: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: Status;
  severity: Severity;
  type: TicketType;
  assignedTo?: string;
  productId: string;
  figmaUrl?: string;
  gherkin?: string;
  sprintId?: string;
  createdAt: string; // ISO date string
  updatedAt: string; // ISO date string
}

@Injectable({
  providedIn: 'root'
})
export class StoreService {
  // Mock Data
  private initialProducts: Product[] = [
    { id: 'p1', name: 'E-Commerce Platform', code: 'ECP' },
    { id: 'p2', name: 'Mobile Wallet App', code: 'MWA' },
    { id: 'p3', name: 'Admin Dashboard', code: 'ADB' }
  ];

  private initialUsers: User[] = [
    { id: 'u1', name: 'Ana PO', role: 'PO', avatar: 'https://picsum.photos/30/30?random=1' },
    { id: 'u2', name: 'Carlos Dev', role: 'Dev', avatar: 'https://picsum.photos/30/30?random=2' },
    { id: 'u3', name: 'Sofia Stakeholder', role: 'Stakeholder', avatar: 'https://picsum.photos/30/30?random=3' },
    { id: 'u4', name: 'Miguel Lead', role: 'Admin', avatar: 'https://picsum.photos/30/30?random=4' }
  ];

  private initialTickets: Ticket[] = [
    {
      id: 'T-101',
      title: 'Login failure on iOS 15',
      description: 'Users report crashing when logging in via FaceID.',
      status: 'Analysis',
      severity: 'Critical',
      type: 'Bug',
      productId: 'p2',
      assignedTo: 'u2',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'T-102',
      title: 'Add dark mode to dashboard',
      description: 'Stakeholders requested dark mode support.',
      status: 'Backlog',
      severity: 'Medium',
      type: 'Feature',
      productId: 'p3',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'T-103',
      title: 'Payment gateway timeout',
      description: 'Intermittent 504 errors on checkout.',
      status: 'Sprint',
      severity: 'High',
      type: 'Support',
      productId: 'p1',
      assignedTo: 'u2',
      gherkin: 'Feature: Checkout\n  Scenario: Successful payment\n    Given I have items in cart\n    When I pay\n    Then I should receive confirmation',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
     {
      id: 'T-104',
      title: 'Update Privacy Policy Link',
      description: 'Footer link is broken.',
      status: 'Done',
      severity: 'Low',
      type: 'Bug',
      productId: 'p1',
      assignedTo: 'u4',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  // Signals
  readonly tickets = signal<Ticket[]>(this.initialTickets);
  readonly users = signal<User[]>(this.initialUsers);
  readonly products = signal<Product[]>(this.initialProducts);
  readonly selectedTicketId = signal<string | null>(null);

  // Computed
  readonly backlogTickets = computed(() => this.tickets().filter(t => t.status === 'Backlog'));
  readonly sprintTickets = computed(() => this.tickets().filter(t => t.status === 'Sprint'));
  readonly inProgressTickets = computed(() => this.tickets().filter(t => ['Analysis', 'Review'].includes(t.status)));
  readonly doneTickets = computed(() => this.tickets().filter(t => ['Done', 'Closed'].includes(t.status)));
  
  readonly stats = computed(() => {
    const all = this.tickets();
    return {
      total: all.length,
      critical: all.filter(t => t.severity === 'Critical').length,
      bugs: all.filter(t => t.type === 'Bug').length,
      done: all.filter(t => t.status === 'Done' || t.status === 'Closed').length
    };
  });

  // Actions
  addTicket(ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>) {
    const newTicket: Ticket = {
      ...ticket,
      id: `T-${Math.floor(Math.random() * 10000)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    this.tickets.update(current => [newTicket, ...current]);
  }

  updateTicketStatus(id: string, status: Status) {
    this.tickets.update(current => 
      current.map(t => t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t)
    );
  }

  updateTicket(updatedTicket: Ticket) {
    this.tickets.update(current => 
      current.map(t => t.id === updatedTicket.id ? updatedTicket : t)
    );
  }

  selectTicket(id: string | null) {
    this.selectedTicketId.set(id);
  }
}
