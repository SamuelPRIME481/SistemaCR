/**
 * Utilitários para formatação de datas
 */

/**
 * Formata uma data para exibição em português brasileiro
 * @param dateString - String da data ou objeto Date
 * @param includeTime - Se deve incluir horário (padrão: true)
 * @returns String formatada da data
 */
export const formatDate = (dateString: string | Date | null | undefined, includeTime: boolean = true): string => {
  if (!dateString) {
    return 'N/A';
  }

  try {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    
    // Verificar se a data é válida
    if (isNaN(date.getTime())) {
      console.warn('Data inválida recebida:', dateString);
      return 'Data inválida';
    }

    const options: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    };

    if (includeTime) {
      options.hour = '2-digit';
      options.minute = '2-digit';
    }

    return date.toLocaleDateString('pt-BR', options);
  } catch (error) {
    console.error('Erro ao formatar data:', error, 'Data original:', dateString);
    return 'Data inválida';
  }
};

/**
 * Formata uma data para exibição apenas da data (sem horário)
 * @param dateString - String da data ou objeto Date
 * @returns String formatada da data
 */
export const formatDateOnly = (dateString: string | Date | null | undefined): string => {
  return formatDate(dateString, false);
};

/**
 * Formata uma data para exibição completa (com horário)
 * @param dateString - String da data ou objeto Date
 * @returns String formatada da data
 */
export const formatDateTime = (dateString: string | Date | null | undefined): string => {
  return formatDate(dateString, true);
};

/**
 * Verifica se uma data é válida
 * @param dateString - String da data ou objeto Date
 * @returns true se a data é válida
 */
export const isValidDate = (dateString: string | Date | null | undefined): boolean => {
  if (!dateString) return false;
  
  try {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return !isNaN(date.getTime());
  } catch {
    return false;
  }
};
