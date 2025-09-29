"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportController = void 0;
const Report_1 = require("../models/Report");
const User_1 = require("../models/User");
const ReportService_1 = require("../services/ReportService");
const ExcelReportService_1 = require("../services/ExcelReportService");
const CustomReportService_1 = require("../services/CustomReportService");
const types_1 = require("../types");
const logger_1 = require("../utils/logger");
class ReportController {
    static async createReport(req, res) {
        try {
            logger_1.logger.info('=== INÍCIO CREATE REPORT ===');
            logger_1.logger.info('Request body:', JSON.stringify(req.body, null, 2));
            const userId = req.user?.id;
            logger_1.logger.info('User ID:', userId);
            if (!userId) {
                logger_1.logger.error('User ID não encontrado na requisição');
                res.status(401).json({
                    success: false,
                    message: 'Usuário não autenticado'
                });
                return;
            }
            const reportData = req.body;
            logger_1.logger.info('Report data:', JSON.stringify(reportData, null, 2));
            logger_1.logger.info('Chamando ReportModel.create...');
            const report = await Report_1.ReportModel.create(userId, reportData);
            logger_1.logger.info('Relatório criado com sucesso:', JSON.stringify(report, null, 2));
            logger_1.logger.info(`Relatório criado: ${report.name} (ID: ${report.id})`);
            res.status(201).json({
                success: true,
                message: 'Relatório criado com sucesso',
                data: report
            });
        }
        catch (error) {
            logger_1.logger.error('=== ERRO NO CREATE REPORT ===');
            logger_1.logger.error('Erro detalhado:', error);
            logger_1.logger.error('Stack trace:', error instanceof Error ? error.stack : 'N/A');
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async getReports(req, res) {
        try {
            const { page = 1, limit = 10, search } = req.query;
            logger_1.logger.info('Buscando relatórios', { page, limit, search }, 'REPORTS');
            const reports = await Report_1.ReportModel.findAll({
                page: parseInt(page),
                limit: parseInt(limit),
                search: search
            });
            logger_1.logger.info('Relatórios encontrados', {
                count: reports.data.length,
                total: reports.total,
                reports: reports.data.map(r => ({ id: r.id, name: r.name, type: r.type }))
            }, 'REPORTS');
            res.json({
                success: true,
                data: reports
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao buscar relatórios:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async getReportById(req, res) {
        try {
            const { id } = req.params;
            const report = await Report_1.ReportModel.findById(parseInt(id));
            if (!report) {
                res.status(404).json({
                    success: false,
                    message: 'Relatório não encontrado'
                });
            }
            res.json({
                success: true,
                data: report
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao buscar relatório:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async updateReport(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            const report = await Report_1.ReportModel.update(parseInt(id), updateData);
            if (!report) {
                res.status(404).json({
                    success: false,
                    message: 'Relatório não encontrado'
                });
            }
            logger_1.logger.info(`Relatório atualizado: ${report?.name} (ID: ${report?.id})`);
            res.json({
                success: true,
                message: 'Relatório atualizado com sucesso',
                data: report
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao atualizar relatório:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async deleteReport(req, res) {
        try {
            const { id } = req.params;
            await Report_1.ReportModel.delete(parseInt(id));
            logger_1.logger.info(`Relatório excluído: ID ${id}`);
            res.json({
                success: true,
                message: 'Relatório excluído com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao excluir relatório:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async executeReport(req, res) {
        try {
            const { id } = req.params;
            const userId = req.user.id;
            const parameters = req.body;
            const report = await Report_1.ReportModel.findById(parseInt(id));
            if (!report) {
                res.status(404).json({
                    success: false,
                    message: 'Relatório não encontrado'
                });
            }
            const execution = await Report_1.ReportModel.createExecution({
                report_id: parseInt(id),
                executed_by: userId,
                parameters
            });
            setImmediate(async () => {
                try {
                    let reportData;
                    if (report.type === 'custom') {
                        logger_1.logger.info('=== DEBUG RELATÓRIO PERSONALIZADO ===');
                        logger_1.logger.info('Report ID:', report.id);
                        logger_1.logger.info('Report Name:', report.name);
                        logger_1.logger.info('Report Type:', report.type);
                        logger_1.logger.info('Custom Fields (raw):', report.custom_fields);
                        logger_1.logger.info('Custom Fields type:', typeof report.custom_fields);
                        logger_1.logger.info('Custom Fields is null?', report.custom_fields === null);
                        logger_1.logger.info('Custom Fields is undefined?', report.custom_fields === undefined);
                        if (!report.custom_fields) {
                            throw new Error('Relatório personalizado não possui configuração de campos (custom_fields é null/undefined)');
                        }
                        let customFields;
                        try {
                            customFields = JSON.parse(report.custom_fields);
                            logger_1.logger.info('Custom Fields parsed successfully:', customFields);
                            logger_1.logger.info('Custom Fields type after parse:', typeof customFields);
                            logger_1.logger.info('Custom Fields keys:', Object.keys(customFields));
                            logger_1.logger.info('Has fields property?', 'fields' in customFields);
                            logger_1.logger.info('Fields value:', customFields.fields);
                            logger_1.logger.info('Fields is array?', Array.isArray(customFields.fields));
                            logger_1.logger.info('Fields length:', customFields.fields ? customFields.fields.length : 'undefined');
                        }
                        catch (parseError) {
                            logger_1.logger.error('Erro ao fazer parse do custom_fields:', parseError);
                            throw new Error('Erro ao processar configuração do relatório personalizado: ' + (parseError instanceof Error ? parseError.message : 'Erro desconhecido'));
                        }
                        reportData = await CustomReportService_1.CustomReportService.executeCustomReport(customFields);
                    }
                    else {
                        reportData = await ReportService_1.ReportService.generateReport(report.type, parameters);
                    }
                    await Report_1.ReportModel.updateExecution(execution.id, {
                        status: types_1.ReportStatus.COMPLETED,
                        result_data: JSON.stringify(reportData)
                    });
                    logger_1.logger.info(`Relatório executado com sucesso: ${report.name} (Execução ID: ${execution.id})`);
                }
                catch (error) {
                    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
                    logger_1.logger.error(`Erro na execução do relatório ${report.name}:`, error);
                    logger_1.logger.error('Detalhes do erro:', {
                        message: errorMessage,
                        stack: error instanceof Error ? error.stack : undefined,
                        reportType: report.type,
                        parameters: parameters
                    });
                    await Report_1.ReportModel.updateExecution(execution.id, {
                        status: types_1.ReportStatus.FAILED,
                        error_message: errorMessage
                    });
                }
            });
            res.json({
                success: true,
                message: 'Relatório em execução',
                data: {
                    execution_id: execution.id,
                    status: 'running'
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao executar relatório:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async getExecutionStatus(req, res) {
        try {
            const { id } = req.params;
            const executions = await Report_1.ReportModel.findExecutionsByReport(parseInt(id));
            res.json({
                success: true,
                data: executions
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao buscar status de execução:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async getExecutionResult(req, res) {
        try {
            const { executionId } = req.params;
            const executions = await Report_1.ReportModel.findExecutionsByReport(0, 1000);
            const execution = executions.find(e => e.id === parseInt(executionId));
            if (!execution) {
                res.status(404).json({
                    success: false,
                    message: 'Execução não encontrada'
                });
            }
            if (execution && execution.status !== 'completed') {
                res.status(400).json({
                    success: false,
                    message: 'Execução ainda não foi concluída',
                    status: execution.status
                });
                return;
            }
            const resultData = execution?.result_data ? JSON.parse(execution.result_data) : null;
            res.json({
                success: true,
                data: {
                    execution: {
                        id: execution?.id,
                        status: execution?.status,
                        started_at: execution?.started_at,
                        completed_at: execution?.completed_at
                    },
                    result: resultData
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao buscar resultado da execução:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async createSchedule(req, res) {
        try {
            const scheduleData = req.body;
            const schedule = await Report_1.ReportModel.createSchedule(scheduleData);
            logger_1.logger.info(`Agendamento criado: ${schedule.name} (ID: ${schedule.id})`);
            res.status(201).json({
                success: true,
                message: 'Agendamento criado com sucesso',
                data: schedule
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao criar agendamento:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async getSchedules(req, res) {
        try {
            const { reportId } = req.params;
            const schedules = await Report_1.ReportModel.findSchedulesByReport(parseInt(reportId));
            res.json({
                success: true,
                data: schedules
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao buscar agendamentos:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async deleteSchedule(req, res) {
        try {
            const { scheduleId } = req.params;
            await Report_1.ReportModel.deleteSchedule(parseInt(scheduleId));
            logger_1.logger.info(`Agendamento excluído: ID ${scheduleId}`);
            res.json({
                success: true,
                message: 'Agendamento excluído com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao excluir agendamento:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async processScheduledReports() {
        try {
            const dueSchedules = await Report_1.ReportModel.findDueSchedules();
            for (const schedule of dueSchedules) {
                try {
                    if (!schedule.report)
                        continue;
                    const parameters = JSON.parse(schedule.report.parameters);
                    const reportData = await ReportService_1.ReportService.generateReport(schedule.report.type, parameters);
                    await Report_1.ReportModel.updateScheduleNextExecution(schedule.id);
                    logger_1.logger.info(`Relatório agendado executado: ${schedule.name} (ID: ${schedule.id})`);
                }
                catch (error) {
                    logger_1.logger.error(`Erro ao executar relatório agendado ${schedule.name}:`, error);
                }
            }
        }
        catch (error) {
            logger_1.logger.error('Erro ao processar relatórios agendados:', error);
        }
    }
    static async getAvailableFields(req, res) {
        try {
            const fields = CustomReportService_1.CustomReportService.getAvailableFields();
            const tables = CustomReportService_1.CustomReportService.getAvailableTables();
            res.json({
                success: true,
                data: {
                    fields,
                    tables
                }
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao obter campos disponíveis:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async createCustomReport(req, res) {
        try {
            const userId = req.user?.id;
            const { name, description, customFields, customQuery } = req.body;
            if (!userId) {
                res.status(401).json({
                    success: false,
                    message: 'Usuário não autenticado'
                });
                return;
            }
            const user = await User_1.UserModel.findById(userId);
            if (!user || user.role !== 'admin') {
                res.status(403).json({
                    success: false,
                    message: 'Apenas administradores podem criar relatórios personalizados'
                });
                return;
            }
            const validation = CustomReportService_1.CustomReportService.validateConfig(customFields);
            if (!validation.valid) {
                res.status(400).json({
                    success: false,
                    message: 'Configuração inválida',
                    errors: validation.errors
                });
                return;
            }
            logger_1.logger.info('=== DEBUG CRIAÇÃO DE RELATÓRIO PERSONALIZADO ===');
            logger_1.logger.info('Name:', name);
            logger_1.logger.info('Description:', description);
            logger_1.logger.info('CustomFields received:', JSON.stringify(customFields, null, 2));
            logger_1.logger.info('CustomFields type:', typeof customFields);
            logger_1.logger.info('CustomFields keys:', Object.keys(customFields));
            logger_1.logger.info('Has fields?', 'fields' in customFields);
            logger_1.logger.info('Fields value:', customFields.fields);
            logger_1.logger.info('Fields is array?', Array.isArray(customFields.fields));
            logger_1.logger.info('Fields length:', customFields.fields ? customFields.fields.length : 'undefined');
            const customFieldsString = JSON.stringify(customFields);
            logger_1.logger.info('CustomFields stringified:', customFieldsString);
            const reportData = {
                name,
                description: description || null,
                type: 'custom',
                parameters: {},
                custom_fields: customFieldsString,
                custom_query: customQuery || null
            };
            logger_1.logger.info('ReportData to save:', JSON.stringify(reportData, null, 2));
            const report = await Report_1.ReportModel.create(userId, reportData);
            logger_1.logger.info(`Relatório personalizado criado: ${report.id} por usuário ${userId}`);
            res.status(201).json({
                success: true,
                message: 'Relatório personalizado criado com sucesso',
                data: report
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao criar relatório personalizado:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async executeCustomReport(req, res) {
        try {
            const { reportId } = req.params;
            const { parameters = {} } = req.body;
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({
                    success: false,
                    message: 'Usuário não autenticado'
                });
                return;
            }
            const report = await Report_1.ReportModel.findById(parseInt(reportId));
            if (!report) {
                res.status(404).json({
                    success: false,
                    message: 'Relatório não encontrado'
                });
                return;
            }
            if (report.type !== 'custom') {
                res.status(400).json({
                    success: false,
                    message: 'Este não é um relatório personalizado'
                });
                return;
            }
            const execution = await Report_1.ReportModel.createExecution({
                report_id: parseInt(reportId),
                executed_by: userId,
                parameters
            });
            try {
                const customFields = JSON.parse(report.custom_fields || '{}');
                const results = await CustomReportService_1.CustomReportService.executeCustomReport(customFields);
                await Report_1.ReportModel.updateExecution(execution.id, {
                    status: types_1.ReportStatus.COMPLETED,
                    result_data: JSON.stringify(results)
                });
                res.json({
                    success: true,
                    message: 'Relatório personalizado executado com sucesso',
                    data: {
                        execution_id: execution.id,
                        results
                    }
                });
            }
            catch (executionError) {
                await Report_1.ReportModel.updateExecution(execution.id, {
                    status: types_1.ReportStatus.FAILED,
                    error_message: executionError instanceof Error ? executionError.message : 'Erro desconhecido'
                });
                res.status(500).json({
                    success: false,
                    message: 'Erro ao executar relatório personalizado',
                    error: executionError instanceof Error ? executionError.message : 'Erro desconhecido'
                });
            }
        }
        catch (error) {
            logger_1.logger.error('Erro ao executar relatório personalizado:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async deleteExecution(req, res) {
        try {
            const { executionId } = req.params;
            const userId = req.user?.id;
            if (!userId) {
                res.status(401).json({
                    success: false,
                    message: 'Usuário não autenticado'
                });
                return;
            }
            const execution = await Report_1.ReportModel.findExecutionById(parseInt(executionId));
            if (!execution) {
                res.status(404).json({
                    success: false,
                    message: 'Execução não encontrada'
                });
                return;
            }
            const report = await Report_1.ReportModel.findById(execution.report_id);
            if (!report) {
                res.status(404).json({
                    success: false,
                    message: 'Relatório não encontrado'
                });
                return;
            }
            const user = await User_1.UserModel.findById(userId);
            if (!user || (user.role !== 'admin' && report.created_by !== userId)) {
                res.status(403).json({
                    success: false,
                    message: 'Sem permissão para excluir esta execução'
                });
                return;
            }
            await Report_1.ReportModel.deleteExecution(parseInt(executionId));
            logger_1.logger.info(`Execução ${executionId} excluída pelo usuário ${userId}`);
            res.json({
                success: true,
                message: 'Execução excluída com sucesso'
            });
        }
        catch (error) {
            logger_1.logger.error('Erro ao excluir execução:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static async exportReport(req, res) {
        try {
            const { executionId } = req.params;
            const { format = 'json' } = req.query;
            const execution = await Report_1.ReportModel.findExecutionById(parseInt(executionId));
            if (!execution) {
                res.status(404).json({
                    success: false,
                    message: `Execução com ID ${executionId} não encontrada`
                });
                return;
            }
            if (execution && execution.status !== 'completed') {
                res.status(400).json({
                    success: false,
                    message: 'Execução ainda não foi concluída'
                });
                return;
            }
            const resultData = execution?.result_data ? JSON.parse(execution.result_data) : null;
            if (!resultData) {
                res.status(400).json({
                    success: false,
                    message: 'Nenhum dado encontrado para exportar'
                });
                return;
            }
            if (format === 'json') {
                const formattedData = ReportController.formatReportForJSON(resultData, parseInt(executionId));
                res.setHeader('Content-Type', 'application/json; charset=utf-8');
                res.setHeader('Content-Disposition', `attachment; filename="relatorio_${executionId}.json"`);
                res.setHeader('X-Content-Type-Options', 'nosniff');
                res.setHeader('X-Frame-Options', 'DENY');
                res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
                res.json(formattedData);
            }
            else if (format === 'excel') {
                const excelService = new ExcelReportService_1.ExcelReportService();
                const report = await Report_1.ReportModel.findById(execution.report_id);
                if (!report) {
                    res.status(404).json({
                        success: false,
                        message: 'Relatório não encontrado'
                    });
                    return;
                }
                const excelBuffer = await excelService.generateReport(report.type, resultData, parseInt(executionId));
                res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
                res.setHeader('Content-Disposition', `attachment; filename="relatorio_${executionId}.xlsx"`);
                res.setHeader('Content-Length', excelBuffer.length.toString());
                res.setHeader('X-Content-Type-Options', 'nosniff');
                res.setHeader('X-Frame-Options', 'DENY');
                res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
                res.setHeader('Pragma', 'no-cache');
                res.setHeader('Expires', '0');
                res.send(excelBuffer);
            }
            else {
                res.status(400).json({
                    success: false,
                    message: 'Formato de exportação não suportado. Use: json ou excel'
                });
            }
        }
        catch (error) {
            logger_1.logger.error('Erro ao exportar relatório:', error);
            res.status(500).json({
                success: false,
                message: 'Erro interno do servidor',
                error: error instanceof Error ? error.message : 'Erro desconhecido'
            });
        }
    }
    static formatReportForCSV(data, executionId) {
        const lines = [];
        const now = new Date().toLocaleString('pt-BR');
        const reportType = this.detectReportType(data);
        lines.push('='.repeat(80));
        lines.push('SISTEMA DE CHAMADOS FINANCEIRO');
        lines.push('RELATÓRIO GERENCIAL');
        lines.push('='.repeat(80));
        lines.push('');
        lines.push('INFORMAÇÕES DO RELATÓRIO');
        lines.push('-'.repeat(40));
        lines.push(`Tipo de Relatório: ${reportType}`);
        lines.push(`Data de Geração: ${now}`);
        lines.push(`ID da Execução: ${executionId}`);
        lines.push(`Sistema: Sistema de Chamados Financeiro v1.0`);
        lines.push('');
        if (!data) {
            lines.push('AVISO: Nenhum dado disponível para exibição');
            return lines.join('\n');
        }
        if (data.total_tickets !== undefined && data.sla_first_response_rate !== undefined) {
            lines.push('RESUMO EXECUTIVO - DESEMPENHO DE SLA');
            lines.push('='.repeat(50));
            lines.push('');
            lines.push('MÉTRICAS PRINCIPAIS');
            lines.push('-'.repeat(30));
            lines.push(`Total de Chamados Analisados;${data.total_tickets}`);
            lines.push(`Violações de Primeira Resposta;${data.sla_first_response_violations}`);
            lines.push(`Violações de Resolução;${data.sla_resolution_violations}`);
            lines.push(`Taxa de SLA (Primeira Resposta);${data.sla_first_response_rate?.toFixed(2)}%`);
            lines.push(`Taxa de SLA (Resolução);${data.sla_resolution_rate?.toFixed(2)}%`);
            lines.push(`Tempo Médio de Primeira Resposta;${data.avg_first_response_time?.toFixed(2)} horas`);
            lines.push(`Tempo Médio de Resolução;${data.avg_resolution_time?.toFixed(2)} horas`);
            lines.push('');
            if (data.sla_by_category && data.sla_by_category.length > 0) {
                lines.push('ANÁLISE POR CATEGORIA');
                lines.push('='.repeat(30));
                lines.push('');
                lines.push('Categoria;Total Chamados;Violações SLA;Taxa SLA (%);Tempo Médio Resposta (h);Tempo Médio Resolução (h)');
                lines.push('-'.repeat(80));
                data.sla_by_category.forEach((item) => {
                    lines.push(`${item.category_name};${item.total_tickets};${item.sla_violations};${item.sla_rate?.toFixed(2)};${item.avg_response_time?.toFixed(2)};${item.avg_resolution_time?.toFixed(2)}`);
                });
                lines.push('');
            }
            if (data.sla_by_attendant && data.sla_by_attendant.length > 0) {
                lines.push('ANÁLISE POR ATENDENTE');
                lines.push('='.repeat(30));
                lines.push('');
                lines.push('Atendente;Total Chamados;Violações SLA;Taxa SLA (%);Tempo Médio Resposta (h);Tempo Médio Resolução (h)');
                lines.push('-'.repeat(80));
                data.sla_by_attendant.forEach((item) => {
                    lines.push(`${item.attendant_name};${item.total_tickets};${item.sla_violations};${item.sla_rate?.toFixed(2)};${item.avg_response_time?.toFixed(2)};${item.avg_resolution_time?.toFixed(2)}`);
                });
                lines.push('');
            }
            if (data.sla_trend && data.sla_trend.length > 0) {
                lines.push('TENDÊNCIA TEMPORAL DE SLA');
                lines.push('='.repeat(35));
                lines.push('');
                lines.push('Data;Taxa SLA (%);Total Chamados;Violações');
                lines.push('-'.repeat(50));
                data.sla_trend.forEach((item) => {
                    lines.push(`${item.date};${item.sla_rate?.toFixed(2)};${item.total_tickets};${item.violations}`);
                });
                lines.push('');
            }
        }
        else if (data.tickets_by_status !== undefined && data.period_summary === undefined) {
            lines.push('RESUMO EXECUTIVO - VOLUME DE CHAMADOS');
            lines.push('='.repeat(45));
            lines.push('');
            lines.push('MÉTRICAS PRINCIPAIS');
            lines.push('-'.repeat(25));
            lines.push(`Total de Chamados;${data.total_tickets}`);
            lines.push('');
            lines.push('DISTRIBUIÇÃO POR STATUS');
            lines.push('='.repeat(30));
            lines.push('');
            lines.push('Status;Quantidade;Percentual (%)');
            lines.push('-'.repeat(40));
            Object.entries(data.tickets_by_status).forEach(([status, count]) => {
                const percentage = data.total_tickets > 0 ? (count / data.total_tickets * 100).toFixed(2) : '0.00';
                lines.push(`${status};${count};${percentage}`);
            });
            lines.push('');
            lines.push('DISTRIBUIÇÃO POR PRIORIDADE');
            lines.push('='.repeat(35));
            lines.push('');
            lines.push('Prioridade;Quantidade;Percentual (%)');
            lines.push('-'.repeat(40));
            Object.entries(data.tickets_by_priority).forEach(([priority, count]) => {
                const percentage = data.total_tickets > 0 ? (count / data.total_tickets * 100).toFixed(2) : '0.00';
                lines.push(`${priority};${count};${percentage}`);
            });
            lines.push('');
            if (data.tickets_by_category && data.tickets_by_category.length > 0) {
                lines.push('ANÁLISE POR CATEGORIA');
                lines.push('='.repeat(25));
                lines.push('');
                lines.push('Categoria;Total;Percentual (%)');
                lines.push('-'.repeat(40));
                data.tickets_by_category.forEach((item) => {
                    lines.push(`${item.category_name};${item.total_tickets};${item.percentage?.toFixed(2)}`);
                });
                lines.push('');
            }
            if (data.tickets_by_attendant && data.tickets_by_attendant.length > 0) {
                lines.push('ANÁLISE POR ATENDENTE');
                lines.push('='.repeat(25));
                lines.push('');
                lines.push('Atendente;Total;Resolvidos;Pendentes;Taxa de Resolução (%)');
                lines.push('-'.repeat(60));
                data.tickets_by_attendant.forEach((item) => {
                    const resolutionRate = item.total_tickets > 0 ? ((item.resolved_tickets / item.total_tickets) * 100).toFixed(2) : '0.00';
                    lines.push(`${item.attendant_name};${item.total_tickets};${item.resolved_tickets};${item.pending_tickets};${resolutionRate}`);
                });
                lines.push('');
            }
            if (data.volume_trend && data.volume_trend.length > 0) {
                lines.push('TENDÊNCIA TEMPORAL DE VOLUME');
                lines.push('='.repeat(35));
                lines.push('');
                lines.push('Data;Total;Criados;Resolvidos;Fechados');
                lines.push('-'.repeat(50));
                data.volume_trend.forEach((item) => {
                    lines.push(`${item.date};${item.total_tickets};${item.created_tickets};${item.resolved_tickets};${item.closed_tickets}`);
                });
                lines.push('');
            }
            if (data.peak_hours && data.peak_hours.length > 0) {
                lines.push('ANÁLISE DE HORÁRIOS DE PICO');
                lines.push('='.repeat(35));
                lines.push('');
                lines.push('Horário;Quantidade de Chamados;Percentual (%)');
                lines.push('-'.repeat(50));
                data.peak_hours.forEach((item) => {
                    const percentage = data.total_tickets > 0 ? ((item.ticket_count / data.total_tickets) * 100).toFixed(2) : '0.00';
                    lines.push(`${item.hour}:00;${item.ticket_count};${percentage}`);
                });
                lines.push('');
            }
        }
        else if (data.total_attendants !== undefined && data.performance_summary !== undefined) {
            lines.push('RESUMO EXECUTIVO - PERFORMANCE DE ATENDENTES');
            lines.push('='.repeat(50));
            lines.push('');
            lines.push('MÉTRICAS GERAIS');
            lines.push('-'.repeat(20));
            lines.push(`Total de Atendentes;${data.total_attendants}`);
            lines.push(`Média de Chamados por Atendente;${data.performance_summary?.avg_tickets_per_attendant?.toFixed(2)}`);
            lines.push(`Tempo Médio de Resolução;${data.performance_summary?.avg_resolution_time?.toFixed(2)} horas`);
            lines.push(`Taxa Média de SLA;${data.performance_summary?.avg_sla_rate?.toFixed(2)}%`);
            lines.push('');
            if (data.attendant_details && data.attendant_details.length > 0) {
                lines.push('DETALHAMENTO POR ATENDENTE');
                lines.push('='.repeat(35));
                lines.push('');
                lines.push('Atendente;Total Chamados;Resolvidos;Pendentes;Tempo Médio Resolução (h);Violações SLA;Taxa SLA (%)');
                lines.push('-'.repeat(90));
                data.attendant_details.forEach((attendant) => {
                    lines.push(`${attendant.attendant_name};${attendant.total_tickets};${attendant.resolved_tickets};${attendant.pending_tickets};${attendant.avg_resolution_time?.toFixed(2)};${attendant.sla_violations};${attendant.sla_rate?.toFixed(2)}`);
                });
                lines.push('');
            }
        }
        else if (data.total_categories !== undefined) {
            lines.push('RESUMO EXECUTIVO - ANÁLISE POR CATEGORIA');
            lines.push('='.repeat(45));
            lines.push('');
            lines.push('MÉTRICAS GERAIS');
            lines.push('-'.repeat(20));
            lines.push(`Total de Categorias;${data.total_categories}`);
            lines.push('');
            if (data.category_summary && data.category_summary.length > 0) {
                lines.push('ANÁLISE DETALHADA POR CATEGORIA');
                lines.push('='.repeat(40));
                lines.push('');
                lines.push('Categoria;Total Chamados;Tempo Médio Resolução (h);Violações SLA;Taxa SLA (%)');
                lines.push('-'.repeat(80));
                data.category_summary.forEach((category) => {
                    lines.push(`${category.category_name};${category.total_tickets};${category.avg_resolution_time?.toFixed(2)};${category.sla_violations};${category.sla_rate?.toFixed(2)}`);
                });
                lines.push('');
            }
        }
        else if (data.total_attendants !== undefined && data.attendant_summary !== undefined) {
            lines.push('RESUMO EXECUTIVO - CHAMADOS POR ATENDENTE');
            lines.push('='.repeat(45));
            lines.push('');
            lines.push('MÉTRICAS GERAIS');
            lines.push('-'.repeat(20));
            lines.push(`Total de Atendentes;${data.total_attendants}`);
            lines.push(`Total de Chamados;${data.total_tickets}`);
            lines.push('');
            if (data.attendant_summary && data.attendant_summary.length > 0) {
                lines.push('DETALHAMENTO POR ATENDENTE');
                lines.push('='.repeat(35));
                lines.push('');
                lines.push('Atendente;Email;Total Chamados;Tempo Médio Resolução (h);Violações SLA;Taxa SLA (%);Primeiro Chamado;Último Chamado');
                lines.push('-'.repeat(120));
                data.attendant_summary.forEach((attendant) => {
                    lines.push(`${attendant.attendant_name};${attendant.attendant_email};${attendant.total_tickets};${attendant.avg_resolution_time?.toFixed(2)};${attendant.sla_violations};${attendant.sla_rate?.toFixed(2)};${attendant.first_ticket_date};${attendant.last_ticket_date}`);
                });
                lines.push('');
                if (data.performance_ranking && data.performance_ranking.length > 0) {
                    lines.push('RANKING DE PERFORMANCE');
                    lines.push('='.repeat(30));
                    lines.push('');
                    lines.push('Posição;Atendente;Pontuação');
                    lines.push('-'.repeat(40));
                    data.performance_ranking.forEach((ranking) => {
                        lines.push(`${ranking.position};${ranking.attendant_name};${ranking.score?.toFixed(2)}`);
                    });
                    lines.push('');
                }
            }
        }
        else if (data.period_summary !== undefined) {
            lines.push('RELATÓRIO GERAL DE CHAMADOS');
            lines.push('='.repeat(40));
            lines.push('');
            lines.push('INFORMAÇÕES DO PERÍODO');
            lines.push('-'.repeat(25));
            lines.push(`Período Analisado;${data.period_summary.start_date} a ${data.period_summary.end_date}`);
            lines.push(`Dias Analisados;${data.period_summary.days_analyzed}`);
            lines.push(`Total de Chamados;${data.total_tickets}`);
            lines.push('');
            if (data.time_analysis) {
                lines.push('ANÁLISE DE TEMPO E SLA');
                lines.push('='.repeat(30));
                lines.push('');
                lines.push('Métrica;Valor');
                lines.push('-'.repeat(30));
                lines.push(`Tempo Médio de Resolução;${data.time_analysis.avg_resolution_time?.toFixed(2)} horas`);
                lines.push(`Tempo Médio de Primeira Resposta;${data.time_analysis.avg_first_response_time?.toFixed(2)} horas`);
                lines.push(`Violações de SLA;${data.time_analysis.sla_violations}`);
                lines.push(`Taxa de SLA;${data.time_analysis.sla_rate?.toFixed(2)}%`);
                lines.push('');
            }
            lines.push('DISTRIBUIÇÃO POR STATUS');
            lines.push('='.repeat(30));
            lines.push('');
            lines.push('Status;Quantidade;Percentual (%)');
            lines.push('-'.repeat(40));
            Object.entries(data.tickets_by_status).forEach(([status, count]) => {
                const percentage = data.total_tickets > 0 ? (count / data.total_tickets * 100).toFixed(2) : '0.00';
                lines.push(`${status};${count};${percentage}`);
            });
            lines.push('');
            lines.push('DISTRIBUIÇÃO POR PRIORIDADE');
            lines.push('='.repeat(35));
            lines.push('');
            lines.push('Prioridade;Quantidade;Percentual (%)');
            lines.push('-'.repeat(40));
            Object.entries(data.tickets_by_priority).forEach(([priority, count]) => {
                const percentage = data.total_tickets > 0 ? (count / data.total_tickets * 100).toFixed(2) : '0.00';
                lines.push(`${priority};${count};${percentage}`);
            });
            lines.push('');
            if (data.tickets_by_category && data.tickets_by_category.length > 0) {
                lines.push('ANÁLISE POR CATEGORIA');
                lines.push('='.repeat(25));
                lines.push('');
                lines.push('Categoria;Total;Percentual (%);Tempo Médio Resolução (h)');
                lines.push('-'.repeat(60));
                data.tickets_by_category.forEach((category) => {
                    lines.push(`${category.category_name};${category.total_tickets};${category.percentage?.toFixed(2)};${category.avg_resolution_time?.toFixed(2)}`);
                });
                lines.push('');
            }
            if (data.tickets_by_attendant && data.tickets_by_attendant.length > 0) {
                lines.push('ANÁLISE POR ATENDENTE');
                lines.push('='.repeat(25));
                lines.push('');
                lines.push('Atendente;Total;Resolvidos;Pendentes;Tempo Médio Resolução (h)');
                lines.push('-'.repeat(70));
                data.tickets_by_attendant.forEach((attendant) => {
                    lines.push(`${attendant.attendant_name};${attendant.total_tickets};${attendant.resolved_tickets};${attendant.pending_tickets};${attendant.avg_resolution_time?.toFixed(2)}`);
                });
                lines.push('');
            }
            if (data.tickets_by_user && data.tickets_by_user.length > 0) {
                lines.push('ANÁLISE POR USUÁRIO');
                lines.push('='.repeat(25));
                lines.push('');
                lines.push('Usuário;Email;Total;Abertos;Resolvidos');
                lines.push('-'.repeat(60));
                data.tickets_by_user.forEach((user) => {
                    lines.push(`${user.user_name};${user.user_email};${user.total_tickets};${user.open_tickets};${user.resolved_tickets}`);
                });
                lines.push('');
            }
            if (data.daily_trend && data.daily_trend.length > 0) {
                lines.push('TENDÊNCIA DIÁRIA');
                lines.push('='.repeat(20));
                lines.push('');
                lines.push('Data;Criados;Resolvidos;Fechados;Abertos');
                lines.push('-'.repeat(50));
                data.daily_trend.forEach((trend) => {
                    lines.push(`${trend.date};${trend.tickets_created};${trend.tickets_resolved};${trend.tickets_closed};${trend.open_tickets}`);
                });
                lines.push('');
            }
            if (data.hourly_distribution && data.hourly_distribution.length > 0) {
                lines.push('DISTRIBUIÇÃO HORÁRIA');
                lines.push('='.repeat(25));
                lines.push('');
                lines.push('Horário;Quantidade de Chamados;Percentual (%)');
                lines.push('-'.repeat(50));
                data.hourly_distribution.forEach((hour) => {
                    const percentage = data.total_tickets > 0 ? ((hour.ticket_count / data.total_tickets) * 100).toFixed(2) : '0.00';
                    lines.push(`${hour.hour}:00;${hour.ticket_count};${percentage}`);
                });
                lines.push('');
            }
            if (data.monthly_summary && data.monthly_summary.length > 0) {
                lines.push('RESUMO MENSAL');
                lines.push('='.repeat(20));
                lines.push('');
                lines.push('Mês;Total Chamados;Resolvidos;Tempo Médio Resolução (h)');
                lines.push('-'.repeat(60));
                data.monthly_summary.forEach((month) => {
                    lines.push(`${month.month};${month.total_tickets};${month.resolved_tickets};${month.avg_resolution_time?.toFixed(2)}`);
                });
                lines.push('');
            }
        }
        else {
            lines.push('DADOS DO RELATÓRIO');
            lines.push('='.repeat(20));
            lines.push('');
            if (Array.isArray(data)) {
                if (data.length > 0) {
                    const headers = Object.keys(data[0]);
                    lines.push(headers.join(';'));
                    lines.push('-'.repeat(headers.join(';').length));
                    data.forEach((row) => {
                        const values = headers.map(header => {
                            const value = row[header];
                            return typeof value === 'string' && value.includes(';') ? `"${value}"` : value;
                        });
                        lines.push(values.join(';'));
                    });
                }
                else {
                    lines.push('Nenhum registro encontrado');
                }
            }
            else {
                lines.push('Dados não estruturados:');
                lines.push(JSON.stringify(data, null, 2));
            }
        }
        lines.push('');
        lines.push('='.repeat(80));
        lines.push('RELATÓRIO GERADO AUTOMATICAMENTE PELO SISTEMA DE CHAMADOS FINANCEIRO');
        lines.push(`Data/Hora de Geração: ${now}`);
        lines.push('='.repeat(80));
        return lines.join('\n');
    }
    static formatReportForJSON(data, executionId) {
        const now = new Date().toLocaleString('pt-BR');
        const formattedReport = {
            relatorio: {
                titulo: 'Relatório de Chamados - Sistema Financeiro',
                data_geracao: now,
                id_execucao: executionId,
                tipo: this.detectReportType(data),
                resumo: this.generateSummary(data),
                dados: data
            }
        };
        return formattedReport;
    }
    static detectReportType(data) {
        if (data.total_tickets !== undefined && data.sla_first_response_rate !== undefined) {
            return 'Desempenho de SLA';
        }
        else if (data.tickets_by_status !== undefined && data.period_summary === undefined) {
            return 'Volume de Chamados';
        }
        else if (data.total_attendants !== undefined && data.attendant_summary !== undefined) {
            return 'Chamados por Atendente';
        }
        else if (data.total_attendants !== undefined && data.performance_summary !== undefined) {
            return 'Performance de Atendentes';
        }
        else if (data.total_categories !== undefined) {
            return 'Análise por Categoria';
        }
        else if (data.period_summary !== undefined) {
            return 'Relatório Geral de Chamados';
        }
        return 'Relatório Personalizado';
    }
    static generateSummary(data) {
        if (data.total_tickets !== undefined && data.sla_first_response_rate !== undefined) {
            return {
                total_chamados: data.total_tickets,
                taxa_sla_primeira_resposta: `${data.sla_first_response_rate?.toFixed(2)}%`,
                taxa_sla_resolucao: `${data.sla_resolution_rate?.toFixed(2)}%`,
                violacoes_primeira_resposta: data.sla_first_response_violations,
                violacoes_resolucao: data.sla_resolution_violations,
                tempo_medio_primeira_resposta: `${data.avg_first_response_time?.toFixed(2)} horas`,
                tempo_medio_resolucao: `${data.avg_resolution_time?.toFixed(2)} horas`
            };
        }
        else if (data.tickets_by_status !== undefined) {
            const statusCounts = Object.values(data.tickets_by_status);
            const totalTickets = statusCounts.reduce((sum, count) => sum + count, 0);
            return {
                total_chamados: totalTickets,
                chamados_abertos: data.tickets_by_status?.open || 0,
                chamados_em_atendimento: data.tickets_by_status?.in_progress || 0,
                chamados_resolvidos: data.tickets_by_status?.resolved || 0,
                chamados_fechados: data.tickets_by_status?.closed || 0,
                chamados_pendentes: (data.tickets_by_status?.pending_user || 0) + (data.tickets_by_status?.pending_third_party || 0)
            };
        }
        else if (data.total_attendants !== undefined) {
            return {
                total_atendentes: data.total_attendants,
                media_chamados_por_atendente: data.performance_summary?.avg_tickets_per_attendant?.toFixed(2),
                tempo_medio_resolucao: `${data.performance_summary?.avg_resolution_time?.toFixed(2)} horas`,
                taxa_media_sla: `${data.performance_summary?.avg_sla_rate?.toFixed(2)}%`
            };
        }
        else if (data.total_categories !== undefined) {
            return {
                total_categorias: data.total_categories,
                categorias_analisadas: data.category_summary?.length || 0
            };
        }
        else if (data.total_attendants !== undefined && data.attendant_summary !== undefined) {
            return {
                total_atendentes: data.total_attendants,
                total_chamados: data.total_tickets,
                atendentes_analisados: data.attendant_summary?.length || 0,
                ranking_disponivel: data.performance_ranking?.length > 0
            };
        }
        else if (data.period_summary !== undefined) {
            return {
                total_chamados: data.total_tickets,
                periodo_analisado: `${data.period_summary.start_date} a ${data.period_summary.end_date}`,
                dias_analisados: data.period_summary.days_analyzed,
                taxa_sla: data.time_analysis?.sla_rate ? `${data.time_analysis.sla_rate.toFixed(2)}%` : 'N/A',
                tempo_medio_resolucao: data.time_analysis?.avg_resolution_time ? `${data.time_analysis.avg_resolution_time.toFixed(2)} horas` : 'N/A'
            };
        }
        return {
            tipo: 'Dados personalizados',
            registros: Array.isArray(data) ? data.length : 1
        };
    }
}
exports.ReportController = ReportController;
//# sourceMappingURL=ReportController.js.map