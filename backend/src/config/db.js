const sql = require('mssql');
require('dotenv').config();

const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_NAME,
    options: {
        encrypt: false, 
        trustServerCertificate: true,
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000 // Đã sửa lại đúng tên thuộc tính ở đây
    }
};

const connectDB = async () => {
    try {
        await sql.connect(config);
        console.log('✅ SQL Server Connected Successfully!');
    } catch (error) {
        console.error('❌ SQL Server Connection Error:', error);
        process.exit(1);
    }
};

module.exports = { sql, connectDB };