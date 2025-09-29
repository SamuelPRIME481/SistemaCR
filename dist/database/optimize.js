"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.optimizeDatabase = optimizeDatabase;
const connection_1 = require("./connection");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
async function optimizeDatabase() {
    try {
        console.log('🚀 Iniciando otimização do banco de dados...');
        const indexesPath = path_1.default.join(__dirname, 'performance_indexes.sql');
        const indexesSQL = fs_1.default.readFileSync(indexesPath, 'utf8');
        const commands = indexesSQL
            .split('\n')
            .map(line => line.trim())
            .filter(line => line && !line.startsWith('--'));
        console.log(`📊 Executando ${commands.length} comandos de otimização...`);
        for (const command of commands) {
            if (command) {
                try {
                    await (0, connection_1.dbRun)(command);
                    console.log(`✅ Executado: ${command.substring(0, 50)}...`);
                }
                catch (error) {
                    console.log(`⚠️  Aviso: ${command.substring(0, 50)}... - ${error}`);
                }
            }
        }
        console.log('🧹 Executando VACUUM para otimizar o banco...');
        await (0, connection_1.dbRun)('VACUUM');
        console.log('📈 Executando ANALYZE para atualizar estatísticas...');
        await (0, connection_1.dbRun)('ANALYZE');
        console.log('✅ Otimização do banco concluída com sucesso!');
        console.log('📊 O banco agora está otimizado para melhor performance');
    }
    catch (error) {
        console.error('❌ Erro durante a otimização:', error);
        throw error;
    }
}
if (require.main === module) {
    optimizeDatabase()
        .then(() => {
        console.log('🎉 Otimização finalizada!');
        process.exit(0);
    })
        .catch((error) => {
        console.error('💥 Falha na otimização:', error);
        process.exit(1);
    });
}
//# sourceMappingURL=optimize.js.map