const { Sequelize } = require("sequelize")
require('dotenv').config()

// Ensure the DB password is passed as a string to pg (SCRAM auth requires a string)
const rawPass = process.env.DB_PASS
const dbPassword = rawPass == null ? undefined : String(rawPass)
if (dbPassword === undefined) {
    console.warn('Warning: DB_PASS is not defined in environment; connection may fail')
} else if (typeof rawPass !== 'string') {
    console.warn(`Note: DB_PASS was coerced to string (original type: ${typeof rawPass})`)
}

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    dbPassword,
    {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        dialect: 'postgres',
        logging: false
    }
);

module.exports = sequelize