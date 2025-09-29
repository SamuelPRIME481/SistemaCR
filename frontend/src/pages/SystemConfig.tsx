import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { apiService } from '../services/api';
import { Category } from '../types';
import ThemeDemo from '../components/ThemeDemo';

interface SystemSettings {
  sla_first_response_hours: number;
  sla_resolution_hours: number;
  system_name: string;
  system_version: string;
  email_notifications: boolean;
  max_file_size: number;
  allowed_file_types: string;
}

interface TicketStatus {
  id: string;
  name: string;
  description: string;
  color: string;
  is_active: boolean;
}

const SystemConfig: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'categories' | 'status' | 'sla'>('general');
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [systemSettings, setSystemSettings] = useState<SystemSettings | null>(null);

  const [ticketStatuses] = useState<TicketStatus[]>([
    { id: 'open', name: 'Aberto', description: 'Chamado recém-criado', color: '#ef4444', is_active: true },
    { id: 'in_progress', name: 'Em Andamento', description: 'Chamado sendo atendido', color: '#f59e0b', is_active: true },
    { id: 'pending_user', name: 'Aguardando Usuário', description: 'Aguardando resposta do usuário', color: '#3b82f6', is_active: true },
    { id: 'pending_third_party', name: 'Aguardando Terceiros', description: 'Aguardando resposta de terceiros', color: '#8b5cf6', is_active: true },
    { id: 'resolved', name: 'Resolvido', description: 'Chamado resolvido', color: '#10b981', is_active: true },
    { id: 'closed', name: 'Fechado', description: 'Chamado fechado', color: '#6b7280', is_active: true }
  ]);


  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  useEffect(() => {
    fetchCategories();
    fetchSystemSettings();
  }, []);

  const fetchCategories = async () => {
    try {
      console.log('🔍 Buscando categorias...');
      const response = await apiService.get('/categories');
      console.log('✅ Categorias recebidas:', response);
      setCategories(response.data.data);
    } catch (error) {
      console.log('❌ Erro ao buscar categorias:', error);
      toast.error('Erro ao carregar categorias');
    }
  };

  const fetchSystemSettings = async () => {
    try {
      console.log('🔍 Buscando configurações do sistema...');
      const response = await apiService.get('/system/config');
      console.log('✅ Configurações recebidas:', response);
      setSystemSettings(response.data);
    } catch (error) {
      console.log('❌ Erro ao buscar configurações:', error);
      console.log('Configurações não encontradas, usando padrões');
      setSystemSettings({
        sla_first_response_hours: 4,
        sla_resolution_hours: 24,
        system_name: 'Sistema de Chamados Financeiro',
        system_version: '1.0.0',
        email_notifications: true,
        max_file_size: 10485760,
        allowed_file_types: 'pdf,doc,docx,xls,xlsx,jpg,jpeg,png'
      });
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingCategory) return;
    
    // Validação no frontend
    if (!editingCategory.name.trim()) {
      toast.error('Nome da categoria é obrigatório');
      return;
    }
    
    setLoading(true);
    try {
      console.log('🔍 DEBUG FRONTEND - Dados da categoria:', editingCategory);
      console.log('🔍 DEBUG FRONTEND - Tipo dos dados:', typeof editingCategory);
      console.log('🔍 DEBUG FRONTEND - JSON stringify:', JSON.stringify(editingCategory));
      
      // Enviar apenas os campos necessários para criação
      const categoryData = {
        name: editingCategory.name,
        description: editingCategory.description,
        sla_first_response_hours: editingCategory.sla_first_response_hours,
        sla_resolution_hours: editingCategory.sla_resolution_hours,
        is_active: editingCategory.is_active
      };
      
      await apiService.post('/categories', categoryData);
      toast.success('Categoria criada com sucesso!');
      setEditingCategory(null);
      fetchCategories();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao criar categoria');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    
    setLoading(true);
    try {
      await apiService.put(`/categories/${editingCategory.id}`, {
        name: editingCategory.name,
        description: editingCategory.description,
        sla_first_response_hours: editingCategory.sla_first_response_hours,
        sla_resolution_hours: editingCategory.sla_resolution_hours,
        is_active: editingCategory.is_active
      });
      toast.success('Categoria atualizada com sucesso!');
      setEditingCategory(null);
      fetchCategories();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao atualizar categoria');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta categoria?')) return;
    
    setLoading(true);
    try {
      await apiService.delete(`/categories/${id}`);
      toast.success('Categoria excluída com sucesso!');
      fetchCategories();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao excluir categoria');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSystemSettings = async () => {
    setLoading(true);
    try {
      await apiService.put('/system/config', systemSettings);
      toast.success('Configurações salvas com sucesso!');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Erro ao salvar configurações');
    } finally {
      setLoading(false);
    }
  };

  if (!systemSettings) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Carregando configurações...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Configurações do Sistema</h1>
        <p className="text-gray-600 dark:text-gray-400">Gerencie as configurações gerais, categorias e SLAs do sistema</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'general', name: 'Geral', icon: '⚙️' },
            { id: 'categories', name: 'Categorias', icon: '📁' },
            { id: 'status', name: 'Status', icon: '📊' },
            { id: 'sla', name: 'SLA', icon: '⏰' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        {activeTab === 'general' && (
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white dark:text-white">Configurações Gerais</h2>
            
            {/* Theme Settings */}
            <div className="mb-8">
              <ThemeDemo />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 dark:text-gray-300 mb-2">
                  Nome do Sistema
                </label>
                <input
                  type="text"
                  value={systemSettings.system_name}
                  onChange={(e) => setSystemSettings({...systemSettings, system_name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Versão
                </label>
                <input
                  type="text"
                  value={systemSettings.system_version}
                  onChange={(e) => setSystemSettings({...systemSettings, system_version: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tamanho Máximo de Arquivo (bytes)
                </label>
                <input
                  type="number"
                  value={systemSettings.max_file_size}
                  onChange={(e) => setSystemSettings({...systemSettings, max_file_size: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tipos de Arquivo Permitidos
                </label>
                <input
                  type="text"
                  value={systemSettings.allowed_file_types}
                  onChange={(e) => setSystemSettings({...systemSettings, allowed_file_types: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={systemSettings.email_notifications}
                    onChange={(e) => setSystemSettings({...systemSettings, email_notifications: e.target.checked})}
                    className="mr-2"
                  />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Habilitar notificações por email</span>
                </label>
              </div>
            </div>
            <div className="mt-6">
              <button
                onClick={handleSaveSystemSettings}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Salvando...' : 'Salvar Configurações'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold">Gerenciar Categorias</h2>
              <button
                onClick={() => setEditingCategory({
                  id: 0,
                  name: '',
                  description: '',
                  sla_first_response_hours: 4,
                  sla_resolution_hours: 24,
                  is_active: true,
                  created_at: new Date(),
                  updated_at: new Date()
                })}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Nova Categoria
              </button>
            </div>

            {/* Lista de Categorias */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {categories.map((category) => (
                <div key={category.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900 dark:text-white">{category.name}</h3>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setEditingCategory(category)}
                        className="text-blue-600 hover:text-blue-800 text-sm"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category.id)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{category.description}</p>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    <div>SLA Primeira Resposta: {category.sla_first_response_hours}h</div>
                    <div>SLA Resolução: {category.sla_resolution_hours}h</div>
                    <div className={`mt-1 ${category.is_active ? 'text-green-600' : 'text-red-600'}`}>
                      {category.is_active ? 'Ativa' : 'Inativa'}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Modal de Edição/Criação */}
            {editingCategory && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md">
                  <h3 className="text-lg font-semibold mb-4">
                    {editingCategory.id === 0 ? 'Nova Categoria' : 'Editar Categoria'}
                  </h3>
                  <form onSubmit={editingCategory.id === 0 ? handleCreateCategory : handleUpdateCategory}>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Nome
                        </label>
                        <input
                          type="text"
                          value={editingCategory.name}
                          onChange={(e) => setEditingCategory({...editingCategory, name: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Descrição
                        </label>
                        <textarea
                          value={editingCategory.description}
                          onChange={(e) => setEditingCategory({...editingCategory, description: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                          rows={3}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            SLA Primeira Resposta (h)
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="168"
                            value={editingCategory.sla_first_response_hours}
                            onChange={(e) => setEditingCategory({...editingCategory, sla_first_response_hours: parseInt(e.target.value)})}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            SLA Resolução (h)
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="720"
                            value={editingCategory.sla_resolution_hours}
                            onChange={(e) => setEditingCategory({...editingCategory, sla_resolution_hours: parseInt(e.target.value)})}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            required
                          />
                        </div>
                      </div>
                      <div>
                        <label className="flex items-center">
                          <input
                            type="checkbox"
                            checked={editingCategory.is_active}
                            onChange={(e) => setEditingCategory({...editingCategory, is_active: e.target.checked})}
                            className="mr-2"
                          />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Categoria ativa</span>
                        </label>
                      </div>
                    </div>
                    <div className="flex justify-end space-x-3 mt-6">
                      <button
                        type="button"
                        onClick={() => setEditingCategory(null)}
                        className="px-4 py-2 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 bg-white dark:bg-gray-800"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                      >
                        {loading ? 'Salvando...' : 'Salvar'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'status' && (
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Status de Chamados</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ticketStatuses.map((status) => (
                <div key={status.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <div 
                      className="w-4 h-4 rounded-full mr-3"
                      style={{ backgroundColor: status.color }}
                    ></div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{status.name}</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{status.description}</p>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    ID: {status.id}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'sla' && (
          <div className="p-6">
            <h2 className="text-lg font-semibold mb-4">Configurações de SLA</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  SLA Padrão - Primeira Resposta (horas)
                </label>
                <input
                  type="number"
                  min="1"
                  max="168"
                  value={systemSettings.sla_first_response_hours}
                  onChange={(e) => setSystemSettings({...systemSettings, sla_first_response_hours: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Tempo máximo para primeira resposta (1-168 horas)
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  SLA Padrão - Resolução (horas)
                </label>
                <input
                  type="number"
                  min="1"
                  max="720"
                  value={systemSettings.sla_resolution_hours}
                  onChange={(e) => setSystemSettings({...systemSettings, sla_resolution_hours: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Tempo máximo para resolução (1-720 horas)
                </p>
              </div>
            </div>
            <div className="mt-6">
              <button
                onClick={handleSaveSystemSettings}
                disabled={loading}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Salvando...' : 'Salvar Configurações de SLA'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SystemConfig;
