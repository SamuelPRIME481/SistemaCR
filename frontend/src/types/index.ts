export interface Category {
  id: number;
  name: string;
  description: string;
  sla_first_response_hours: number;
  sla_resolution_hours: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: 'user' | 'attendant' | 'admin';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Ticket {
  id: number;
  user_id: number;
  attendant_id?: number;
  category: 'payment_doubt' | 'reimbursement' | 'invoice' | 'advance' | 'other';
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'pending_user' | 'pending_third_party' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  sla_first_response: string;
  sla_resolution: string;
  created_at: string;
  updated_at: string;
  closed_at?: string;
  reopened_at?: string;
  user?: User;
  attendant?: User;
}

export interface TicketHistory {
  id: number;
  ticket_id: number;
  author_id: number;
  message: string;
  attachment?: string;
  created_at: string;
  author?: User;
}

export interface Notification {
  id: number;
  user_id: number;
  ticket_id: number;
  type: 'status_change' | 'new_message' | 'sla_alert' | 'ticket_reopened';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  ticket?: Ticket;
}

export interface DashboardStats {
  // Estatísticas básicas
  total_tickets: number;
  open_tickets: number;
  in_progress_tickets: number;
  resolved_tickets: number;
  closed_tickets: number;
  pending_user_tickets: number;
  pending_third_party_tickets: number;
  overdue_first_response_tickets: number;
  overdue_resolution_tickets: number;
  
  // Tempo e SLA
  avg_resolution_time: number;
  sla_violations: number;
  sla_first_response_rate: number;
  sla_resolution_rate: number;
  
  // Usuários e notificações
  total_users: number;
  active_users: number;
  unread_notifications: number;
  
  // Distribuição por categoria e prioridade
  tickets_by_category: Array<{ category_id: number; category_name: string; count: number }>;
  tickets_by_priority: Record<string, number>;
}

export interface CategoryAssignment {
  id: number;
  category_id: number;
  attendant_id: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
  category_name?: string;
  attendant_name?: string;
}

export interface AssignmentSummary {
  category: {
    id: number;
    name: string;
    description: string;
  };
  assigned_attendants: Array<{
    id: number;
    name: string;
  }>;
  available_attendants: Array<{
    id: number;
    name: string;
  }>;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface CreateTicketRequest {
  category: string;
  subject: string;
  description: string;
  priority: string;
}


export interface CreateTicketHistoryRequest {
  message: string;
  attachment?: File;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface Attachment {
  id: number;
  ticket_id: number;
  message_id?: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
  original_name: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  created_at: string;
}
