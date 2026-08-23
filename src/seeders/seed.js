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
          comuna: 'Santiago',
          direccion: 'Plaza de Armas s/n, frente a la municipalidad',
          materialesAceptados: 'Cartón, Vidrio, Plástico PET, Latas'
        },
        {
          nombre: 'EcoEstación Parque Norte',
          comuna: 'Independencia',
          direccion: 'Av. Los Pinos 456, entrada sur del parque',
          materialesAceptados: 'Papel, Cartón, Baterías, Pilas'
        },
        {
          nombre: 'Centro de Reciclaje Comunitario',
          comuna: 'Recoleta',
          direccion: 'Calle Los Tilos 789, Junta de Vecinos',
          materialesAceptados: 'Vidrio, Latas, Electrónicos pequeños'
        },
        {
          nombre: 'Punto Limpio Parque Bustamante',
          comuna: 'Providencia',
          direccion: 'Av. Providencia 1208, esquina Parque Bustamante',
          materialesAceptados: 'Papel, Cartón, Vidrio, Plástico PET, Latas'
        },
        {
          nombre: 'EcoEstación Plaza Ñuñoa',
          comuna: 'Ñuñoa',
          direccion: 'Av. Irarrázaval 2670, costado Plaza Ñuñoa',
          materialesAceptados: 'Cartón, Vidrio, Latas, Ropa usada'
        },
        {
          nombre: 'Punto Limpio Manquehue',
          comuna: 'Las Condes',
          direccion: 'Av. Apoquindo 4501',
          materialesAceptados: 'Plástico PET, Vidrio, Latas, Electrónicos pequeños'
        },
        {
          nombre: 'EcoEstación Vitacura',
          comuna: 'Vitacura',
          direccion: 'Av. Vitacura 6500, Parque Bicentenario',
          materialesAceptados: 'Papel, Cartón, Vidrio, Aceite usado'
        },
        {
          nombre: 'Punto Limpio La Reina',
          comuna: 'La Reina',
          direccion: 'Av. Larraín 5862, frente al Estadio Municipal',
          materialesAceptados: 'Cartón, Vidrio, Latas, Pilas'
        },
        {
          nombre: 'Centro de Acopio San Miguel',
          comuna: 'San Miguel',
          direccion: 'Gran Avenida José Miguel Carrera 3345',
          materialesAceptados: 'Plástico PET, Cartón, Latas, Chatarra pequeña'
        },
        {
          nombre: 'EcoEstación Departamental',
          comuna: 'La Florida',
          direccion: 'Av. Departamental 3025, costado Bio Bío',
          materialesAceptados: 'Papel, Cartón, Vidrio, Plástico PET, Latas'
        },
        {
          nombre: 'Punto Limpio Plaza de Maipú',
          comuna: 'Maipú',
          direccion: 'Av. 5 de Abril 0143, frente a la Plaza de Maipú',
          materialesAceptados: 'Cartón, Vidrio, Latas, Baterías'
        },
        {
          nombre: 'EcoEstación Puente Alto',
          comuna: 'Puente Alto',
          direccion: 'Av. Concha y Toro 2461',
          materialesAceptados: 'Papel, Cartón, Plástico PET, Latas'
        },
        {
          nombre: 'Punto Limpio Peñalolén Alto',
          comuna: 'Peñalolén',
          direccion: 'Av. Grecia 8620',
          materialesAceptados: 'Vidrio, Latas, Electrónicos pequeños, Ropa usada'
        },
        {
          nombre: 'Centro de Reciclaje Cerro Barón',
          comuna: 'Valparaíso',
          direccion: 'Av. Argentina 1000, frente a la Estación Barón',
          materialesAceptados: 'Cartón, Vidrio, Plástico PET, Latas'
        },
        {
          nombre: 'EcoEstación Costanera',
          comuna: 'Viña del Mar',
          direccion: 'Av. San Martín 450',
          materialesAceptados: 'Papel, Cartón, Vidrio, Latas'
        },
        {
          nombre: 'Punto Limpio Concepción Centro',
          comuna: 'Concepción',
          direccion: 'Av. O\'Higgins 550, Plaza Independencia',
          materialesAceptados: 'Cartón, Vidrio, Plástico PET, Latas, Pilas'
        }
      ];

      await RecyclePoint.bulkCreate(puntosLimpios);
      console.log(`🌱 Base de datos vacía detectada: ${puntosLimpios.length} puntos limpios sembrados automáticamente en ${new Set(puntosLimpios.map(p => p.comuna)).size} comunas.`)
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
