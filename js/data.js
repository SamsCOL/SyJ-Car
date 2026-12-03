/* =====================================================================
 * data.js — Datos de ejemplo de la plataforma (mismo contenido que seed.sql)
 * ---------------------------------------------------------------------
 * Este archivo se carga en todas las páginas. La primera vez que se abre
 * el sitio, almacen.js copia estos datos a localStorage y desde ese
 * momento se trabaja con localStorage (los cambios persisten al recargar).
 *
 * Contraseña de TODAS las cuentas de prueba: Demo1234
 * (aquí solo se guarda la sal y el hash, nunca la contraseña en texto plano)
 * ===================================================================== */
'use strict';

const DATA = (() => {
  /** Fecha ISO de hace N días (equivale a now() - interval 'N days'). */
  const hace = (dias, horas = 0) =>
    new Date(Date.now() - dias * 86400000 - horas * 3600000).toISOString();

  // ---------- UBICACIÓN ----------
  const departamentos = [
    { id: 1, nombre: 'Amazonas', abreviatura: 'AM' },
    { id: 2, nombre: 'Antioquia', abreviatura: 'AN' },
    { id: 3, nombre: 'Arauca', abreviatura: 'AR' },
    { id: 4, nombre: 'Atlántico', abreviatura: 'AT' },
    { id: 5, nombre: 'Bogotá D.C.', abreviatura: 'BG' },
    { id: 6, nombre: 'Bolívar', abreviatura: 'BO' },
    { id: 7, nombre: 'Boyacá', abreviatura: 'BY' },
    { id: 8, nombre: 'Caldas', abreviatura: 'CL' },
    { id: 9, nombre: 'Caquetá', abreviatura: 'CQ' },
    { id: 10, nombre: 'Casanare', abreviatura: 'CS' },
    { id: 11, nombre: 'Cauca', abreviatura: 'CA' },
    { id: 12, nombre: 'Cesar', abreviatura: 'CE' },
    { id: 13, nombre: 'Chocó', abreviatura: 'CH' },
    { id: 14, nombre: 'Córdoba', abreviatura: 'CO' },
    { id: 15, nombre: 'Cundinamarca', abreviatura: 'CU' },
    { id: 16, nombre: 'Guainía', abreviatura: 'GN' },
    { id: 17, nombre: 'Guaviare', abreviatura: 'GV' },
    { id: 18, nombre: 'Huila', abreviatura: 'HU' },
    { id: 19, nombre: 'La Guajira', abreviatura: 'LG' },
    { id: 20, nombre: 'Magdalena', abreviatura: 'MA' },
    { id: 21, nombre: 'Meta', abreviatura: 'ME' },
    { id: 22, nombre: 'Nariño', abreviatura: 'NA' },
    { id: 23, nombre: 'Norte de Santander', abreviatura: 'NS' },
    { id: 24, nombre: 'Putumayo', abreviatura: 'PU' },
    { id: 25, nombre: 'Quindío', abreviatura: 'QU' },
    { id: 26, nombre: 'Risaralda', abreviatura: 'RI' },
    { id: 27, nombre: 'San Andrés y Providencia', abreviatura: 'SA' },
    { id: 28, nombre: 'Santander', abreviatura: 'ST' },
    { id: 29, nombre: 'Sucre', abreviatura: 'SU' },
    { id: 30, nombre: 'Tolima', abreviatura: 'TO' },
    { id: 31, nombre: 'Valle del Cauca', abreviatura: 'VC' },
    { id: 32, nombre: 'Vaupés', abreviatura: 'VP' },
    { id: 33, nombre: 'Vichada', abreviatura: 'VI' }
  ];

  // Municipios (muestra; en producción cargar el listado completo del DANE)
  const municipios = [
    [1, 1, 'Leticia'], [2, 2, 'Medellín'], [3, 3, 'Arauca'], [4, 4, 'Barranquilla'],
    [5, 5, 'Bogotá D.C.'], [6, 6, 'Cartagena de Indias'], [7, 7, 'Tunja'], [8, 8, 'Manizales'],
    [9, 9, 'Florencia'], [10, 10, 'Yopal'], [11, 11, 'Popayán'], [12, 12, 'Valledupar'],
    [13, 13, 'Quibdó'], [14, 14, 'Montería'], [15, 15, 'Soacha'], [16, 16, 'Inírida'],
    [17, 17, 'San José del Guaviare'], [18, 18, 'Neiva'], [19, 19, 'Riohacha'],
    [20, 20, 'Santa Marta'], [21, 21, 'Villavicencio'], [22, 22, 'Pasto'], [23, 23, 'Cúcuta'],
    [24, 24, 'Mocoa'], [25, 25, 'Armenia'], [26, 26, 'Pereira'], [27, 27, 'San Andrés'],
    [28, 28, 'Bucaramanga'], [29, 29, 'Sincelejo'], [30, 30, 'Ibagué'], [31, 31, 'Cali'],
    [32, 32, 'Mitú'], [33, 33, 'Puerto Carreño'], [34, 23, 'Ocaña'], [35, 23, 'Pamplona'],
    [36, 23, 'Villa del Rosario'], [37, 23, 'Los Patios'], [38, 28, 'Floridablanca'],
    [39, 28, 'Girón'], [40, 28, 'Piedecuesta'], [41, 28, 'San Gil'], [42, 2, 'Envigado'],
    [43, 2, 'Bello'], [44, 2, 'Rionegro'], [45, 31, 'Palmira'], [46, 31, 'Buenaventura'],
    [47, 4, 'Soledad'], [48, 15, 'Chía'], [49, 15, 'Girardot'], [50, 26, 'Dosquebradas']
  ].map(([id, idDepartamento, nombre]) => ({ id, idDepartamento, nombre }));

  // ---------- CATÁLOGOS DE VEHÍCULOS ----------
  const categorias = [
    { id: 1, nombre: 'Moto' }, { id: 2, nombre: 'Carro' },
    { id: 3, nombre: 'Camioneta' }, { id: 4, nombre: 'Furgón' }
  ];

  const tipos = [
    [1, 2, 'Sedán'], [2, 2, 'Hatchback'], [3, 2, 'Coupé'], [4, 2, 'Convertible'],
    [5, 2, 'Station Wagon'], [6, 2, 'Monovolumen'], [7, 3, 'SUV'], [8, 3, 'Pick Up'],
    [9, 3, 'Crossover'], [10, 3, 'Todoterreno 4x4'], [11, 4, 'Furgón cerrado'],
    [12, 4, 'Van de carga'], [13, 4, 'Furgón refrigerado'], [14, 4, 'Microbús']
  ].map(([id, idCategoria, nombre]) => ({ id, idCategoria, nombre }));

  const marcas = [
    [1, 'Chevrolet'], [2, 'Renault'], [3, 'Mazda'], [4, 'Toyota'], [5, 'Kia'], [6, 'Hyundai'],
    [7, 'Nissan'], [8, 'Ford'], [9, 'Volkswagen'], [10, 'Suzuki'], [11, 'Yamaha'], [12, 'Honda'],
    [13, 'Bajaj'], [14, 'AKT'], [15, 'Hino'], [16, 'Foton']
  ].map(([id, nombre]) => ({ id, nombre }));

  const marcaCategoria = [
    [1, 2], [1, 3], [1, 4], [2, 2], [2, 3], [2, 4], [3, 2], [3, 3], [4, 2], [4, 3], [5, 2], [5, 3],
    [6, 2], [6, 3], [6, 4], [7, 2], [7, 3], [8, 3], [9, 2], [10, 2], [11, 1], [12, 1], [13, 1], [14, 1],
    [15, 4], [16, 4]
  ].map(([idMarca, idCategoria]) => ({ idMarca, idCategoria }));

  const modelos = [
    [1, 1, 'Spark GT'], [2, 1, 'Onix'], [3, 1, 'Tracker'], [4, 1, 'D-Max'], [5, 2, 'Logan'],
    [6, 2, 'Duster'], [7, 2, 'Sandero'], [8, 3, 'Mazda 3'], [9, 3, 'CX-30'], [10, 4, 'Hilux'],
    [11, 4, 'Corolla'], [12, 4, 'Fortuner'], [13, 5, 'Picanto'], [14, 5, 'Sportage'],
    [15, 6, 'Tucson'], [16, 6, 'H100'], [17, 7, 'Frontier'], [18, 7, 'Versa'], [19, 8, 'Ranger'],
    [20, 9, 'Golf'], [21, 10, 'Swift'], [22, 11, 'FZ 150'], [23, 11, 'MT-03'], [24, 12, 'CB 190R'],
    [25, 13, 'Pulsar NS200'], [26, 14, 'NKD 125'], [27, 16, 'Toano'], [28, 15, 'Hino 300'],
    [29, 2, 'Kangoo'], [30, 1, 'N300 Cargo']
  ].map(([id, idMarca, nombre]) => ({ id, idMarca, nombre }));

  // ---------- USUARIOS ----------
  // Los códigos son los que asigna el trigger en el orden de inserción del seed.
  // [código, 1.er nombre, 2.º nombre, 1.er apellido, 2.º apellido, correo, teléfono,
  //  departamento, municipio, sal, hash(Demo1234)]
  const usuarios = [
    ['NS-0', 'Carlos', 'Andrés', 'Rojas', 'Pérez', 'carlos.rojas@example.com', '3105551201', 23, 23,
      '688ed6453ddf33c9', 'f6244435de70de49eb70c8d60c0709d2c7df8e82d877cd8cb1ffc8fdd76b826c'],
    ['NS-1', 'María', 'Fernanda', 'Castro', 'Díaz', 'maria.castro@example.com', '3125551202', 23, 34,
      '0bc2bccb5061b8bb', '7a8b1674509ab7c9b1ce300f86573def1b6d2147abfa413402de6c62b1593de3'],
    ['ST-0', 'Luis', 'Eduardo', 'Vargas', null, 'luis.vargas@example.com', '3175551203', 28, 28,
      '8e96386a95a9aeea', '00c4a615a1a5d69ae9b2851691f89b4713f8217ceb359db4ef4105a4c6ebadf3'],
    ['ST-1', 'Ana', 'Sofía', 'Mendoza', 'Ruiz', 'ana.mendoza@example.com', '3185551204', 28, 38,
      '8ae7aff94ea73e1a', 'fe351eed35dda1b404a36efcb48bfef362e360d6bf8dcc0ab948fbe1bec6c1b8'],
    ['BG-0', 'Jorge', 'Iván', 'Torres', 'Gómez', 'jorge.torres@example.com', '3005551205', 5, 5,
      'fd5bf57f33366740', 'd4587e60a089f7b4df2cf9cc3c9195910094fcabc89aba2d33af509be4686298'],
    ['AN-0', 'Laura', null, 'Ríos', 'Montoya', 'laura.rios@example.com', '3015551206', 2, 2,
      '6d95002e24ba739f', 'a6def1a9e9cf4b7d0f5e593e28e8498bd473f089be461840fc07f0bf4ca9d170'],
    ['VC-0', 'Andrés', 'Felipe', 'Cardona', 'Ospina', 'andres.cardona@example.com', '3205551207', 31, 31,
      'df8345ef128c0a7e', '793ad42c2a4df1e8622ab416c4b5f45231e20df66f0573fc5f632b2588c9a822'],
    ['NS-2', 'Diana', 'Carolina', 'Suárez', 'Mora', 'diana.suarez@example.com', '3115551208', 23, 36,
      '9c0107a4cf3147a2', '605aa44d8b5041e86758fea40989cea36410ec8859bcee00d7b071ffa83ab25b'],
    ['BG-1', 'Camilo', 'Esteban', 'Ortiz', null, 'camilo.ortiz@example.com', '3135551209', 5, 5,
      '9cab4772e45627ec', '2493aee6dfe9a6977a0210ad8283b3486db44f87c4dc50a53e92a2571b1f921e'],
    ['AT-0', 'Sandra', 'Milena', 'Peña', 'Lozano', 'sandra.pena@example.com', '3145551210', 4, 4,
      '07063f8f98ca7881', '8e8fc8a3f486bc8b595d45208ced9930fa68209c1fda172fbfb81b71f1bfa054'],
    ['NS-3', 'Ricardo', 'Alonso', 'Duarte', 'Becerra', 'ricardo.duarte@example.com', '3165551211', 23, 35,
      '1eb152a0fbaabe41', '42fd3674817f7d2d2b2884fc016aeaf7e0dcb0bdec588f10ef7ac294dce9d2a5'],
    ['ST-2', 'Paula', 'Andrea', 'Jaramillo', null, 'paula.jaramillo@example.com', '3215551212', 28, 41,
      '0ad51723b0acafa2', 'b46e921b2068a0689cf8485c46e910612cf038dcec6e10cb814ee88d1b39ce0b'],
    ['AN-1', 'Felipe', null, 'Hernández', 'Zapata', 'felipe.hernandez@example.com', '3225551213', 2, 42,
      '1a30e49df915b2b1', '32c7488d23a447c0901ced4aca8f6f8c1ca82905b1b38a968d5850e4d8b32e3c'],
    ['RI-0', 'Natalia', 'Isabel', 'Giraldo', 'Arias', 'natalia.giraldo@example.com', '3195551214', 26, 26,
      'debeb567120bca01', '0b77c1c598e552994976850aed5156fda14180fa31bcb898413e09bfec46a0e4']
  ].map(([codigo, primerNombre, segundoNombre, primerApellido, segundoApellido, correo, telefono,
    idDepartamento, idMunicipio, sal, contrasenaHash], i) => ({
    codigo, primerNombre, segundoNombre, primerApellido, segundoApellido, correo, telefono,
    idDepartamento, idMunicipio, sal, contrasenaHash,
    correoVerificado: true, estado: 'activo',
    fechaRegistro: hace(60 - i), fechaActualizacion: hace(60 - i)
  }));

  // ---------- PUBLICACIONES ----------
  // [id, vendedor, categoría, tipo, modelo, año, cc, placa, precio, km, color,
  //  combustible, transmisión, condición, descripción, departamento, municipio, estado]
  const vehiculos = [
    [1, 'NS-0', 2, 1, 5, 2019, 1600, 'GHT215', 38500000, 62000, 'Gris', 'Gasolina', 'Manual', 'usado',
      'Único dueño, mantenimiento al día en concesionario.', 23, 23, 'publicado'],
    [2, 'NS-1', 2, 2, 1, 2017, 1200, 'JKL482', 21900000, 85000, 'Rojo', 'Gasolina', 'Manual', 'usado',
      'Económico y ágil para ciudad, llantas nuevas.', 23, 34, 'publicado'],
    [3, 'ST-0', 2, 1, 8, 2021, 2000, 'NPR731', 68000000, 41000, 'Blanco', 'Gasolina', 'Automática', 'usado',
      'Full equipo, sensores de parqueo y cámara de reversa.', 28, 28, 'publicado'],
    [4, 'ST-1', 3, 7, 14, 2020, 2000, 'KMS604', 89500000, 55000, 'Negro', 'Gasolina', 'Automática', 'usado',
      'SUV 5 puestos, techo panorámico, papeles al día.', 28, 38, 'publicado'],
    [5, 'BG-0', 3, 8, 10, 2022, 2800, 'LTV918', 175000000, 28000, 'Blanco', 'Diésel', 'Automática', 'usado',
      'Doble cabina 4x4, ideal para trabajo y campo.', 5, 5, 'publicado'],
    [6, 'AN-0', 2, 2, 2, 2022, 1200, 'MRD359', 52000000, 24000, 'Azul', 'Gasolina', 'Manual', 'usado',
      'Como nuevo, garantía de fábrica vigente.', 2, 2, 'publicado'],
    [7, 'VC-0', 3, 7, 15, 2019, 2000, 'IQZ770', 79000000, 72000, 'Plata', 'Gasolina', 'Automática', 'usado',
      'Excelente estado, revisión técnica reciente.', 31, 31, 'publicado'],
    [8, 'NS-2', 1, null, 22, 2021, 150, 'QLB45D', 9800000, 18000, 'Negro', 'Gasolina', null, 'usado',
      'Moto deportiva, traspaso inmediato.', 23, 36, 'publicado'],
    [9, 'BG-1', 2, 1, 11, 2023, 1800, 'NHD562', 118000000, 12000, 'Gris', 'Híbrido', 'Automática', 'usado',
      'Híbrido de bajo consumo, garantía vigente.', 5, 5, 'publicado'],
    [10, 'AT-0', 3, 8, 17, 2018, 2500, 'HKP203', 98000000, 96000, 'Gris', 'Diésel', 'Manual', 'usado',
      'Doble cabina, motor en perfecto estado.', 4, 4, 'publicado'],
    [11, 'NS-3', 3, 10, 12, 2017, 2700, 'GLM846', 112000000, 110000, 'Blanco', 'Gasolina', 'Automática', 'usado',
      '4x4 de 7 puestos, mantenimiento al día.', 23, 35, 'publicado'],
    [12, 'ST-2', 1, null, 24, 2022, 184, 'HDR27E', 11500000, 9000, 'Rojo', 'Gasolina', null, 'usado',
      'Poco uso, siempre guardada en garaje.', 28, 41, 'publicado'],
    [13, 'AN-1', 2, 2, 13, 2020, 1200, 'LAC391', 36500000, 47000, 'Blanco', 'Gasolina', 'Automática', 'usado',
      'Ideal para ciudad, pantalla táctil y aire acondicionado.', 2, 42, 'publicado'],
    [14, 'RI-0', 4, 11, 30, 2018, 1200, 'TTH420', 34000000, 120000, 'Blanco', 'Gasolina', 'Manual', 'usado',
      'Furgón cerrado de carga, papeles al día.', 26, 26, 'publicado'],
    [15, 'NS-0', 1, null, 25, 2020, 200, 'TRN88B', 8500000, 26000, 'Azul', 'Gasolina', null, 'usado',
      'Moto de 200 cc lista para traspaso.', 23, 23, 'publicado'],
    [16, 'BG-1', 2, 2, 20, 2016, 1400, 'FSB119', 45000000, 78000, 'Negro', 'Gasolina', 'Automática', 'usado',
      'Ejemplo de publicación ya vendida.', 15, 48, 'vendido'],
    [17, 'NS-1', 3, 9, 9, 2022, 2000, 'PQW345', 98000000, 19000, 'Rojo', 'Gasolina', 'Automática', 'usado',
      'Crossover full equipo, un solo dueño.', 23, 23, 'publicado'],
    [18, 'NS-3', 2, 2, 7, 2015, 1600, 'DRV660', 24500000, 98000, 'Blanco', 'Gasolina', 'Manual', 'usado',
      'Ejemplo de publicación pausada por el dueño.', 23, 35, 'pausado']
  ].map(([id, codigoUsuario, idCategoria, idTipo, idModelo, anio, cilindraje, placa, precio, kilometraje,
    color, combustible, transmision, condicion, descripcion, idDepartamento, idMunicipio, estado]) => ({
    id, codigoUsuario, idCategoria, idTipo, idModelo, anio, cilindraje, placa, precio, kilometraje,
    color, combustible, transmision, condicion, descripcion, idDepartamento, idMunicipio, estado,
    // Fechas escalonadas para que el orden «Más recientes» sea visible
    fechaPublicacion: hace(19 - id), fechaActualizacion: hace(19 - id)
  }));

  // 4 fotos por vehículo (la 1.ª es la principal), igual que el seed.sql.
  // Fotos reales de cada modelo tomadas de Wikimedia Commons (licencias libres).
  // [vehículo, orden, archivo en Commons, autor, licencia]
  const commons = archivo =>
    'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(archivo.replace(/ /g, '_')) + '?width=960';
  const fotos = [
    [1, 1, "Renault Logan AE 2415 IO.jpg", "VKras", "CC BY-SA 4.0"],
    [1, 2, "Moscow, Renault Logan II Stepway silver, Oct 2025 02.jpg", "Retired electrician", "CC0"],
    [1, 3, "2020 Renault Logan Stepway front.jpg", "Throwawayacc222", "CC0"],
    [1, 4, "2020 Renault Logan Stepway rear.jpg", "Throwawayacc222", "CC0"],
    [2, 1, "Chevrolet Spark GT 1.2 LS 2018.jpg", "RL GNZLZ from Chile", "CC BY-SA 2.0"],
    [2, 2, "Chevrolet Spark GT 1.2 LT 2018 (41746294731).jpg", "RL GNZLZ from Chile", "CC BY-SA 2.0"],
    [2, 3, "Chevrolet Spark GT LS 2020.jpg", "RL GNZLZ", "CC BY-SA 2.0"],
    [2, 4, "Chevrolet Spark GT Effect 2015 (30230704357).jpg", "RL GNZLZ from Chile", "CC BY-SA 2.0"],
    [3, 1, "Mazda 3 Sedan 2.0 S 2020.jpg", "RL GNZLZ", "CC BY-SA 4.0"],
    [3, 2, "MAZDA3 SEDAN (BP) China.jpg", "Dinkun Chen", "CC BY-SA 4.0"],
    [3, 3, "MAZDA3 SEDAN (BP) China (4).jpg", "Dinkun Chen", "CC BY-SA 4.0"],
    [3, 4, "Mazda 3 Sedan (51243391850).jpg", "crash71100", "CC0"],
    [4, 1, "0 Kia Sportage (QL) 1.jpg", "Benespit", "CC BY-SA 4.0"],
    [4, 2, "0 Kia Sportage (QL) 2.jpg", "Benespit", "CC BY-SA 4.0"],
    [4, 3, "Kia Sportage (QL) Washington DC Metro Area, USA.jpg", "OWS Photography", "CC BY 4.0"],
    [4, 4, "KIA SPORTAGE (KIA KX5) (QL) China.jpg", "Dinkun Chen", "CC BY-SA 4.0"],
    [5, 1, "2021 Toyota Hilux Revo GR Sport Double-Cab 2.8 4x4.jpg", "Chanokchon", "CC BY-SA 4.0"],
    [5, 2, "Toyota Hilux Double Cab 2.4 AWD (2021) (52180166719).jpg", "Charles from Port Chester, New York", "CC BY 2.0"],
    [5, 3, "2021 Toyota Hilux Revo Z-Edition Double-Cab 2.4 Mid.jpg", "Chanokchon", "CC BY-SA 4.0"],
    [5, 4, "2021 Toyota Hilux Revo Prerunner Double-Cab 2.4 Mid.jpg", "Chanokchon", "CC BY-SA 4.0"],
    [6, 1, "2022 Chevrolet Onix 1.2 LT hatchback.jpg", "Just a Man", "CC BY 4.0"],
    [6, 2, "2022 Chevrolet Onix 1.2.jpg", "Maxi-Napo-99", "CC BY 4.0"],
    [6, 3, "2022 Chevrolet Onix RS 1.0 Turbo.jpg", "Just a Man", "CC BY 4.0"],
    [6, 4, "2022 Chevrolet Onix Turbo LTZ (Chile) front view.jpg", "RL GNZLZ", "CC BY-SA 2.0"],
    [7, 1, "HYUNDAI TUCSON (TL) China.jpg", "Dinkun Chen", "CC BY-SA 4.0"],
    [7, 2, "Hyundai Tucson TL Wien 26 July 2020 JM.jpg", "Johannes Maximilian", "CC BY-SA 4.0"],
    [7, 3, "HYUNDAI TUCSON (TL) China (16).jpg", "Dinkun Chen", "CC BY-SA 4.0"],
    [7, 4, "HYUNDAI TUCSON (TL) China (21).jpg", "Dinkun Chen", "CC BY-SA 4.0"],
    [8, 1, "Yamaha FZ16.jpg", "Rikita", "CC BY-SA 3.0"],
    [8, 2, "Yamaha FZ 16 Midship (12422843463).jpg", "order_242 from Chile", "CC BY-SA 2.0"],
    [8, 3, "Yamaha FZS.jpg", "Ganesh Mohan T", "CC BY-SA 4.0"],
    [8, 4, "YAMAHA FZ-S.jpg", "Praveen120", "CC BY-SA 3.0"],
    [9, 1, "Toyota Corolla Hybrid Sedan, GIMS 2019, Le Grand-Saconnex (GIMS1338).jpg", "Matti Blume", "CC BY-SA 4.0"],
    [9, 2, "Toyota Corolla sedan E210 hydrid.jpg", "Mateusmatsuda", "CC BY 4.0"],
    [9, 3, "Toyota Corolla E210 sedan hybrid rear.jpg", "Mateusmatsuda", "CC BY 4.0"],
    [9, 4, "TOYOTA COROLLA SEDAN HYBRID (E210) China.jpg", "Dinkun Chen", "CC BY-SA 4.0"],
    [10, 1, "Nissan NP300 Frontier -- Front.jpg", "Bull-Doser", "Public domain"],
    [10, 2, "2021 Nissan NP300 Frontier Crew Cab.jpg", "Bull-Doser", "Public domain"],
    [10, 3, "2018 Nissan Navara N-Guard DCi Automatic 2.3 Front.jpg", "Vauxford", "CC BY-SA 4.0"],
    [10, 4, "2017 Nissan Navara Tekna DCi 2.3 Front.jpg", "Vauxford", "CC BY-SA 4.0"],
    [11, 1, "Toyota Fortuner, Cape Town (P1060077).jpg", "Matti Blume", "CC BY-SA 4.0"],
    [11, 2, "TOYOTA FORTUNER (AN150,AN160) China.jpg", "Dinkun Chen", "CC BY-SA 4.0"],
    [11, 3, "Toyota Fortuner in Milnerton, Cape Town.jpg", "Husskeyy", "CC BY-SA 4.0"],
    [11, 4, "2015 Toyota Fortuner (New Zealand).jpg", "NZ Car Freak", "CC BY-SA 4.0"],
    [12, 1, "Honda CB 190R Repsol.jpg", "RL GNZLZ", "CC BY-SA 2.0"],
    [12, 2, "Honda CB 190R Repsol.jpg", "RL GNZLZ", "CC BY-SA 2.0"],
    [12, 3, "Honda CB 190R Repsol.jpg", "RL GNZLZ", "CC BY-SA 2.0"],
    [12, 4, "Honda CB 190R Repsol.jpg", "RL GNZLZ", "CC BY-SA 2.0"],
    [13, 1, "Kia Picanto (JA; 2017).jpg", "Jakub CA", "CC BY 4.0"],
    [13, 2, "2017 Kia Picanto GT-Line S 1.2 Front.jpg", "Vauxford", "CC BY-SA 4.0"],
    [13, 3, "2017 Kia Picanto GT-Line S 1.2 Rear.jpg", "Vauxford", "CC BY-SA 4.0"],
    [13, 4, "2024 Kia Picanto (JA) Rutesheimer Autoschau 2025 DSC 9198.jpg", "Alexander Migl", "CC BY-SA 4.0"],
    [14, 1, "Wuling Rongguang China 2012-04-15.jpg", "Navigator84", "CC BY-SA 3.0"],
    [14, 2, "Wuling Rongguang Shishi 01 2022-06-20.jpg", "JamesYoung8167", "CC BY-SA 4.0"],
    [14, 3, "Wuling Rongguang Extended Version (front).jpg", "User3204", "CC BY-SA 4.0"],
    [14, 4, "Wuling Rongguang Extended Version (rear).jpg", "User3204", "CC BY-SA 4.0"],
    [15, 1, "Moscow, Bajaj Pulsar NS200 red, Oct 2026 01.jpg", "Retired electrician", "CC0"],
    [15, 2, "Bajaj Pulsar 200 NS.jpg", "25 Cents FC", "CC BY-SA 3.0"],
    [15, 3, "Bj Pulsar NS 200.jpg", "EEIM", "CC BY-SA 4.0"],
    [15, 4, "Black Bajaj Pulsar 200.jpg", "Kiran from India", "CC BY 2.0"],
    [16, 1, "Volkswagen Golf VII Shishi 02 2022-09-06.jpg", "JamesYoung8167", "CC BY-SA 4.0"],
    [16, 2, "Volkswagen Golf VII Shishi 01 2022-09-06.jpg", "JamesYoung8167", "CC BY-SA 4.0"],
    [16, 3, "Volkswagen Golf VII Sanming 01 2022-08-05.jpg", "JamesYoung8167", "CC BY-SA 4.0"],
    [16, 4, "Volkswagen Golf VII GTI (KW P 36).jpg", "Midnight Runner", "CC BY-SA 4.0"],
    [17, 1, "MAZDA CX-30 China.jpg", "Dinkun Chen", "CC BY-SA 4.0"],
    [17, 2, "Mazda CX-30 XD AWD rear.jpg", "TTTNIS", "CC0"],
    [17, 3, "Mazda CX-30 Washington DC Metro Area, USA.jpg", "OWS Photography", "CC BY 4.0"],
    [17, 4, "MAZDA CX-30 China (2).jpg", "Dinkun Chen", "CC BY-SA 4.0"],
    [18, 1, "Russian Renault Sandero (front).jpg", "Self-Proclaimed-Car-Enthusiast", "CC BY-SA 4.0"],
    [18, 2, "Russian Renault Sandero (rear).jpg", "Self-Proclaimed-Car-Enthusiast", "CC BY-SA 4.0"],
    [18, 3, "Renault Sandero, Cuba.jpg", "Raf24~commonswiki", "CC BY-SA 4.0"],
    [18, 4, "2018 Renault Sandero 1.6 Expression.jpg", "Maxi-Napo-99", "CC BY 4.0"]
  ].map(([idVehiculo, orden, archivo, autor, licencia], i) => ({
    id: i + 1,
    idVehiculo,
    url: commons(archivo),
    orden,
    esPrincipal: orden === 1,
    credito: { autor, licencia, fuente: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(archivo.replace(/ /g, '_')) }
  }));

  // ---------- CONTACTO ENTRE USUARIOS ----------
  const conversaciones = [
    { id: 1, idVehiculo: 1, codigoComprador: 'ST-0', fechaInicio: hace(3, 2) },
    { id: 2, idVehiculo: 3, codigoComprador: 'NS-1', fechaInicio: hace(2, 2) },
    { id: 3, idVehiculo: 5, codigoComprador: 'AN-0', fechaInicio: hace(4, 2) },
    { id: 4, idVehiculo: 9, codigoComprador: 'NS-3', fechaInicio: hace(1, 2) }
  ];

  const mensajes = [
    [1, 'ST-0', 'Hola Carlos, ¿el Logan sigue disponible? ¿Aceptas permuta?', true, hace(3, 1)],
    [1, 'NS-0', 'Hola Luis, sí está disponible. Por ahora solo venta de contado.', true, hace(3)],
    [1, 'ST-0', 'Perfecto, ¿puedo verlo este sábado en Cúcuta?', false, hace(2)],
    [2, 'NS-1', 'Buenas tardes, ¿cuál es el último precio del Mazda 3?', true, hace(2)],
    [2, 'ST-0', 'Buenas, el precio es negociable hasta $66.000.000.', false, hace(1)],
    [3, 'AN-0', 'Hola, ¿la Hilux tiene historial de mantenimientos?', true, hace(4, 1)],
    [3, 'BG-0', 'Sí, todos en concesionario. Te envío las facturas.', true, hace(4)],
    [4, 'NS-3', '¿El Corolla híbrido todavía tiene garantía?', false, hace(1)]
  ].map(([idConversacion, codigoRemitente, contenido, leido, fechaEnvio], i) => ({
    id: i + 1, idConversacion, codigoRemitente, contenido, leido, fechaEnvio
  }));

  const favoritos = [
    ['ST-0', 5], ['ST-0', 9], ['NS-1', 3], ['AN-0', 5], ['NS-3', 9], ['RI-0', 2], ['BG-0', 4]
  ].map(([codigoUsuario, idVehiculo]) => ({ codigoUsuario, idVehiculo, fecha: hace(1) }));

  const reportes = [
    { id: 1, idVehiculo: 2, codigoUsuario: 'BG-0', motivo: 'Las fotos parecen de otro vehículo',
      fecha: hace(1), estado: 'pendiente' }
  ];

  // Secuencias por departamento: parten del mayor número existente (sección 10.4).
  // Un nuevo usuario de Norte de Santander recibe NS-4; uno de Santander, ST-3.
  const secuencias = { NS: 3, ST: 2, BG: 1, AN: 1, VC: 0, AT: 0, RI: 0 };

  // Administrador (RF-15, opcional). No es un usuario de la tabla «usuario»:
  // solo existe en el front-end para revisar reportes. Contraseña: Demo1234.
  const administradores = [
    { correo: 'admin@syjcar.co', nombre: 'Administrador',
      sal: '8b886f98833c7b95',
      contrasenaHash: '48269ae6a2fcaa4b6a550c99446f4368d70ee1decc85804c0eed9a48702db95f' }
  ];

  return Object.freeze({
    departamentos, municipios, categorias, tipos, marcas, marcaCategoria, modelos,
    usuarios, vehiculos, fotos, conversaciones, mensajes, favoritos, reportes,
    secuencias, administradores
  });
})();
