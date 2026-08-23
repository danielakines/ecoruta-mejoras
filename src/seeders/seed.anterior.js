const RecyclePoint = require('../models/recyclePoint.model.js');

const seedRecyclePoints = async () => {
  try {
    // 1. EL FAMOSO IF: Contamos cuántos puntos hay en la base de datos
    const count = await RecyclePoint.count();

    // 2. Si hay 0, significa que está vacía y corremos el seeder
    if (count === 0) {
      const puntosLimpios = [
        {
          nombre: 'Punto Limpio Plaza de Armas',
          direccion: 'Centro de la ciudad, frente a la municipalidad',
          materialesAceptados: 'Cartón, Vidrio, Plástico PET, Latas'
        },
        {
          nombre: 'EcoEstación Parque Norte',
          direccion: 'Av. Los Pinos 456, entrada sur del parque',
          materialesAceptados: 'Papel, Cartón, Baterías, Pilas'
        },
        {
          nombre: 'Centro de Reciclaje Comunitario',
          direccion: 'Calle Los Tilos 789, Junta de Vecinos',
          materialesAceptados: 'Vidrio, Latas, Electrónicos pequeños'
        }
      ];

      await RecyclePoint.bulkCreate(puntosLimpios);
      console.log('🌱 Base de datos vacía detectada: Puntos limpios iniciales sembrados automáticamente.')
    } else {
      // Si ya hay puntos, no hacemos nada
      console.log(`✅ Base de datos lista: Se detectaron ${count} puntos limpios. Seeder omitido.`)
    }
  } catch (error) {
    console.error('❌ Error ejecutando el seeder automático:', error)
  }
};

// Exportamos la función para poder usarla en app.js
module.exports = seedRecyclePoints