import dotenv from 'dotenv';

dotenv.config();

export const Config = {
    mongodb: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017',
        dbName: process.env.DB_NAME || 'asignacion_mongo',
        options: {
            socketTimeoutMS: 45000, // Cerrar sockets después de 45 segundos de inactividad
        }
    },
    app: {
        port: process.env.PORT || 3000
    }
};

export default Config;