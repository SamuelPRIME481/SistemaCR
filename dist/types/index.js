"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportStatus = exports.ReportFrequency = exports.ReportType = exports.TicketStatus = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["USER"] = "user";
    UserRole["ATTENDANT"] = "attendant";
    UserRole["ADMIN"] = "admin";
})(UserRole || (exports.UserRole = UserRole = {}));
var TicketStatus;
(function (TicketStatus) {
    TicketStatus["OPEN"] = "open";
    TicketStatus["IN_PROGRESS"] = "in_progress";
    TicketStatus["PENDING_USER"] = "pending_user";
    TicketStatus["PENDING_THIRD_PARTY"] = "pending_third_party";
    TicketStatus["RESOLVED"] = "resolved";
    TicketStatus["CLOSED"] = "closed";
    TicketStatus["OVERDUE_FIRST_RESPONSE"] = "overdue_first_response";
    TicketStatus["OVERDUE_RESOLUTION"] = "overdue_resolution";
})(TicketStatus || (exports.TicketStatus = TicketStatus = {}));
var ReportType;
(function (ReportType) {
    ReportType["SLA_PERFORMANCE"] = "sla_performance";
    ReportType["TICKET_VOLUME"] = "ticket_volume";
    ReportType["ATTENDANT_PERFORMANCE"] = "attendant_performance";
    ReportType["CATEGORY_ANALYSIS"] = "category_analysis";
    ReportType["TICKETS_BY_ATTENDANT"] = "tickets_by_attendant";
    ReportType["GENERAL_TICKETS"] = "general_tickets";
    ReportType["CUSTOM"] = "custom";
})(ReportType || (exports.ReportType = ReportType = {}));
var ReportFrequency;
(function (ReportFrequency) {
    ReportFrequency["DAILY"] = "daily";
    ReportFrequency["WEEKLY"] = "weekly";
    ReportFrequency["MONTHLY"] = "monthly";
})(ReportFrequency || (exports.ReportFrequency = ReportFrequency = {}));
var ReportStatus;
(function (ReportStatus) {
    ReportStatus["RUNNING"] = "running";
    ReportStatus["COMPLETED"] = "completed";
    ReportStatus["FAILED"] = "failed";
})(ReportStatus || (exports.ReportStatus = ReportStatus = {}));
//# sourceMappingURL=index.js.map