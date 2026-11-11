import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

before(async function () {
    this.timeout(15000); // Dar margen a la conexión
    const MONGO_URI = process.env.MONGO_URI_TEST || process.env.MONGO_URI || 'mongodb://localhost:27017/alfa_omega_test';
    
    if (mongoose.connection.readyState === 0) {
        await mongoose.connect(MONGO_URI);
        console.log('📦 [Mocha Setup] Conectado exitosamente a la Base de Datos de Test.');
    }
});

after(async () => {
    if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
        console.log('🔌 [Mocha Setup] Conexión de test cerrada.');
    }
});