const { DataTypes } = require('sequelize')
const sequelize = require('../config/database.js')

const Contribution = sequelize.define('Contribution', {
    tipoMaterial: {
        type: DataTypes.STRING,
        allowNull: false
    },
    pesoKilos: {
        type: DataTypes.FLOAT, // o DECIMAL
        allowNull: false,
        validate: {
            min: {
                args: [0.01],
                msg: 'El peso debe ser mayor a 0 kilos.'
            }
        }
    },
    fechaRegistro: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
})

// Exportación directa
module.exports = Contribution
