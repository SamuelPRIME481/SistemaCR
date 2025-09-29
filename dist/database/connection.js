"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeDatabase = exports.executeSchema = exports.db = exports.dbAll = exports.dbGet = exports.dbRun = void 0;
const sqlite3_1 = __importDefault(require("sqlite3"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const database_1 = require("../config/database");
const dbDir = path_1.default.dirname(database_1.config.database.path);
if (!fs_1.default.existsSync(dbDir)) {
    fs_1.default.mkdirSync(dbDir, { recursive: true });
}
const db = new sqlite3_1.default.Database(database_1.config.database.path, (err) => {
    if (err) {
        console.error('Erro ao conectar com o banco de dados:', err.message);
    }
    else {
        console.log('Conectado ao banco de dados SQLite');
    }
});
exports.db = db;
db.run('PRAGMA foreign_keys = ON');
db.run('PRAGMA journal_mode = WAL');
db.run('PRAGMA synchronous = NORMAL');
db.run('PRAGMA cache_size = 10000');
db.run('PRAGMA temp_store = MEMORY');
db.run('PRAGMA mmap_size = 268435456');
db.run('PRAGMA optimize');
const dbRun = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) {
                reject(err);
            }
            else {
                resolve({ lastID: this.lastID, changes: this.changes });
            }
        });
    });
};
exports.dbRun = dbRun;
const dbGet = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(row);
            }
        });
    });
};
exports.dbGet = dbGet;
const dbAll = (sql, params = []) => {
    return new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
            if (err) {
                reject(err);
            }
            else {
                resolve(rows);
            }
        });
    });
};
exports.dbAll = dbAll;
const executeSchema = async () => {
    try {
        const schemaPath = path_1.default.join(process.cwd(), 'src', 'database', 'schema.sql');
        const schema = fs_1.default.readFileSync(schemaPath, 'utf8');
        const statements = [];
        let currentStatement = '';
        let inTrigger = false;
        const lines = schema.split('\n');
        for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine.startsWith('--'))
                continue;
            if (trimmedLine.length === 0)
                continue;
            currentStatement += line + '\n';
            if (trimmedLine.toUpperCase().includes('CREATE TRIGGER')) {
                inTrigger = true;
            }
            if (trimmedLine.endsWith(';') && !inTrigger) {
                statements.push(currentStatement.trim());
                currentStatement = '';
            }
            else if (trimmedLine.toUpperCase().includes('END;') && inTrigger) {
                statements.push(currentStatement.trim());
                currentStatement = '';
                inTrigger = false;
            }
        }
        for (const statement of statements) {
            if (statement.trim()) {
                try {
                    await (0, exports.dbRun)(statement);
                }
                catch (error) {
                    console.error('Erro ao executar statement:', statement);
                    console.error('Erro:', error);
                    throw error;
                }
            }
        }
        console.log('Schema do banco de dados executado com sucesso');
    }
    catch (error) {
        console.error('Erro ao executar schema:', error);
        throw error;
    }
};
exports.executeSchema = executeSchema;
const closeDatabase = () => {
    return new Promise((resolve, reject) => {
        db.close((err) => {
            if (err) {
                console.error('Erro ao fechar banco de dados:', err.message);
                reject(err);
            }
            else {
                console.log('Conexão com banco de dados fechada');
                resolve();
            }
        });
    });
};
exports.closeDatabase = closeDatabase;
exports.default = db;
//# sourceMappingURL=connection.js.map