"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportModel = void 0;
const connection_1 = require("../database/connection");
class ReportModel {
    static async create(userId, reportData) {
        await (0, connection_1.dbRun)(`INSERT INTO reports (name, description, type, parameters, custom_fields, custom_query, created_by, is_active) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
            reportData.name,
            reportData.description || null,
            reportData.type,
            JSON.stringify(reportData.parameters),
            reportData.custom_fields || null,
            reportData.custom_query || null,
            userId,
            true
        ]);
        const lastReport = await (0, connection_1.dbGet)(`SELECT r.*, u.name as creator_name, u.email as creator_email
       FROM reports r
       LEFT JOIN users u ON r.created_by = u.id
       WHERE r.name = ? AND r.created_by = ? AND r.type = ?
       ORDER BY r.id DESC
       LIMIT 1`, [reportData.name, userId, reportData.type]);
        if (!lastReport) {
            throw new Error('Erro ao buscar relatório criado');
        }
        return {
            id: lastReport.id,
            name: lastReport.name,
            description: lastReport.description,
            type: lastReport.type,
            parameters: lastReport.parameters,
            created_by: lastReport.created_by,
            is_active: lastReport.is_active,
            created_at: new Date(lastReport.created_at),
            updated_at: new Date(lastReport.updated_at),
            creator: lastReport.creator_name ? {
                id: lastReport.created_by,
                name: lastReport.creator_name,
                email: lastReport.creator_email,
                password: '',
                role: 'admin',
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        };
    }
    static async findById(id) {
        const report = await (0, connection_1.dbGet)(`SELECT r.*, u.name as creator_name, u.email as creator_email
       FROM reports r
       LEFT JOIN users u ON r.created_by = u.id
       WHERE r.id = ?`, [id]);
        if (!report)
            return null;
        return {
            id: report.id,
            name: report.name,
            description: report.description,
            type: report.type,
            parameters: report.parameters,
            custom_fields: report.custom_fields,
            custom_query: report.custom_query,
            created_by: report.created_by,
            is_active: report.is_active,
            created_at: new Date(report.created_at),
            updated_at: new Date(report.updated_at),
            creator: report.creator_name ? {
                id: report.created_by,
                name: report.creator_name,
                email: report.creator_email,
                password: '',
                role: 'admin',
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        };
    }
    static async findAll(params) {
        const offset = (params.page - 1) * params.limit;
        let whereClause = 'WHERE 1=1';
        const queryParams = [];
        if (params.search) {
            whereClause += ' AND (r.name LIKE ? OR r.description LIKE ?)';
            queryParams.push(`%${params.search}%`, `%${params.search}%`);
        }
        const reports = await (0, connection_1.dbAll)(`SELECT r.*, u.name as creator_name, u.email as creator_email
       FROM reports r
       LEFT JOIN users u ON r.created_by = u.id
       ${whereClause}
       ORDER BY r.created_at DESC
       LIMIT ? OFFSET ?`, [...queryParams, params.limit, offset]);
        const totalResult = await (0, connection_1.dbGet)(`SELECT COUNT(*) as count FROM reports r ${whereClause}`, queryParams);
        const formattedReports = reports.map(report => ({
            id: report.id,
            name: report.name,
            description: report.description,
            type: report.type,
            parameters: report.parameters,
            created_by: report.created_by,
            is_active: report.is_active,
            created_at: new Date(report.created_at),
            updated_at: new Date(report.updated_at),
            creator: report.creator_name ? {
                id: report.created_by,
                name: report.creator_name,
                email: report.creator_email,
                password: '',
                role: 'admin',
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        }));
        return {
            data: formattedReports,
            total: totalResult.count,
            page: params.page,
            limit: params.limit,
            total_pages: Math.ceil(totalResult.count / params.limit)
        };
    }
    static async update(id, reportData) {
        const fields = [];
        const values = [];
        if (reportData.name) {
            fields.push('name = ?');
            values.push(reportData.name);
        }
        if (reportData.description !== undefined) {
            fields.push('description = ?');
            values.push(reportData.description);
        }
        if (reportData.parameters) {
            fields.push('parameters = ?');
            values.push(JSON.stringify(reportData.parameters));
        }
        if (reportData.is_active !== undefined) {
            fields.push('is_active = ?');
            values.push(reportData.is_active);
        }
        if (fields.length === 0) {
            return this.findById(id);
        }
        values.push(id);
        await (0, connection_1.dbRun)(`UPDATE reports SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, values);
        return this.findById(id);
    }
    static async delete(id) {
        await (0, connection_1.dbRun)('DELETE FROM reports WHERE id = ?', [id]);
    }
    static async createExecution(executionData) {
        await (0, connection_1.dbRun)(`INSERT INTO report_executions (report_id, executed_by, status, parameters) 
       VALUES (?, ?, ?, ?)`, [
            executionData.report_id,
            executionData.executed_by,
            'running',
            JSON.stringify(executionData.parameters)
        ]);
        const lastExecution = await (0, connection_1.dbGet)(`SELECT re.*, u.name as executor_name, u.email as executor_email
       FROM report_executions re
       LEFT JOIN users u ON re.executed_by = u.id
       WHERE re.report_id = ? AND re.executed_by = ?
       ORDER BY re.id DESC
       LIMIT 1`, [executionData.report_id, executionData.executed_by]);
        return {
            id: lastExecution.id,
            report_id: lastExecution.report_id,
            executed_by: lastExecution.executed_by,
            status: lastExecution.status,
            parameters: lastExecution.parameters,
            started_at: new Date(lastExecution.started_at),
            executor: lastExecution.executor_name ? {
                id: lastExecution.executed_by,
                name: lastExecution.executor_name,
                email: lastExecution.executor_email,
                password: '',
                role: 'admin',
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        };
    }
    static async updateExecution(id, updateData) {
        const fields = ['status = ?'];
        const values = [updateData.status];
        if (updateData.result_data) {
            fields.push('result_data = ?');
            values.push(updateData.result_data);
        }
        if (updateData.file_path) {
            fields.push('file_path = ?');
            values.push(updateData.file_path);
        }
        if (updateData.error_message) {
            fields.push('error_message = ?');
            values.push(updateData.error_message);
        }
        if (updateData.status === 'completed' || updateData.status === 'failed') {
            fields.push('completed_at = CURRENT_TIMESTAMP');
        }
        values.push(id);
        await (0, connection_1.dbRun)(`UPDATE report_executions SET ${fields.join(', ')} WHERE id = ?`, values);
    }
    static async findExecutionsByReport(reportId, limit = 10) {
        const executions = await (0, connection_1.dbAll)(`SELECT re.*, u.name as executor_name, u.email as executor_email
       FROM report_executions re
       LEFT JOIN users u ON re.executed_by = u.id
       WHERE re.report_id = ?
       ORDER BY re.started_at DESC
       LIMIT ?`, [reportId, limit]);
        return executions.map(execution => ({
            id: execution.id,
            report_id: execution.report_id,
            executed_by: execution.executed_by,
            status: execution.status,
            parameters: execution.parameters,
            result_data: execution.result_data,
            file_path: execution.file_path,
            error_message: execution.error_message,
            started_at: new Date(execution.started_at),
            completed_at: execution.completed_at ? new Date(execution.completed_at) : undefined,
            executor: execution.executor_name ? {
                id: execution.executed_by,
                name: execution.executor_name,
                email: execution.executor_email,
                password: '',
                role: 'admin',
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        }));
    }
    static async findExecutionById(id) {
        const execution = await (0, connection_1.dbGet)(`SELECT re.*, u.name as executor_name, u.email as executor_email
       FROM report_executions re
       LEFT JOIN users u ON re.executed_by = u.id
       WHERE re.id = ?`, [id]);
        if (!execution)
            return null;
        return {
            id: execution.id,
            report_id: execution.report_id,
            executed_by: execution.executed_by,
            status: execution.status,
            parameters: execution.parameters,
            result_data: execution.result_data,
            file_path: execution.file_path,
            error_message: execution.error_message,
            started_at: new Date(execution.started_at),
            completed_at: execution.completed_at ? new Date(execution.completed_at) : undefined,
            executor: execution.executor_name ? {
                id: execution.executed_by,
                name: execution.executor_name,
                email: execution.executor_email,
                password: '',
                role: 'admin',
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        };
    }
    static async deleteExecution(id) {
        await (0, connection_1.dbRun)('DELETE FROM report_executions WHERE id = ?', [id]);
    }
    static async createSchedule(scheduleData) {
        const nextExecution = this.calculateNextExecution(scheduleData.frequency, scheduleData.day_of_week, scheduleData.day_of_month, scheduleData.time);
        await (0, connection_1.dbRun)(`INSERT INTO report_schedules (report_id, name, frequency, day_of_week, day_of_month, time, recipients, next_execution) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
            scheduleData.report_id,
            scheduleData.name,
            scheduleData.frequency,
            scheduleData.day_of_week || null,
            scheduleData.day_of_month || null,
            scheduleData.time,
            JSON.stringify(scheduleData.recipients),
            nextExecution
        ]);
        const lastSchedule = await (0, connection_1.dbGet)(`SELECT rs.*, r.name as report_name
       FROM report_schedules rs
       LEFT JOIN reports r ON rs.report_id = r.id
       WHERE rs.report_id = ? AND rs.name = ?
       ORDER BY rs.id DESC
       LIMIT 1`, [scheduleData.report_id, scheduleData.name]);
        return {
            id: lastSchedule.id,
            report_id: lastSchedule.report_id,
            name: lastSchedule.name,
            frequency: lastSchedule.frequency,
            day_of_week: lastSchedule.day_of_week,
            day_of_month: lastSchedule.day_of_month,
            time: lastSchedule.time,
            recipients: lastSchedule.recipients,
            is_active: lastSchedule.is_active,
            last_executed: lastSchedule.last_executed ? new Date(lastSchedule.last_executed) : undefined,
            next_execution: lastSchedule.next_execution ? new Date(lastSchedule.next_execution) : undefined,
            created_at: new Date(lastSchedule.created_at),
            updated_at: new Date(lastSchedule.updated_at),
            report: lastSchedule.report_name ? {
                id: lastSchedule.report_id,
                name: lastSchedule.report_name,
                description: '',
                type: 'custom',
                parameters: '',
                created_by: 0,
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        };
    }
    static async findSchedulesByReport(reportId) {
        const schedules = await (0, connection_1.dbAll)(`SELECT rs.*, r.name as report_name
       FROM report_schedules rs
       LEFT JOIN reports r ON rs.report_id = r.id
       WHERE rs.report_id = ?
       ORDER BY rs.next_execution ASC`, [reportId]);
        return schedules.map(schedule => ({
            id: schedule.id,
            report_id: schedule.report_id,
            name: schedule.name,
            frequency: schedule.frequency,
            day_of_week: schedule.day_of_week,
            day_of_month: schedule.day_of_month,
            time: schedule.time,
            recipients: schedule.recipients,
            is_active: schedule.is_active,
            last_executed: schedule.last_executed ? new Date(schedule.last_executed) : undefined,
            next_execution: schedule.next_execution ? new Date(schedule.next_execution) : undefined,
            created_at: new Date(schedule.created_at),
            updated_at: new Date(schedule.updated_at),
            report: schedule.report_name ? {
                id: schedule.report_id,
                name: schedule.report_name,
                description: '',
                type: 'custom',
                parameters: '',
                created_by: 0,
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        }));
    }
    static async findDueSchedules() {
        const now = new Date().toISOString();
        const schedules = await (0, connection_1.dbAll)(`SELECT rs.*, r.name as report_name, r.type as report_type, r.parameters as report_parameters
       FROM report_schedules rs
       LEFT JOIN reports r ON rs.report_id = r.id
       WHERE rs.is_active = 1 AND rs.next_execution <= ?
       ORDER BY rs.next_execution ASC`, [now]);
        return schedules.map(schedule => ({
            id: schedule.id,
            report_id: schedule.report_id,
            name: schedule.name,
            frequency: schedule.frequency,
            day_of_week: schedule.day_of_week,
            day_of_month: schedule.day_of_month,
            time: schedule.time,
            recipients: schedule.recipients,
            is_active: schedule.is_active,
            last_executed: schedule.last_executed ? new Date(schedule.last_executed) : undefined,
            next_execution: schedule.next_execution ? new Date(schedule.next_execution) : undefined,
            created_at: new Date(schedule.created_at),
            updated_at: new Date(schedule.updated_at),
            report: schedule.report_name ? {
                id: schedule.report_id,
                name: schedule.report_name,
                description: '',
                type: schedule.report_type,
                parameters: schedule.report_parameters,
                created_by: 0,
                is_active: true,
                created_at: new Date(),
                updated_at: new Date()
            } : undefined
        }));
    }
    static async updateScheduleNextExecution(id) {
        const schedule = await (0, connection_1.dbGet)('SELECT * FROM report_schedules WHERE id = ?', [id]);
        if (!schedule)
            return;
        const nextExecution = this.calculateNextExecution(schedule.frequency, schedule.day_of_week, schedule.day_of_month, schedule.time);
        await (0, connection_1.dbRun)('UPDATE report_schedules SET last_executed = CURRENT_TIMESTAMP, next_execution = ? WHERE id = ?', [nextExecution, id]);
    }
    static async deleteSchedule(id) {
        await (0, connection_1.dbRun)('DELETE FROM report_schedules WHERE id = ?', [id]);
    }
    static calculateNextExecution(frequency, dayOfWeek, dayOfMonth, time) {
        const now = new Date();
        const next = new Date(now);
        switch (frequency) {
            case 'daily':
                next.setDate(next.getDate() + 1);
                break;
            case 'weekly':
                if (dayOfWeek !== undefined) {
                    const daysUntilTarget = (dayOfWeek - next.getDay() + 7) % 7;
                    next.setDate(next.getDate() + (daysUntilTarget === 0 ? 7 : daysUntilTarget));
                }
                else {
                    next.setDate(next.getDate() + 7);
                }
                break;
            case 'monthly':
                if (dayOfMonth !== undefined) {
                    next.setMonth(next.getMonth() + 1);
                    next.setDate(dayOfMonth);
                }
                else {
                    next.setMonth(next.getMonth() + 1);
                }
                break;
        }
        if (time) {
            const [hours, minutes] = time.split(':').map(Number);
            next.setHours(hours, minutes, 0, 0);
        }
        return next.toISOString();
    }
}
exports.ReportModel = ReportModel;
//# sourceMappingURL=Report.js.map