const { DataTypes } = require('sequelize')
const sequelize = require('../config/database.js')


const RecyclePoint = sequelize.define('RecyclePoint', {
    nombre: {
        type: DataTypes.STRING,
        allowNull: false
    },
    comuna: {
        type: DataTypes.STRING,
        allowNull: false
    },
    direccion: {
        type: DataTypes.STRING,
        allowNull: false
    },
    materialesAceptados: {
        type: DataTypes.STRING,
        allowNull: false
    }
})

// Exportación directa
module.exports = RecyclePoint
