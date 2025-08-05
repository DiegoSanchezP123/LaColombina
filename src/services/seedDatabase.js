const { database } = require('./database');
const { v4: uuidv4 } = require('uuid');

const productos = [
  // Principales
  { categoria: 'Principales', nombre: 'Filete a las finas hierbas', precio: 19800, descripcion: 'Filete a la finas hierbas con reducción de Carmenere y acceto balsámico, acompañado con puré de papas de cebollín asado.', tiempo_preparacion_estimado: 25 },
  { categoria: 'Principales', nombre: 'Res braseada', precio: 18900, descripcion: 'Res braseada, salsa de frutos rojos, acompañada con pastelera de choclo a la albahaca.', tiempo_preparacion_estimado: 30 },
  { categoria: 'Principales', nombre: 'Pesca del día', precio: 18900, descripcion: 'Pescado escalfado al ajillo, acompañado de mote cremoso de camarones.', tiempo_preparacion_estimado: 20 },
  { categoria: 'Principales', nombre: 'Panzotti de salmón', precio: 17800, descripcion: 'Pasta rellena de salmón en salsa blanca infusionada con ceste de naranjas y alcaparras.', tiempo_preparacion_estimado: 20 },
  { categoria: 'Principales', nombre: 'Costillar asado de cerdo', precio: 16800, descripcion: 'Costillar de cerdo adobado, salsa de merkén y papas rústicas.', tiempo_preparacion_estimado: 25 },
  { categoria: 'Principales', nombre: 'Ensalada vegetariana', precio: 10500, descripcion: 'Hojas verdes, tomates cherry, palmitos, láminas de palta, frutos secos, queso parmesano y dressing.', tiempo_preparacion_estimado: 10 },
  { categoria: 'Principales', nombre: 'Pasta del día', precio: 15800, descripcion: 'Salsas: Pomodoro (champiñón /mechada /Di Mare), Crema parmesano (Di Mare / champiñón), Pesto (tomate cherry fresco).', tiempo_preparacion_estimado: 20 },
  
  // Extras
  { categoria: 'Extras', nombre: 'Salteado de verduras', precio: 3800, tiempo_preparacion_estimado: 10 },
  { categoria: 'Extras', nombre: 'Mix de ensaladas', precio: 3800, tiempo_preparacion_estimado: 5 },
  { categoria: 'Extras', nombre: 'Puré', precio: 3800, tiempo_preparacion_estimado: 10 },
  { categoria: 'Extras', nombre: 'Papas fritas rústicas', precio: 3800, tiempo_preparacion_estimado: 15 },

  // Sandwiches
  { categoria: 'Sandwiches', nombre: 'Hamburguesa casera', precio: 12800, descripcion: 'Lechuga fresca, queso Cheddar, cebolla caramelizada, coleslaw, tocino. Incluye papas rústicas.', tiempo_preparacion_estimado: 15 },
  { categoria: 'Sandwiches', nombre: 'Hamburguesa vegana', precio: 12800, descripcion: 'Hamburguesa de soja, lechuga fresca, tomate asado, cebolla caramelizada, coleslaw y salsa aquafaba de palmitos y mostaza. Incluye papas rústicas.', tiempo_preparacion_estimado: 15 },
  { categoria: 'Sandwiches', nombre: 'Sandwich del pescador', precio: 12800, descripcion: 'Filete de reineta rebozada, lechuga fresca, ensalada Chilena, salsa cítrica de yogurt natural. Incluye papas rústicas.', tiempo_preparacion_estimado: 15 },
  { categoria: 'Sandwiches', nombre: 'Mechada luco', precio: 12800, descripcion: 'Carne mechada en su jugo, queso mozzarella. Incluye papas rústicas.', tiempo_preparacion_estimado: 15 },

  // Pizzas
  { categoria: 'Pizzas', nombre: 'Dúo di carne', precio: 15900, descripcion: 'Pomodoro de la casa, queso mozzarella, carne mechada, choricillo, pimiento y aceitunas.', tiempo_preparacion_estimado: 18 },
  { categoria: 'Pizzas', nombre: 'Da frutteto', precio: 15900, descripcion: 'Pomodoro de la casa, queso mozzarella, champiñones, cebolla morada y aceitunas.', tiempo_preparacion_estimado: 18 },
  { categoria: 'Pizzas', nombre: 'Di mare', precio: 15900, descripcion: 'Salsa blanca, mozzarella, camarones, ostiones, palmitos y cebolla caramelizada.', tiempo_preparacion_estimado: 20 },
  { categoria: 'Pizzas', nombre: 'Pesto margeritta', precio: 15900, descripcion: 'Pomodoro de la casa, queso mozzarella, tomates confitados y pesto.', tiempo_preparacion_estimado: 18 },

  // Entradas Frías
  { categoria: 'Entradas Frías', nombre: 'Tartar del Juan Fernández', precio: 13800, descripcion: 'Pescado marinado con eneldo, aceite de sésamo, limón fresco y mostaza, sobre una ligera salsa cítrica. Incluye tostadas.', tiempo_preparacion_estimado: 12 },
  { categoria: 'Entradas Frías', nombre: 'Carpaccio de salmón', precio: 13800, descripcion: 'Salmón fresco, alcaparras, y dressing de la casa, queso parmesano y hojas verdes.', tiempo_preparacion_estimado: 10 },
  { categoria: 'Entradas Frías', nombre: 'Ceviche', precio: 13800, descripcion: 'Pescado fresco de temporada marinado en leche de tigre, cebolla morada, cilantro, pimientos y palta.', tiempo_preparacion_estimado: 15 },
  { categoria: 'Entradas Frías', nombre: 'Tabla alegre', precio: 13800, descripcion: 'Queso fresco, queso de cabra, queso azul, jamón serrano, frutas de estación, aceitunas, frutos secos y tostadas.', tiempo_preparacion_estimado: 10 },

  // Entradas Calientes
  { categoria: 'Entradas Calientes', nombre: 'Machas a la parmesana', precio: 17500, descripcion: 'Machas rústicas gratinadas al horno, con toques de vino blanco y alcaparras.', tiempo_preparacion_estimado: 20 },
  { categoria: 'Entradas Calientes', nombre: 'Ostiones parmesanos', precio: 18500, descripcion: 'Ostiones gratinados al horno, con toques de vino blanco y alcaparras.', tiempo_preparacion_estimado: 20 },
  { categoria: 'Entradas Calientes', nombre: 'Papas Colombinas', precio: 16800, descripcion: 'Papas rústicas cubiertas con salsa cheddar, carne mechada, dressing de la casa y cebollín fresco.', tiempo_preparacion_estimado: 15 },
  { categoria: 'Entradas Calientes', nombre: 'Colombinas veg.', precio: 16800, descripcion: 'Papas rústicas, con verduras salteadas, cebollín fresco, acompañada de salsa acuafaba de palmitos y mostaza.', tiempo_preparacion_estimado: 15 },
  { categoria: 'Entradas Calientes', nombre: 'Calugas de pescado', precio: 10900, descripcion: 'Trozos de Reineta rebozada, coleslaw, hojas verdes y salsa de la casa.', tiempo_preparacion_estimado: 15 },
  { categoria: 'Entradas Calientes', nombre: 'Calugas de coliflor (opción vegana)', precio: 10900, descripcion: 'Coliflor apanada, coleslaw, hojas verdes y salsa aquafaba de palmitos y mostaza.', tiempo_preparacion_estimado: 15 },

  // Tragos
  { categoria: 'Tragos', subcategoria: 'Sour', nombre: 'Nacional', precio: 5500, tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Sour', nombre: 'Peruano', precio: 5900, tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Sour', nombre: 'Amaretto', precio: 5500, tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Sour', nombre: 'A la Vainilla', precio: 6900, descripcion: '(Vodka vainilla, licor de naranja, limón)', tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Sour', nombre: 'Colombina', precio: 6900, descripcion: '(Chardonnay, naranja, syrup de lavanda)', tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Spritz', nombre: 'Aperol', precio: 6900, tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Spritz', nombre: 'Ramazzotti', precio: 6900, tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Spritz', nombre: 'Sauco', precio: 6900, tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Clásicos', nombre: 'Tom Collins', precio: 5900, descripcion: '(Con toques de marrasquino)', tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Clásicos', nombre: 'Negroni', precio: 6900, descripcion: '(Con hielo de café de la casa)', tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Clásicos', nombre: 'Margarita', precio: 6900, descripcion: '(Con sal de lima)', tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Clásicos', nombre: 'Martini', precio: 5900, descripcion: '(Espresso, dry, manhattan)', tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Clásicos', nombre: 'Mojito (sabores)', precio: 6900, tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Clásicos', nombre: 'Caipirinha sabores', precio: 5900, tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Clásicos', nombre: 'Kir royal', precio: 5500, descripcion: '(Espumante, cassis y marrasquino)', tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Clásicos', nombre: 'Moscow mule', precio: 6900, descripcion: '(Vodka, limón, syrup, ginger beer casera, hojas de menta)', tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Clásicos', nombre: 'London mule', precio: 6900, descripcion: '(Gin, limon, syrup, ginger beer casera, hojas de menta)', tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Clásicos', nombre: 'Paloma', precio: 5900, descripcion: '(Tequila, pomelo, naranja, soda)', tiempo_preparacion_estimado: 5 },
  { categoria: 'Tragos', subcategoria: 'Clásicos', nombre: 'Ruso Blanco', precio: 5900, descripcion: '(Vodka, licor de café, crema de leche)', tiempo_preparacion_estimado: 5 },

  // Desayunos
  { categoria: 'Desayunos', nombre: 'Clementina', precio: 8900, descripcion: 'Ciabatta, pesto, tomate asado, queso fresco, y jamón serrano. Jugo + te/café.', tiempo_preparacion_estimado: 10 },
  { categoria: 'Desayunos', nombre: 'Isolina', precio: 8900, descripcion: 'Ciabatta, pesto, tomate, queso de cabra y frutos secos. Jugo + te/café.', tiempo_preparacion_estimado: 10 },
  { categoria: 'Desayunos', nombre: 'Esmeraldina', precio: 8900, descripcion: 'Tostada de masa madre, palta y huevo pochado. Jugo + te/café.', tiempo_preparacion_estimado: 10 },
  { categoria: 'Desayunos', nombre: 'Alejandrina', precio: 8900, descripcion: 'Paila de huevos con tostadas (champiñón/ queso/ jamón). Jugo + te/café.', tiempo_preparacion_estimado: 10 },

  // Pastelería
  { categoria: 'Pastelería', nombre: 'Brownie vegano', precio: 2600, tiempo_preparacion_estimado: 3 },
  { categoria: 'Pastelería', nombre: 'Pie de limón', precio: 3800, tiempo_preparacion_estimado: 3 },
  { categoria: 'Pastelería', nombre: 'Kuchen del día', precio: 4200, tiempo_preparacion_estimado: 3 },
  { categoria: 'Pastelería', nombre: 'Tarta de ricotta', precio: 4500, tiempo_preparacion_estimado: 3 },
  { categoria: 'Pastelería', nombre: 'Torta Colombina', precio: 4700, tiempo_preparacion_estimado: 3 },
  { categoria: 'Pastelería', nombre: 'Torta del día', precio: 4700, tiempo_preparacion_estimado: 3 },
  { categoria: 'Pastelería', nombre: 'Cheesecake', precio: 4900, tiempo_preparacion_estimado: 3 },
  
  // Cafetería
  { categoria: 'Cafetería', nombre: 'Espresso', precio: 2800, tiempo_preparacion_estimado: 3 },
  { categoria: 'Cafetería', nombre: 'Espresso (variedades)', precio: 3000, descripcion: 'Lungo, ristretto, machiatto', tiempo_preparacion_estimado: 3 },
  { categoria: 'Cafetería', nombre: 'Espresso doble', precio: 3400, tiempo_preparacion_estimado: 3 },
  { categoria: 'Cafetería', nombre: 'Espresso Irlandés', precio: 4900, tiempo_preparacion_estimado: 5 },
  { categoria: 'Cafetería', nombre: 'Americano', precio: 3200, tiempo_preparacion_estimado: 3 },
  { categoria: 'Cafetería', nombre: 'Americano doble', precio: 3800, tiempo_preparacion_estimado: 3 },
  { categoria: 'Cafetería', nombre: 'Capuccino', precio: 3500, tiempo_preparacion_estimado: 4 },
  { categoria: 'Cafetería', nombre: 'Capuccino doble', precio: 4000, tiempo_preparacion_estimado: 4 },
  { categoria: 'Cafetería', nombre: 'Capuccino esencia', precio: 4200, tiempo_preparacion_estimado: 4 },
  { categoria: 'Cafetería', nombre: 'Latte', precio: 4000, tiempo_preparacion_estimado: 4 },
  { categoria: 'Cafetería', nombre: 'Latte esencia', precio: 4400, tiempo_preparacion_estimado: 4 },
  { categoria: 'Cafetería', nombre: 'Chai latte', precio: 4500, tiempo_preparacion_estimado: 4 },
  { categoria: 'Cafetería', nombre: 'Café viennes', precio: 4500, tiempo_preparacion_estimado: 4 },
  { categoria: 'Cafetería', nombre: 'Café helado', precio: 5300, tiempo_preparacion_estimado: 5 },
  { categoria: 'Cafetería', nombre: 'Chocolate caliente', precio: 4200, tiempo_preparacion_estimado: 4 },
  { categoria: 'Cafetería', nombre: 'Cold brew', precio: 4500, tiempo_preparacion_estimado: 3 },
  { categoria: 'Cafetería', nombre: 'Espresso tónica', precio: 4900, tiempo_preparacion_estimado: 5 },
  { categoria: 'Cafetería', nombre: 'Teteras Adagio 450 ml', precio: 4800, descripcion: 'Infusión de hierbas / negro / frutos del bosque', tiempo_preparacion_estimado: 5 },
  { categoria: 'Cafetería', nombre: 'Té tradicional', precio: 2500, tiempo_preparacion_estimado: 3 },

  // Bebidas
  { categoria: 'Bebidas', subcategoria: 'De la casa', nombre: 'Borgona (copa)', precio: 5900, tiempo_preparacion_estimado: 5 },
  { categoria: 'Bebidas', subcategoria: 'De la casa', nombre: 'Borgona (jarra)', precio: 12900, tiempo_preparacion_estimado: 7 },
  { categoria: 'Bebidas', subcategoria: 'De la casa', nombre: 'Sangría (copa)', precio: 5900, tiempo_preparacion_estimado: 5 },
  { categoria: 'Bebidas', subcategoria: 'De la casa', nombre: 'Sangría (jarra)', precio: 12900, tiempo_preparacion_estimado: 7 },
  { categoria: 'Bebidas', subcategoria: 'De la casa', nombre: 'Mojito fire', precio: 7900, descripcion: '(Jack fire, limón, menta y manzana, ginger beer)', tiempo_preparacion_estimado: 5 },
  { categoria: 'Bebidas', subcategoria: 'De la casa', nombre: 'Coctelería de autor', precio: 6900, descripcion: '(A la pinta del cantinero)', tiempo_preparacion_estimado: 6 },
  { categoria: 'Bebidas', subcategoria: 'Sin alcohol', nombre: 'La picante esa!', precio: 5500, descripcion: 'Te de frutos rojos, Mango, Syrup de canela, menta, toque picante.', tiempo_preparacion_estimado: 5 },
  { categoria: 'Bebidas', subcategoria: 'Sin alcohol', nombre: 'Mangaranga', precio: 5500, descripcion: 'Mango y jugo natural de naranja.', tiempo_preparacion_estimado: 5 },
  { categoria: 'Bebidas', subcategoria: 'Sin alcohol', nombre: 'Limonada', precio: 4500, tiempo_preparacion_estimado: 4 },
  { categoria: 'Bebidas', subcategoria: 'Sin alcohol', nombre: 'Limonada mix', precio: 4900, descripcion: 'Menta, jengibre, albahaca o Pepino.', tiempo_preparacion_estimado: 5 },
  { categoria: 'Bebidas', subcategoria: 'Sin alcohol', nombre: 'Jugos', precio: 3900, tiempo_preparacion_estimado: 3 },
  { categoria: 'Bebidas', subcategoria: 'Sin alcohol', nombre: 'Smoothy del día', precio: 4900, tiempo_preparacion_estimado: 5 },
  { categoria: 'Bebidas', subcategoria: 'Sin alcohol', nombre: 'Bebidas', precio: 2800, descripcion: 'Refrescos, sodas', tiempo_preparacion_estimado: 1 },
  { categoria: 'Bebidas', subcategoria: 'Sin alcohol', nombre: 'Agua mineral Solar', precio: 2800, descripcion: 'Con gas y sin gas', tiempo_preparacion_estimado: 1 },
  { categoria: 'Bebidas', subcategoria: 'Cervezas', nombre: 'Kunstmann Torobayo 500 cc.', precio: 5500, tiempo_preparacion_estimado: 2 },
  { categoria: 'Bebidas', subcategoria: 'Cervezas', nombre: 'Kunstmann Torobayo 330 cc.', precio: 5500, tiempo_preparacion_estimado: 2 },
  { categoria: 'Bebidas', subcategoria: 'Cervezas', nombre: 'Austral lager 330 cc.', precio: 4500, tiempo_preparacion_estimado: 2 },
  { categoria: 'Bebidas', subcategoria: 'Cervezas', nombre: 'Austral Calafate', precio: 4200, tiempo_preparacion_estimado: 2 },
  { categoria: 'Bebidas', subcategoria: 'Cervezas', nombre: 'Cerveza 0', precio: 3900, tiempo_preparacion_estimado: 2 },
  { categoria: 'Bebidas', subcategoria: 'Cervezas Artesanales', nombre: 'Barón (variedades)', precio: 4900, descripcion: 'Copper, Ipa, Porter, Belga', tiempo_preparacion_estimado: 2 },
  { categoria: 'Bebidas', subcategoria: 'Cervezas Artesanales', nombre: 'CODA Barrelhouse pre prohibition Lager', precio: 5900, tiempo_preparacion_estimado: 2 },
  { categoria: 'Bebidas', subcategoria: 'Cervezas Artesanales', nombre: 'CODA American Stout', precio: 5900, tiempo_preparacion_estimado: 2 },
  { categoria: 'Bebidas', subcategoria: 'Cervezas Artesanales', nombre: 'CODA Harmony APA', precio: 5900, tiempo_preparacion_estimado: 2 },
  { categoria: 'Bebidas', subcategoria: 'Cervezas', nombre: 'Michelada Tigre', precio: 2000, tiempo_preparacion_estimado: 4 },
  { categoria: 'Bebidas', subcategoria: 'Cervezas', nombre: 'Michelada', precio: 1000, tiempo_preparacion_estimado: 3 },
];

async function seedDatabase() {
  try {
    const count = await database.getQuery('SELECT COUNT(*) as count FROM productos');
    if (count.count > 0) {
      console.log('La base de datos de productos ya tiene datos. No se necesita sembrar.');
      return;
    }

    console.log('Sembrando la base de datos de productos...');
    
    const stmt = await database.db.prepare(
      `INSERT INTO productos (id, nombre, descripcion, precio, categoria, subcategoria, tiempo_preparacion_estimado, disponible) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );

    for (const producto of productos) {
      await stmt.run(
        uuidv4(),
        producto.nombre,
        producto.descripcion || null,
        producto.precio,
        producto.categoria,
        producto.subcategoria || null,
        producto.tiempo_preparacion_estimado,
        1 // disponible por defecto
      );
    }

    await stmt.finalize();
    console.log('Base de datos de productos sembrada exitosamente.');

  } catch (error) {
    console.error('Error al sembrar la base de datos:', error);
  }
}

module.exports = { seedDatabase };