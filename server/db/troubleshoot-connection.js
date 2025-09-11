/**
 * MongoDB Connection Troubleshooting Script
 * Run this to test your MongoDB connection and get detailed diagnostics
 */

const mongoose = require('mongoose');
require('dotenv').config();

async function testConnection() {
    console.log('🔍 MongoDB Connection Troubleshooting');
    console.log('=====================================\n');

    // Check environment variables
    console.log('📋 Environment Check:');
    console.log(`MONGO_URI exists: ${!!process.env.MONGO_URI}`);
    console.log(`NODE_ENV: ${process.env.NODE_ENV || 'not set'}`);
    console.log('');

    if (!process.env.MONGO_URI) {
        console.error('❌ MONGO_URI is not set in environment variables');
        console.log('💡 Please set MONGO_URI in your .env file');
        return;
    }

    // Test different connection approaches
    const testConfigs = [
        {
            name: 'Default SSL',
            uri: process.env.MONGO_URI,
            options: {
                ssl: true,
                sslValidate: true,
                serverSelectionTimeoutMS: 5000,
            }
        },
        {
            name: 'SSL with relaxed validation',
            uri: process.env.MONGO_URI,
            options: {
                ssl: true,
                sslValidate: false,
                serverSelectionTimeoutMS: 5000,
            }
        },
        {
            name: 'No SSL (for local testing)',
            uri: process.env.MONGO_URI.replace('mongodb+srv://', 'mongodb://'),
            options: {
                ssl: false,
                serverSelectionTimeoutMS: 5000,
            }
        }
    ];

    for (const config of testConfigs) {
        console.log(`🧪 Testing: ${config.name}`);
        try {
            await mongoose.connect(config.uri, config.options);
            console.log(`✅ SUCCESS: ${config.name}`);
            await mongoose.disconnect();
            console.log('   Disconnected successfully\n');
            break; // Stop on first success
        } catch (error) {
            console.log(`❌ FAILED: ${config.name}`);
            console.log(`   Error: ${error.message}\n`);
        }
    }

    console.log('🔧 Common Solutions:');
    console.log('1. For MongoDB Atlas:');
    console.log('   - Ensure your IP is whitelisted in Network Access');
    console.log('   - Check if connection string starts with "mongodb+srv://"');
    console.log('   - Verify username/password are correct');
    console.log('2. For local MongoDB:');
    console.log('   - Ensure MongoDB is running');
    console.log('   - Check if port 27017 is accessible');
    console.log('3. Network issues:');
    console.log('   - Check firewall settings');
    console.log('   - Try using a different network');
    console.log('   - Use VPN if behind corporate firewall');
}

// Run the test
if (require.main === module) {
    testConnection().then(() => process.exit(0));
}

module.exports = testConnection;
