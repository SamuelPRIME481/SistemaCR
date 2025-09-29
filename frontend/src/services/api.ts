import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  LoginRequest,
  LoginResponse,
  User,
  Ticket,
  TicketHistory,
  Notification,
  DashboardStats,
  CreateTicketRequest,
  CreateTicketHistoryRequest,
  ApiResponse,
  PaginatedResponse,
  AssignmentSummary,
  CategoryAssignment,
  Attachment
} from '../types';
import { logger } from '../utils/logger';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    // Detectar automaticamente a URL base baseada no hostname atual
    const hostname = window.location.hostname;
    
    let baseURL: string;
    
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      // Para localhost, usar URL relativa
      baseURL = '/api';
    } else {
      // Para IPs da rede, usar IP completo com porta 3000
      baseURL = `${window.location.protocol}//${hostname}:3000/api`;
    }
    
    console.log('API Base URL configurada:', baseURL);
    
    this.api = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para adicionar token de autenticação
    this.api.interceptors.request.use(
      (config) => {
        const startTime = Date.now();
        (config as any).startTime = startTime;
        
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          logger.debug('Token adicionado ao request', { 
            url: config.url, 
            method: config.method 
          }, 'API');
        }
        
        logger.apiRequest(
          config.method?.toUpperCase() || 'UNKNOWN',
          config.url || 'UNKNOWN',
          config.data
        );
        
        return config;
      },
      (error) => {
        logger.error('Erro no interceptor de request', { error }, 'API');
        return Promise.reject(error);
      }
    );

    // Interceptor para tratar respostas e erros
    this.api.interceptors.response.use(
      (response: AxiosResponse) => {
        const startTime = (response.config as any).startTime;
        const responseTime = startTime ? Date.now() - startTime : 0;
        
        logger.apiResponse(
          response.config.method?.toUpperCase() || 'UNKNOWN',
          response.config.url || 'UNKNOWN',
          response.status,
          responseTime,
          response.data
        );
        
        return response;
      },
      (error) => {
        const startTime = (error.config as any)?.startTime;
        const responseTime = startTime ? Date.now() - startTime : 0;
        
        logger.apiResponse(
          error.config?.method?.toUpperCase() || 'UNKNOWN',
          error.config?.url || 'UNKNOWN',
          error.response?.status || 0,
          responseTime,
          error.response?.data
        );
        
        if (error.response?.status === 401) {
          logger.warn('Token expirado ou inválido, redirecionando para login', { 
            url: error.config?.url 
          }, 'AUTH');
          
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
        }
        
        return Promise.reject(error);
      }
    );
  }

  // Autenticação
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    logger.info('Iniciando processo de login', { email: credentials.email }, 'AUTH');
    
    try {
      const response = await this.api.post<ApiResponse<LoginResponse>>('/auth/login', credentials);
      
      logger.success('Login realizado com sucesso', { 
        userId: response.data.data.user.id,
        email: response.data.data.user.email,
        role: response.data.data.user.role
      }, 'AUTH');
      
      return response.data.data;
    } catch (error) {
      logger.error('Falha no login', { 
        email: credentials.email,
        error: error instanceof Error ? error.message : 'Unknown error'
      }, 'AUTH');
      throw error;
    }
  }

  async logout(): Promise<void> {
    logger.info('Iniciando processo de logout', {}, 'AUTH');
    
    try {
      // Fazer logout no servidor ANTES de limpar o localStorage
      await this.api.post('/auth/logout');
      logger.success('Logout realizado com sucesso no servidor', {}, 'AUTH');
    } catch (error) {
      // Falha silenciosa - mesmo se der erro, continuar
      logger.warn('Erro ao fazer logout no servidor, continuando com limpeza local', { 
        error: error instanceof Error ? error.message : 'Unknown error' 
      }, 'AUTH');
    }
    // Limpar localStorage APÓS tentar fazer logout no servidor
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    logger.info('Dados locais limpos', {}, 'AUTH');
  }

  async getProfile(): Promise<User> {
    const response = await this.api.get<ApiResponse<User>>('/auth/profile');
    return response.data.data;
  }

  // Usuários
  async getUsers(page = 1, limit = 10): Promise<PaginatedResponse<User>> {
    const response = await this.api.get<ApiResponse<PaginatedResponse<User>>>(`/users?page=${page}&limit=${limit}`);
    return response.data.data;
  }

  async getUser(id: number): Promise<User> {
    const response = await this.api.get<ApiResponse<User>>(`/users/${id}`);
    return response.data.data;
  }

  async createUser(userData: Partial<User>): Promise<User> {
    const response = await this.api.post<ApiResponse<User>>('/users', userData);
    return response.data.data;
  }

  async updateUser(id: number, userData: Partial<User>): Promise<User> {
    const response = await this.api.put<ApiResponse<User>>(`/users/${id}`, userData);
    return response.data.data;
  }

  async deleteUser(id: number): Promise<void> {
    await this.api.delete(`/users/${id}`);
  }

  // System Configuration
  async getSystemConfig(): Promise<any> {
    const response = await this.api.get<ApiResponse<any>>('/system/config');
    return response.data.data;
  }

  async updateSystemConfig(config: any): Promise<any> {
    const response = await this.api.put<ApiResponse<any>>('/system/config', config);
    return response.data.data;
  }

  async getSystemStats(): Promise<any> {
    const response = await this.api.get<ApiResponse<any>>('/system/stats');
    return response.data.data;
  }

  // Generic methods for API calls
  async get(url: string): Promise<any> {
    const response = await this.api.get(url);
    return response.data;
  }

  async post(url: string, data: any): Promise<any> {
    const response = await this.api.post(url, data);
    return response.data;
  }

  async put(url: string, data: any): Promise<any> {
    const response = await this.api.put(url, data);
    return response.data;
  }

  async delete(url: string): Promise<any> {
    const response = await this.api.delete(url);
    return response.data;
  }

  // Chamados
  async getTickets(page = 1, limit = 10, filters?: any): Promise<PaginatedResponse<Ticket>> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    
    // Adicionar apenas filtros válidos (não undefined, null ou string vazia)
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
    }
    
    const response = await this.api.get<ApiResponse<PaginatedResponse<Ticket>>>(`/tickets?${params}`);
    return response.data.data;
  }

  async getTicket(id: number): Promise<Ticket> {
    const response = await this.api.get<ApiResponse<{ticket: Ticket}>>(`/tickets/${id}`);
    return response.data.data.ticket;
  }

  async createTicket(ticketData: CreateTicketRequest): Promise<Ticket> {
    console.log('🔍 API DEBUG - Enviando dados:', ticketData);
    const response = await this.api.post<ApiResponse<Ticket>>('/tickets', ticketData);
    console.log('🔍 API DEBUG - Resposta completa:', response);
    console.log('🔍 API DEBUG - response.data:', response.data);
    console.log('🔍 API DEBUG - response.data.data:', response.data.data);
    
    // Verificar diferentes estruturas possíveis da resposta
    if (response.data && response.data.data) {
      console.log('🔍 API DEBUG - Estrutura: response.data.data');
      return response.data.data;
    } else if (response.data) {
      console.log('🔍 API DEBUG - Estrutura: response.data.data');
      return response.data.data;
    } else {
      console.error('❌ API DEBUG - Estrutura inesperada:', response.data);
      throw new Error('Estrutura de resposta inesperada do servidor');
    }
  }


  async deleteTicket(id: number): Promise<void> {
    await this.api.delete(`/tickets/${id}`);
  }

  // Histórico de chamados
  async getTicketHistory(ticketId: number): Promise<TicketHistory[]> {
    const response = await this.api.get<ApiResponse<{history: TicketHistory[]}>>(`/tickets/${ticketId}/history`);
    return response.data.data.history;
  }

  async addTicketHistory(ticketId: number, historyData: CreateTicketHistoryRequest): Promise<TicketHistory> {
    const response = await this.api.post<ApiResponse<TicketHistory>>(
      `/tickets/${ticketId}/messages`,
      {
        message: historyData.message,
        attachment: historyData.attachment || undefined
      }
    );
    return response.data.data;
  }

  async updateTicket(ticketId: number, data: any): Promise<Ticket> {
    const response = await this.api.put<ApiResponse<Ticket>>(`/tickets/${ticketId}`, data);
    return response.data.data;
  }

  // Notificações
  async getNotifications(page = 1, limit = 10): Promise<PaginatedResponse<Notification>> {
    const response = await this.api.get<ApiResponse<PaginatedResponse<Notification>>>(`/notifications?page=${page}&limit=${limit}`);
    return response.data.data;
  }

  async markNotificationAsRead(id: number): Promise<void> {
    await this.api.put(`/notifications/${id}/read`);
  }

  async markAllNotificationsAsRead(): Promise<void> {
    await this.api.put('/notifications/mark-all-read');
  }

  async getUnreadNotificationCount(): Promise<number> {
    const response = await this.api.get<ApiResponse<{ count: number }>>('/notifications/unread-count');
    return response.data.data.count;
  }

  // Dashboard
  async getDashboardStats(): Promise<DashboardStats> {
    const response = await this.api.get<ApiResponse<DashboardStats>>('/dashboard/stats');
    return response.data.data;
  }

  async getRecentActivity(): Promise<Array<{
    id: number;
    type: 'ticket_created' | 'ticket_updated' | 'ticket_resolved' | 'ticket_reopened' | 'ticket_closed';
    title: string;
    description: string;
    timestamp: Date;
    user_name: string;
    ticket_id: number;
    ticket_subject: string;
  }>> {
    const response = await this.api.get<ApiResponse<{ activities: any[] }>>('/dashboard/recent-activity');
    return response.data.data.activities;
  }

  // Atribuições de categorias
  async getAssignmentSummary(): Promise<{
    categories: AssignmentSummary[];
    all_attendants: Array<{ id: number; name: string; email: string }>;
  }> {
    const response = await this.api.get<ApiResponse<{ categories: AssignmentSummary[]; all_attendants: any[] }>>('/category-assignments/summary');
    return response.data.data;
  }

  async createAssignment(categoryId: number, attendantId: number): Promise<CategoryAssignment> {
    const response = await this.api.post<ApiResponse<CategoryAssignment>>('/category-assignments', {
      category_id: categoryId,
      attendant_id: attendantId
    });
    return response.data.data;
  }

  async deleteAssignment(categoryId: number, attendantId: number): Promise<void> {
    await this.api.delete('/category-assignments', {
      data: {
        category_id: categoryId,
        attendant_id: attendantId
      }
    });
  }

  // Assumir ticket
  async claimTicket(ticketId: number): Promise<Ticket> {
    const response = await this.api.post<ApiResponse<Ticket>>(`/tickets/${ticketId}/claim`);
    return response.data.data;
  }

  // Upload de arquivos
  async uploadFile(file: File): Promise<{ url: string; filename: string }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await this.api.post<ApiResponse<{ url: string; filename: string }>>(
      '/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data.data;
  }

  // Attachment methods
  async uploadAttachments(ticketId: number, files: File[], messageId?: number): Promise<{ attachments: Attachment[] }> {
    const formData = new FormData();
    formData.append('ticketId', ticketId.toString());
    if (messageId) {
      formData.append('messageId', messageId.toString());
    }
    
    files.forEach(file => {
      formData.append('attachments', file);
    });

    const response = await this.api.post<ApiResponse<{ attachments: Attachment[] }>>('/attachments/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data.data;
  }

  async getTicketAttachments(ticketId: number): Promise<{ attachments: Attachment[] }> {
    const response = await this.api.get<ApiResponse<{ attachments: Attachment[] }>>(`/attachments/ticket/${ticketId}`);
    return response.data.data;
  }

  async getMessageAttachments(messageId: number): Promise<{ attachments: Attachment[] }> {
    const response = await this.api.get<ApiResponse<{ attachments: Attachment[] }>>(`/attachments/message/${messageId}`);
    return response.data.data;
  }

  async downloadAttachment(attachmentId: number): Promise<Blob> {
    const response = await this.api.get(`/attachments/${attachmentId}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }

  async deleteAttachment(attachmentId: number): Promise<void> {
    await this.api.delete(`/attachments/${attachmentId}`);
  }

  async getAttachmentStats(ticketId: number): Promise<{ count: number; total_size: number; total_size_mb: number }> {
    const response = await this.api.get<ApiResponse<{ count: number; total_size: number; total_size_mb: number }>>(`/attachments/ticket/${ticketId}/stats`);
    return response.data.data;
  }

  // Activity tracking methods
  async trackActivity(userId: number, activity: string): Promise<void> {
    await this.api.post('/admin-metrics/track-activity', {
      userId,
      activity
    });
  }

  // Reports methods
  async getReports(): Promise<any> {
    const response = await this.api.get('/reports');
    logger.debug('Resposta da API getReports:', { 
      success: response.data.success, 
      hasData: !!response.data.data,
      dataType: typeof response.data.data,
      isArray: Array.isArray(response.data.data),
      dataKeys: response.data.data ? Object.keys(response.data.data) : 'N/A'
    }, 'API');
    
    // Se a resposta tem data.data (estrutura paginada), retornar data.data
    // Se a resposta tem data direto (array), retornar data
    return response.data.data?.data || response.data.data || [];
  }

  async createReport(reportData: any): Promise<any> {
    const response = await this.api.post('/reports', reportData);
    return response.data.data;
  }

  async deleteReport(id: number): Promise<void> {
    await this.api.delete(`/reports/${id}`);
  }

  async executeReport(id: number, parameters: any): Promise<any> {
    const response = await this.api.post(`/reports/${id}/execute`, parameters);
    return response.data.data;
  }

  async getReportExecutions(id: number): Promise<any> {
    const response = await this.api.get(`/reports/${id}/executions`);
    return response.data.data;
  }

  async getReportSchedules(id: number): Promise<any> {
    const response = await this.api.get(`/reports/${id}/schedules`);
    return response.data.data;
  }

  async exportReportExecution(executionId: number, format: string): Promise<Blob> {
    logger.info('Iniciando exportação via API', { executionId, format }, 'API');
    
    const token = localStorage.getItem('token');
    logger.debug('Token disponível para exportação', { 
      hasToken: !!token, 
      tokenPrefix: token ? token.substring(0, 20) + '...' : 'N/A' 
    }, 'API');
    
    const response = await this.api.get(`/reports/executions/${executionId}/export?format=${format}`, {
      responseType: 'blob'
    });
    
    logger.success('Exportação via API concluída', { 
      executionId, 
      format, 
      blobSize: response.data.size 
    }, 'API');
    
    return response.data;
  }

  async getReportExecution(executionId: number): Promise<any> {
    const response = await this.api.get(`/reports/executions/${executionId}`);
    return response.data.data;
  }

  async updateReport(id: number, reportData: any): Promise<any> {
    const response = await this.api.put(`/reports/${id}`, reportData);
    return response.data.data;
  }

  async getCustomFields(): Promise<any> {
    const response = await this.api.get('/reports/custom/fields');
    return response.data.data;
  }

  async createCustomReport(reportData: any): Promise<any> {
    const response = await this.api.post('/reports/custom', reportData);
    return response.data.data;
  }

  async getSchedules(): Promise<any> {
    const response = await this.api.get('/reports/schedules');
    return response.data.data;
  }

  async deleteReportExecution(executionId: number): Promise<void> {
    await this.api.delete(`/reports/executions/${executionId}`);
  }

  async createSchedule(scheduleData: any): Promise<any> {
    const response = await this.api.post('/reports/schedules', scheduleData);
    return response.data.data;
  }

  async exportReport(executionId: number, format: string): Promise<Blob> {
    const response = await this.api.get(`/reports/executions/${executionId}/export?format=${format}`, {
      responseType: 'blob'
    });
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
