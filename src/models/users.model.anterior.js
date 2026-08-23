const { DataTypes } = require('sequelize')
const sequelize = require('../config/database.js')
const bcrypt = require('bcryptjs')

const User = sequelize.define('User', {
    rut: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    nombreCompleto: {
        type: DataTypes.STRING,
        allowNull: false
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    hooks: {
        beforeCreate: async (user) => {
            const salt = await bcrypt.genSalt(5)
            user.password = await bcrypt.hash(user.password, salt)
        }
    }
})

// Exportación directa
module.exports = User