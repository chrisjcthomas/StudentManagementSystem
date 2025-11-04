const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initializeDatabase() {
    console.log('🚀 Starting database initialization...');
    
    try {
        // Connect without database first
        const connection = await mysql.createConnection({
            host: process.env.MYSQLHOST || process.env.DB_HOST || 'localhost',
            user: process.env.MYSQLUSER || process.env.DB_USER || 'root',
            password: process.env.MYSQLPASSWORD || process.env.DB_PASSWORD || '',
            port: process.env.MYSQLPORT || process.env.DB_PORT || 3306,
            multipleStatements: true
        });
        
        console.log('✓ Connected to MySQL server');
        
        // Read SQL setup file
        const sqlFile = path.join(__dirname, '../database/setup.sql');
        const sql = fs.readFileSync(sqlFile, 'utf8');
        
        console.log('✓ Read SQL setup file');
        
        // Split by delimiter and execute
        const statements = sql
            .split(/DELIMITER\s+/gi)
            .join('')
            .split(';')
            .filter(stmt => stmt.trim().length > 0);
        
        console.log(`📝 Executing ${statements.length} SQL statements...`);
        
        for (const statement of statements) {
            const trimmed = statement.trim();
            if (trimmed && !trimmed.startsWith('--')) {
                try {
                    await connection.query(trimmed);
                } catch (err) {
                    // Ignore errors for DROP and CREATE DATABASE IF EXISTS
                    if (!err.message.includes('Unknown database') && 
                        !err.message.includes('already exists')) {
                        console.warn('Warning:', err.message.substring(0, 100));
                    }
                }
            }
        }
        
        console.log('✓ Database schema created');
        
        // Verify setup
        await connection.changeUser({ database: 'StudentManagementDB' });
        const [tables] = await connection.query('SHOW TABLES');
        console.log(`✓ Created ${tables.length} tables`);
        
        const [students] = await connection.query('SELECT COUNT(*) as count FROM Student');
        console.log(`✓ Loaded ${students[0].count} sample students`);
        
        const [courses] = await connection.query('SELECT COUNT(*) as count FROM Course');
        console.log(`✓ Loaded ${courses[0].count} sample courses`);
        
        await connection.end();
        
        console.log('\n🎉 Database initialization complete!');
        console.log('Your app is ready to use.\n');
        
    } catch (error) {
        console.error('❌ Error initializing database:', error.message);
        process.exit(1);
    }
}

initializeDatabase();
