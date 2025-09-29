import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Ticket, 
  Users, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp,
  Calendar,
  Activity,
  Settings
} from 'lucide-react';
import { DashboardStats } from '../types';
import { apiService } from '../services/api';
import { useActivityTracking } from '../hooks/useActivityTracking';
import LoadingSpinner from '../components/LoadingSpinner';

interface RecentActivity {
  id: number;
  type: 'ticket_created' | 'ticket_updated' | 'ticket_resolved' | 'ticket_reopened' | 'ticket_closed';
  title: string;
  description: string;
  timestamp: Date;
  user_name: string;
  ticket_id: number;
  ticket_subject: string;
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Rastrear atividade do usuário
  useActivityTracking();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsData, activityData] = await Promise.all([
        apiService.getDashboardStats(),
        apiService.getRecentActivity()
      ]);
      setStats(statsData);
      
      // Converter timestamps de string para Date
      const activitiesWithDates = activityData.map(activity => ({
        ...activity,
        timestamp: new Date(activity.timestamp)
      }));
      
      setRecentActivity(activitiesWithDates);
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
      // Não mostrar toast de erro durante inicialização
      // toast.error('Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total de Chamados',
      value: stats?.total_tickets || 0,
      icon: Ticket,
      color: 'bg-blue-500',
      change: `${stats?.sla_first_response_rate || 0}%`,
      changeType: 'info',
      subtitle: 'Taxa SLA 1ª Resposta'
    },
    {
      title: 'Chamados Abertos',
      value: stats?.open_tickets || 0,
      icon: AlertCircle,
      color: 'bg-yellow-500',
      change: `${stats?.pending_user_tickets || 0}`,
      changeType: 'info',
      subtitle: 'Pendentes Usuário'
    },
    {
      title: 'Em Atendimento',
      value: stats?.in_progress_tickets || 0,
      icon: Clock,
      color: 'bg-orange-500',
      change: `${stats?.pending_third_party_tickets || 0}`,
      changeType: 'info',
      subtitle: 'Pendentes Terceiro'
    },
    {
      title: 'Resolvidos',
      value: stats?.resolved_tickets || 0,
      icon: CheckCircle,
      color: 'bg-green-500',
      change: `${stats?.sla_resolution_rate || 0}%`,
      changeType: 'info',
      subtitle: 'Taxa SLA Resolução'
    },
    {
      title: 'Fechados',
      value: stats?.closed_tickets || 0,
      icon: CheckCircle,
      color: 'bg-gray-500',
      change: `${stats?.sla_violations || 0}`,
      changeType: (stats?.sla_violations || 0) > 0 ? 'negative' : 'positive',
      subtitle: 'Violações SLA'
    },
    {
      title: 'Tempo Médio (h)',
      value: Math.round(stats?.avg_resolution_time || 0),
      icon: TrendingUp,
      color: 'bg-purple-500',
      change: `${stats?.total_users || 0}`,
      changeType: 'info',
      subtitle: 'Total Usuários'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">Visão geral do sistema de chamados</p>
        </div>
        <Link
          to="/system-config"
          className="btn btn-outline flex items-center space-x-2"
        >
          <Settings className="w-4 h-4" />
          <span>Configurações</span>
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="card p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{card.title}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
                  <div className="flex items-center mt-2">
                    <span className={`text-xs font-medium ${
                      card.changeType === 'positive' ? 'text-green-600' : 
                      card.changeType === 'negative' ? 'text-red-600' : 'text-blue-600'
                    }`}>
                      {card.change}
                    </span>
                    <span className="text-xs text-gray-500 ml-1">{card.subtitle}</span>
                  </div>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts and Additional Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Atividade Recente</h3>
            <Activity className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-3">
            {recentActivity.length > 0 ? (
              recentActivity.map((activity) => {
                const getActivityColor = (type: string) => {
                  switch (type) {
                    case 'ticket_created': return 'bg-green-500';
                    case 'ticket_resolved': return 'bg-blue-500';
                    case 'ticket_closed': return 'bg-gray-500';
                    case 'ticket_reopened': return 'bg-yellow-500';
                    case 'ticket_updated': return 'bg-purple-500';
                    default: return 'bg-gray-400';
                  }
                };

                const getTimeAgo = (timestamp: Date) => {
                  // Verificar se timestamp é válido
                  if (!timestamp || !(timestamp instanceof Date) || isNaN(timestamp.getTime())) {
                    return 'Data inválida';
                  }
                  
                  const now = new Date();
                  const diffInMinutes = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60));
                  
                  if (diffInMinutes < 1) return 'Agora mesmo';
                  if (diffInMinutes < 60) return `Há ${diffInMinutes} min`;
                  
                  const diffInHours = Math.floor(diffInMinutes / 60);
                  if (diffInHours < 24) return `Há ${diffInHours}h`;
                  
                  const diffInDays = Math.floor(diffInHours / 24);
                  return `Há ${diffInDays} dias`;
                };

                return (
                  <div key={activity.id} className="flex items-center space-x-3">
                    <div className={`w-2 h-2 rounded-full ${getActivityColor(activity.type)}`}></div>
                    <div className="flex-1">
                      <p className="text-sm text-gray-900 dark:text-white">{activity.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{activity.description}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{getTimeAgo(activity.timestamp)} • {activity.user_name}</p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-gray-500">Nenhuma atividade recente</p>
              </div>
            )}
          </div>
        </div>

        {/* SLA Status */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Status do SLA</h3>
            <Calendar className="w-5 h-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Primeira Resposta</span>
                <span>{stats?.sla_first_response_rate || 0}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${
                    (stats?.sla_first_response_rate || 0) >= 90 ? 'bg-green-500' : 
                    (stats?.sla_first_response_rate || 0) >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${stats?.sla_first_response_rate || 0}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Resolução</span>
                <span>{stats?.sla_resolution_rate || 0}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${
                    (stats?.sla_resolution_rate || 0) >= 90 ? 'bg-green-500' : 
                    (stats?.sla_resolution_rate || 0) >= 70 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${stats?.sla_resolution_rate || 0}%` }}
                ></div>
              </div>
            </div>
            <div className="pt-2">
              <p className={`text-sm font-medium ${
                (stats?.sla_violations || 0) > 0 ? 'text-red-600' : 'text-green-600'
              }`}>
                {stats?.sla_violations || 0} violações de SLA
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Distribution by Category */}
      {stats?.tickets_by_category && stats.tickets_by_category.length > 0 && (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Chamados por Categoria</h3>
          <div className="space-y-3">
            {stats.tickets_by_category.map((category, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">{category.category_name}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ 
                        width: `${(category.count / stats.total_tickets) * 100}%` 
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">{category.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Ações Rápidas</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/tickets/new" className="btn btn-primary flex items-center justify-center space-x-2">
            <Ticket className="w-4 h-4" />
            <span>Novo Chamado</span>
          </Link>
          <Link to="/users" className="btn btn-secondary flex items-center justify-center space-x-2">
            <Users className="w-4 h-4" />
            <span>Ver Usuários</span>
          </Link>
          <Link to="/tickets" className="btn btn-secondary flex items-center justify-center space-x-2">
            <Activity className="w-4 h-4" />
            <span>Ver Chamados</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
