import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit, 
  MessageSquare, 
  User
} from 'lucide-react';
import { Ticket, TicketHistory, Attachment } from '../types';
import { apiService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import StatusManager from '../components/StatusManager';
import FileUpload from '../components/FileUpload';
import { toast } from 'react-hot-toast';
import { formatDateTime } from '../utils/dateUtils';

const TicketDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [history, setHistory] = useState<TicketHistory[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchTicket();
      fetchHistory();
      fetchAttachments();
    }
  }, [id]);

  const fetchTicket = async () => {
    try {
      const ticketId = parseInt(id!);
      if (isNaN(ticketId)) {
        toast.error('ID do chamado inválido');
        return;
      }
      const data = await apiService.getTicket(ticketId);
      setTicket(data);
    } catch (error) {
      toast.error('Erro ao carregar chamado');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const ticketId = parseInt(id!);
      if (isNaN(ticketId)) {
        toast.error('ID do chamado inválido');
        return;
      }
      const data = await apiService.getTicketHistory(ticketId);
      setHistory(data);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
      toast.error('Erro ao carregar histórico');
    }
  };

  const fetchAttachments = async () => {
    try {
      const ticketId = parseInt(id!);
      if (isNaN(ticketId)) {
        return;
      }
      const data = await apiService.getTicketAttachments(ticketId);
      setAttachments(data.attachments);
    } catch (error) {
      console.error('Erro ao carregar anexos:', error);
    }
  };

  const handleFilesSelect = (files: File[]) => {
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const handleFileRemove = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleAttachmentRemove = async (attachmentId: number) => {
    try {
      await apiService.deleteAttachment(attachmentId);
      setAttachments(prev => prev.filter(att => att.id !== attachmentId));
      toast.success('Anexo removido com sucesso');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao remover anexo');
    }
  };

  const handleAddMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() && selectedFiles.length === 0) return;

    setUploading(true);
    try {
      const ticketId = parseInt(id!);
      
      // Adicionar mensagem se houver texto
      if (newMessage.trim()) {
        await apiService.addTicketHistory(ticketId, { message: newMessage });
      }
      
      // Fazer upload de arquivos se houver
      if (selectedFiles.length > 0) {
        await apiService.uploadAttachments(ticketId, selectedFiles);
        setSelectedFiles([]);
      }
      
      setNewMessage('');
      fetchHistory();
      fetchAttachments();
      toast.success('Mensagem e anexos adicionados com sucesso');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao adicionar mensagem');
    } finally {
      setUploading(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!id) return;

    try {
      await apiService.updateTicket(parseInt(id), { status: newStatus as any });
      setTicket(prev => prev ? { ...prev, status: newStatus as any } : null);
      fetchHistory();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao atualizar status');
    }
  };


  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-red-100 text-red-800';
      case 'high':
        return 'bg-orange-100 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityText = (priority: string) => {
    const priorityMap = {
      urgent: 'Urgente',
      high: 'Alta',
      medium: 'Média',
      low: 'Baixa'
    };
    return priorityMap[priority as keyof typeof priorityMap] || priority;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Chamado não encontrado</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">O chamado solicitado não existe ou foi removido.</p>
        <Link to="/tickets" className="btn btn-primary mt-4">
          Voltar para Chamados
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/tickets"
            className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Chamado #{ticket.id}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">{ticket.subject}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button className="btn btn-outline">
            <Edit className="w-4 h-4 mr-2" />
            Editar
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ticket Details */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Detalhes do Chamado</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Descrição</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white whitespace-pre-wrap">
                  {ticket.description}
                </p>
              </div>
            </div>
          </div>

          {/* Chat Interface */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white dark:text-white mb-4">Chat do Chamado</h3>
            
            {/* Messages Container */}
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mb-4 h-96 overflow-y-auto">
              {history && history.length > 0 ? history.map((item) => (
                <div key={item.id} className={`flex mb-4 ${item.author?.id === ticket?.user_id ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    item.author?.id === ticket?.user_id 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600'
                  }`}>
                    <div className="flex items-center space-x-2 mb-1">
                      <User className="w-4 h-4" />
                      <span className="text-xs font-medium">
                        {item.author?.name || 'Usuário'}
                      </span>
                      <span className="text-xs opacity-75">
                        {formatDateTime(item.created_at)}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">
                      {item.message}
                    </p>
                  </div>
                </div>
              )) : (
                <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                  <MessageSquare className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Nenhuma mensagem ainda</p>
                  <p className="text-sm">Seja o primeiro a enviar uma mensagem!</p>
                </div>
              )}
            </div>

            {/* Attachments Section */}
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Anexos</h4>
              <FileUpload
                onFilesSelect={handleFilesSelect}
                onFileRemove={handleFileRemove}
                selectedFiles={selectedFiles}
                attachments={attachments}
                onAttachmentRemove={handleAttachmentRemove}
                maxFiles={5}
                maxSize={10}
                disabled={uploading}
              />
            </div>

            {/* Add Message Form */}
            <form onSubmit={handleAddMessage} className="flex space-x-2">
              <div className="flex-1">
                <textarea
                  id="message"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  rows={2}
                  className="w-full input resize-none"
                  placeholder="Digite sua mensagem..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddMessage(e);
                    }
                  }}
                />
              </div>
              <button
                type="submit"
                className="btn btn-primary px-4 py-2 h-auto"
                disabled={(!newMessage.trim() && selectedFiles.length === 0) || uploading}
              >
                {uploading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <MessageSquare className="w-4 h-4" />
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status and Priority */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Status</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Status Atual</label>
                <div className="mt-1">
                  <StatusManager
                    currentStatus={ticket.status}
                    onStatusChange={handleStatusChange}
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Prioridade</label>
                <div className="mt-1">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(ticket.priority)}`}>
                    {getPriorityText(ticket.priority)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Ticket Info */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Informações</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-500">Criado por</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">{ticket.user?.name || 'N/A'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Atendente</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">{ticket.attendant?.name || 'Não atribuído'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Criado em</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">{formatDateTime(ticket.created_at)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Atualizado em</label>
                <p className="mt-1 text-sm text-gray-900 dark:text-white">{formatDateTime(ticket.updated_at)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetail;
