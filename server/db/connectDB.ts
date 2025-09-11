// db/connectDB.ts

import mongoose from 'mongoose';

const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGO_URI;

        if (!mongoUri) {
            throw new Error('MONGO_URI is not defined in environment variables');
        }

        // Secure and compatible MongoDB options (for Mongoose 6+ and MongoDB driver 4+)
        const options: mongoose.ConnectOptions = {
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
            maxPoolSize: 10,
            minPoolSize: 2,
            maxIdleTimeMS: 10000,
            waitQueueTimeoutMS: 5000,
            bufferCommands: false,

            // TLS (replaces ssl options)
            tls: true,
            tlsAllowInvalidCertificates: process.env.NODE_ENV !== 'production',
            tlsAllowInvalidHostnames: process.env.NODE_ENV !== 'production',
            tlsCAFile: process.env.SSL_CERT_PATH || undefined,
        };

        let connectionString = mongoUri;

        // Warn about missing protocol
        if (!connectionString.startsWith('mongodb://') && !connectionString.startsWith('mongodb+srv://')) {
            console.warn('⚠️ MongoDB URI should start with "mongodb://" or "mongodb+srv://"');
        }

        // Handle MongoDB Atlas SRV string adjustments
        if (connectionString.includes('mongodb+srv://')) {
            if (!connectionString.includes('retryWrites=true')) {
                connectionString += connectionString.includes('?') ? '&retryWrites=true' : '?retryWrites=true';
            }
            if (!connectionString.includes('w=majority')) {
                connectionString += '&w=majority';
            }
        }

        console.log('🔄 Attempting MongoDB connection...');
        await mongoose.connect(connectionString, options);
        console.log("✅ MongoDB connected successfully");

        // MongoDB event handlers
        mongoose.connection.on('error', (err) => {
            console.error('❌ MongoDB connection error:', err);
        });

        mongoose.connection.on('disconnected', () => {
            console.warn('⚠️ MongoDB disconnected');
        });

        mongoose.connection.on('reconnected', () => {
            console.log('✅ MongoDB reconnected');
        });

    } catch (error) {
        console.error('❌ MongoDB connection failed:', error);

        if (error instanceof Error) {
            const msg = error.message.toLowerCase();

            if (msg.includes('ssl') || msg.includes('tls')) {
                console.error('🔒 SSL/TLS error detected. Possible fixes:');
                console.error('  - Ensure your IP is whitelisted in MongoDB Atlas');
                console.error('  - For Windows, check your TLS/SSL certificate settings');
                console.error('  - Use tlsAllowInvalidCertificates in dev only');
            }

            if (msg.includes('parse')) {
                console.error('🔧 URI Format Error: Check your MONGO_URI format.');
            }

            if (msg.includes('auth')) {
                console.error('🔐 Authentication Error: Verify credentials and DB name.');
            }

            if (msg.includes('network') || msg.includes('enotfound')) {
                console.error('🌐 Network Error: Check internet/DNS and Atlas accessibility.');
            }

            if (msg.includes('econnrefused')) {
                console.error('🔌 Connection Refused: Ensure MongoDB server/port is reachable.');
            }
        }

        console.error('\n💡 Run "node db/troubleshoot-connection.js" for diagnostics.');
        console.error('💡 See server/db/connection-guide.md for full troubleshooting.');
    }
};

export default connectDB;
