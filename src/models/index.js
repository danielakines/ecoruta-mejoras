const User = require('./users.model.js')
const Contribution = require('./contribution.model.js')
const RecyclePoint = require('./recyclePoint.model.js')


User.hasMany(Contribution, { foreignKey: 'userId' })
Contribution.belongsTo(User, { foreignKey: 'userId' })


RecyclePoint.hasMany(Contribution, { foreignKey: 'puntoLimpioId' })
Contribution.belongsTo(RecyclePoint, { foreignKey: 'puntoLimpioId' })

// Exportacion como objeto para poder desestructurar en los controladores
module.exports = { User, RecyclePoint, Contribution }