"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const connection_1 = require("./connection");
async function migrate() {
    try {
        console.log('Iniciando migração do banco de dados...');
        await (0, connection_1.executeSchema)();
        console.log('Migração concluída com sucesso!');
        process.exit(0);
    }
    catch (error) {
        console.error('Erro na migração:', error);
        process.exit(1);
    }
}
migrate();
//# sourceMappingURL=migrate.js.map