-- =====================================================================
--  seed.sql  |  Datos de ejemplo (ejecutar DESPUÉS de schema.sql)
--  Contraseña de TODOS los usuarios de prueba:  Demo1234
-- =====================================================================

INSERT INTO departamento (id_departamento, nombre, abreviatura) VALUES
(1,'Amazonas','AM'), (2,'Antioquia','AN'), (3,'Arauca','AR'), (4,'Atlántico','AT'),
(5,'Bogotá D.C.','BG'), (6,'Bolívar','BO'), (7,'Boyacá','BY'), (8,'Caldas','CL'),
(9,'Caquetá','CQ'), (10,'Casanare','CS'), (11,'Cauca','CA'), (12,'Cesar','CE'),
(13,'Chocó','CH'), (14,'Córdoba','CO'), (15,'Cundinamarca','CU'), (16,'Guainía','GN'),
(17,'Guaviare','GV'), (18,'Huila','HU'), (19,'La Guajira','LG'), (20,'Magdalena','MA'),
(21,'Meta','ME'), (22,'Nariño','NA'), (23,'Norte de Santander','NS'),
(24,'Putumayo','PU'), (25,'Quindío','QU'), (26,'Risaralda','RI'),
(27,'San Andrés y Providencia','SA'), (28,'Santander','ST'), (29,'Sucre','SU'),
(30,'Tolima','TO'), (31,'Valle del Cauca','VC'), (32,'Vaupés','VP'), (33,'Vichada','VI');

INSERT INTO secuencia_usuario (id_departamento, ultimo_numero)
SELECT id_departamento, -1 FROM departamento;

-- Municipios (muestra; en producción cargar el listado completo del DANE)
INSERT INTO municipio (id_municipio, id_departamento, nombre) VALUES
(1,1,'Leticia'), (2,2,'Medellín'), (3,3,'Arauca'), (4,4,'Barranquilla'),
(5,5,'Bogotá D.C.'), (6,6,'Cartagena de Indias'), (7,7,'Tunja'), (8,8,'Manizales'),
(9,9,'Florencia'), (10,10,'Yopal'), (11,11,'Popayán'), (12,12,'Valledupar'),
(13,13,'Quibdó'), (14,14,'Montería'), (15,15,'Soacha'), (16,16,'Inírida'),
(17,17,'San José del Guaviare'), (18,18,'Neiva'), (19,19,'Riohacha'),
(20,20,'Santa Marta'), (21,21,'Villavicencio'), (22,22,'Pasto'), (23,23,'Cúcuta'),
(24,24,'Mocoa'), (25,25,'Armenia'), (26,26,'Pereira'), (27,27,'San Andrés'),
(28,28,'Bucaramanga'), (29,29,'Sincelejo'), (30,30,'Ibagué'), (31,31,'Cali'),
(32,32,'Mitú'), (33,33,'Puerto Carreño'), (34,23,'Ocaña'), (35,23,'Pamplona'),
(36,23,'Villa del Rosario'), (37,23,'Los Patios'), (38,28,'Floridablanca'),
(39,28,'Girón'), (40,28,'Piedecuesta'), (41,28,'San Gil'), (42,2,'Envigado'),
(43,2,'Bello'), (44,2,'Rionegro'), (45,31,'Palmira'), (46,31,'Buenaventura'),
(47,4,'Soledad'), (48,15,'Chía'), (49,15,'Girardot'), (50,26,'Dosquebradas');

INSERT INTO categoria_vehiculo (id_categoria, nombre) VALUES
(1,'Moto'), (2,'Carro'), (3,'Camioneta'), (4,'Furgón');

INSERT INTO tipo_carroceria (id_tipo, id_categoria, nombre) VALUES
(1,2,'Sedán'), (2,2,'Hatchback'), (3,2,'Coupé'), (4,2,'Convertible'),
(5,2,'Station Wagon'), (6,2,'Monovolumen'), (7,3,'SUV'), (8,3,'Pick Up'),
(9,3,'Crossover'), (10,3,'Todoterreno 4x4'), (11,4,'Furgón cerrado'),
(12,4,'Van de carga'), (13,4,'Furgón refrigerado'), (14,4,'Microbús');

INSERT INTO marca (id_marca, nombre) VALUES
(1,'Chevrolet'), (2,'Renault'), (3,'Mazda'), (4,'Toyota'), (5,'Kia'), (6,'Hyundai'),
(7,'Nissan'), (8,'Ford'), (9,'Volkswagen'), (10,'Suzuki'), (11,'Yamaha'), (12,'Honda'),
(13,'Bajaj'), (14,'AKT'), (15,'Hino'), (16,'Foton');

INSERT INTO marca_categoria (id_marca, id_categoria) VALUES
(1,2), (1,3), (1,4), (2,2), (2,3), (2,4), (3,2), (3,3), (4,2), (4,3), (5,2), (5,3),
(6,2), (6,3), (6,4), (7,2), (7,3), (8,3), (9,2), (10,2), (11,1), (12,1), (13,1), (14,1),
(15,4), (16,4);

INSERT INTO modelo (id_modelo, id_marca, nombre) VALUES
(1,1,'Spark GT'), (2,1,'Onix'), (3,1,'Tracker'), (4,1,'D-Max'), (5,2,'Logan'),
(6,2,'Duster'), (7,2,'Sandero'), (8,3,'Mazda 3'), (9,3,'CX-30'), (10,4,'Hilux'),
(11,4,'Corolla'), (12,4,'Fortuner'), (13,5,'Picanto'), (14,5,'Sportage'),
(15,6,'Tucson'), (16,6,'H100'), (17,7,'Frontier'), (18,7,'Versa'), (19,8,'Ranger'),
(20,9,'Golf'), (21,10,'Swift'), (22,11,'FZ 150'), (23,11,'MT-03'), (24,12,'CB 190R'),
(25,13,'Pulsar NS200'), (26,14,'NKD 125'), (27,16,'Toano'), (28,15,'Hino 300'),
(29,2,'Kangoo'), (30,1,'N300 Cargo');

-- Usuarios: NO se envía codigo_usuario, lo genera el trigger (NS-0, NS-1, ST-0...)
CREATE FUNCTION demo_hash() RETURNS TEXT AS $$
  SELECT crypt('Demo1234', gen_salt('bf'))
$$ LANGUAGE sql;

INSERT INTO usuario (primer_nombre, segundo_nombre, primer_apellido, segundo_apellido,
                     correo, telefono, id_departamento, id_municipio, contrasena_hash,
                     correo_verificado) VALUES
('Carlos','Andrés','Rojas','Pérez',
 'carlos.rojas@example.com','3105551201',23,23,demo_hash(),TRUE),
('María','Fernanda','Castro','Díaz',
 'maria.castro@example.com','3125551202',23,34,demo_hash(),TRUE),
('Luis','Eduardo','Vargas',NULL,
 'luis.vargas@example.com','3175551203',28,28,demo_hash(),TRUE),
('Ana','Sofía','Mendoza','Ruiz',
 'ana.mendoza@example.com','3185551204',28,38,demo_hash(),TRUE),
('Jorge','Iván','Torres','Gómez',
 'jorge.torres@example.com','3005551205',5,5,demo_hash(),TRUE),
('Laura',NULL,'Ríos','Montoya',
 'laura.rios@example.com','3015551206',2,2,demo_hash(),TRUE),
('Andrés','Felipe','Cardona','Ospina',
 'andres.cardona@example.com','3205551207',31,31,demo_hash(),TRUE),
('Diana','Carolina','Suárez','Mora',
 'diana.suarez@example.com','3115551208',23,36,demo_hash(),TRUE),
('Camilo','Esteban','Ortiz',NULL,
 'camilo.ortiz@example.com','3135551209',5,5,demo_hash(),TRUE),
('Sandra','Milena','Peña','Lozano',
 'sandra.pena@example.com','3145551210',4,4,demo_hash(),TRUE),
('Ricardo','Alonso','Duarte','Becerra',
 'ricardo.duarte@example.com','3165551211',23,35,demo_hash(),TRUE),
('Paula','Andrea','Jaramillo',NULL,
 'paula.jaramillo@example.com','3215551212',28,41,demo_hash(),TRUE),
('Felipe',NULL,'Hernández','Zapata',
 'felipe.hernandez@example.com','3225551213',2,42,demo_hash(),TRUE),
('Natalia','Isabel','Giraldo','Arias',
 'natalia.giraldo@example.com','3195551214',26,26,demo_hash(),TRUE);

DROP FUNCTION demo_hash();

-- Vehículos (carros, camionetas, motos y furgones)
INSERT INTO vehiculo (id_vehiculo, codigo_usuario, id_categoria, id_tipo, id_modelo, anio,
  cilindraje_cc, placa, precio, kilometraje, color, combustible, transmision, condicion,
  descripcion, id_departamento, id_municipio, estado_publicacion) VALUES
(1,'NS-0',2,1,5,2019,1600,'GHT215',38500000,62000,
 'Gris','Gasolina','Manual','usado',
 'Único dueño, mantenimiento al día en concesionario.',23,23,'publicado'),
(2,'NS-1',2,2,1,2017,1200,'JKL482',21900000,85000,
 'Rojo','Gasolina','Manual','usado',
 'Económico y ágil para ciudad, llantas nuevas.',23,34,'publicado'),
(3,'ST-0',2,1,8,2021,2000,'NPR731',68000000,41000,
 'Blanco','Gasolina','Automática','usado',
 'Full equipo, sensores de parqueo y cámara de reversa.',28,28,'publicado'),
(4,'ST-1',3,7,14,2020,2000,'KMS604',89500000,55000,
 'Negro','Gasolina','Automática','usado',
 'SUV 5 puestos, techo panorámico, papeles al día.',28,38,'publicado'),
(5,'BG-0',3,8,10,2022,2800,'LTV918',175000000,28000,
 'Blanco','Diésel','Automática','usado',
 'Doble cabina 4x4, ideal para trabajo y campo.',5,5,'publicado'),
(6,'AN-0',2,2,2,2022,1200,'MRD359',52000000,24000,
 'Azul','Gasolina','Manual','usado',
 'Como nuevo, garantía de fábrica vigente.',2,2,'publicado'),
(7,'VC-0',3,7,15,2019,2000,'IQZ770',79000000,72000,
 'Plata','Gasolina','Automática','usado',
 'Excelente estado, revisión técnica reciente.',31,31,'publicado'),
(8,'NS-2',1,NULL,22,2021,150,'QLB45D',9800000,18000,
 'Negro','Gasolina',NULL,'usado',
 'Moto deportiva, traspaso inmediato.',23,36,'publicado'),
(9,'BG-1',2,1,11,2023,1800,'NHD562',118000000,12000,
 'Gris','Híbrido','Automática','usado',
 'Híbrido de bajo consumo, garantía vigente.',5,5,'publicado'),
(10,'AT-0',3,8,17,2018,2500,'HKP203',98000000,96000,
 'Gris','Diésel','Manual','usado',
 'Doble cabina, motor en perfecto estado.',4,4,'publicado'),
(11,'NS-3',3,10,12,2017,2700,'GLM846',112000000,110000,
 'Blanco','Gasolina','Automática','usado',
 '4x4 de 7 puestos, mantenimiento al día.',23,35,'publicado'),
(12,'ST-2',1,NULL,24,2022,184,'HDR27E',11500000,9000,
 'Rojo','Gasolina',NULL,'usado',
 'Poco uso, siempre guardada en garaje.',28,41,'publicado'),
(13,'AN-1',2,2,13,2020,1200,'LAC391',36500000,47000,
 'Blanco','Gasolina','Automática','usado',
 'Ideal para ciudad, pantalla táctil y aire acondicionado.',2,42,'publicado'),
(14,'RI-0',4,11,30,2018,1200,'TTH420',34000000,120000,
 'Blanco','Gasolina','Manual','usado',
 'Furgón cerrado de carga, papeles al día.',26,26,'publicado'),
(15,'NS-0',1,NULL,25,2020,200,'TRN88B',8500000,26000,
 'Azul','Gasolina',NULL,'usado',
 'Moto de 200 cc lista para traspaso.',23,23,'publicado'),
(16,'BG-1',2,2,20,2016,1400,'FSB119',45000000,78000,
 'Negro','Gasolina','Automática','usado',
 'Ejemplo de publicación ya vendida.',15,48,'vendido'),
(17,'NS-1',3,9,9,2022,2000,'PQW345',98000000,19000,
 'Rojo','Gasolina','Automática','usado',
 'Crossover full equipo, un solo dueño.',23,23,'publicado'),
(18,'NS-3',2,2,7,2015,1600,'DRV660',24500000,98000,
 'Blanco','Gasolina','Manual','usado',
 'Ejemplo de publicación pausada por el dueño.',23,35,'pausado');

-- 4 fotos por vehículo (la 1.ª es la principal). Fotos reales de cada modelo tomadas de
-- Wikimedia Commons (licencias libres; autores en CREDITOS-FOTOS.md).
INSERT INTO foto_vehiculo (id_vehiculo, url_imagen, orden, es_principal) VALUES
(1, 'https://commons.wikimedia.org/wiki/Special:FilePath/Renault_Logan_AE_2415_IO.jpg?width=960', 1, TRUE),
(1, 'https://commons.wikimedia.org/wiki/Special:FilePath/Moscow%2C_Renault_Logan_II_Stepway_silver%2C_Oct_2025_02.jpg?width=960', 2, FALSE),
(1, 'https://commons.wikimedia.org/wiki/Special:FilePath/2020_Renault_Logan_Stepway_front.jpg?width=960', 3, FALSE),
(1, 'https://commons.wikimedia.org/wiki/Special:FilePath/2020_Renault_Logan_Stepway_rear.jpg?width=960', 4, FALSE),
(2, 'https://commons.wikimedia.org/wiki/Special:FilePath/Chevrolet_Spark_GT_1.2_LS_2018.jpg?width=960', 1, TRUE),
(2, 'https://commons.wikimedia.org/wiki/Special:FilePath/Chevrolet_Spark_GT_1.2_LT_2018_%2841746294731%29.jpg?width=960', 2, FALSE),
(2, 'https://commons.wikimedia.org/wiki/Special:FilePath/Chevrolet_Spark_GT_LS_2020.jpg?width=960', 3, FALSE),
(2, 'https://commons.wikimedia.org/wiki/Special:FilePath/Chevrolet_Spark_GT_Effect_2015_%2830230704357%29.jpg?width=960', 4, FALSE),
(3, 'https://commons.wikimedia.org/wiki/Special:FilePath/Mazda_3_Sedan_2.0_S_2020.jpg?width=960', 1, TRUE),
(3, 'https://commons.wikimedia.org/wiki/Special:FilePath/MAZDA3_SEDAN_%28BP%29_China.jpg?width=960', 2, FALSE),
(3, 'https://commons.wikimedia.org/wiki/Special:FilePath/MAZDA3_SEDAN_%28BP%29_China_%284%29.jpg?width=960', 3, FALSE),
(3, 'https://commons.wikimedia.org/wiki/Special:FilePath/Mazda_3_Sedan_%2851243391850%29.jpg?width=960', 4, FALSE),
(4, 'https://commons.wikimedia.org/wiki/Special:FilePath/0_Kia_Sportage_%28QL%29_1.jpg?width=960', 1, TRUE),
(4, 'https://commons.wikimedia.org/wiki/Special:FilePath/0_Kia_Sportage_%28QL%29_2.jpg?width=960', 2, FALSE),
(4, 'https://commons.wikimedia.org/wiki/Special:FilePath/Kia_Sportage_%28QL%29_Washington_DC_Metro_Area%2C_USA.jpg?width=960', 3, FALSE),
(4, 'https://commons.wikimedia.org/wiki/Special:FilePath/KIA_SPORTAGE_%28KIA_KX5%29_%28QL%29_China.jpg?width=960', 4, FALSE),
(5, 'https://commons.wikimedia.org/wiki/Special:FilePath/2021_Toyota_Hilux_Revo_GR_Sport_Double-Cab_2.8_4x4.jpg?width=960', 1, TRUE),
(5, 'https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_Hilux_Double_Cab_2.4_AWD_%282021%29_%2852180166719%29.jpg?width=960', 2, FALSE),
(5, 'https://commons.wikimedia.org/wiki/Special:FilePath/2021_Toyota_Hilux_Revo_Z-Edition_Double-Cab_2.4_Mid.jpg?width=960', 3, FALSE),
(5, 'https://commons.wikimedia.org/wiki/Special:FilePath/2021_Toyota_Hilux_Revo_Prerunner_Double-Cab_2.4_Mid.jpg?width=960', 4, FALSE),
(6, 'https://commons.wikimedia.org/wiki/Special:FilePath/2022_Chevrolet_Onix_1.2_LT_hatchback.jpg?width=960', 1, TRUE),
(6, 'https://commons.wikimedia.org/wiki/Special:FilePath/2022_Chevrolet_Onix_1.2.jpg?width=960', 2, FALSE),
(6, 'https://commons.wikimedia.org/wiki/Special:FilePath/2022_Chevrolet_Onix_RS_1.0_Turbo.jpg?width=960', 3, FALSE),
(6, 'https://commons.wikimedia.org/wiki/Special:FilePath/2022_Chevrolet_Onix_Turbo_LTZ_%28Chile%29_front_view.jpg?width=960', 4, FALSE),
(7, 'https://commons.wikimedia.org/wiki/Special:FilePath/HYUNDAI_TUCSON_%28TL%29_China.jpg?width=960', 1, TRUE),
(7, 'https://commons.wikimedia.org/wiki/Special:FilePath/Hyundai_Tucson_TL_Wien_26_July_2020_JM.jpg?width=960', 2, FALSE),
(7, 'https://commons.wikimedia.org/wiki/Special:FilePath/HYUNDAI_TUCSON_%28TL%29_China_%2816%29.jpg?width=960', 3, FALSE),
(7, 'https://commons.wikimedia.org/wiki/Special:FilePath/HYUNDAI_TUCSON_%28TL%29_China_%2821%29.jpg?width=960', 4, FALSE),
(8, 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamaha_FZ16.jpg?width=960', 1, TRUE),
(8, 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamaha_FZ_16_Midship_%2812422843463%29.jpg?width=960', 2, FALSE),
(8, 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamaha_FZS.jpg?width=960', 3, FALSE),
(8, 'https://commons.wikimedia.org/wiki/Special:FilePath/YAMAHA_FZ-S.jpg?width=960', 4, FALSE),
(9, 'https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_Corolla_Hybrid_Sedan%2C_GIMS_2019%2C_Le_Grand-Saconnex_%28GIMS1338%29.jpg?width=960', 1, TRUE),
(9, 'https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_Corolla_sedan_E210_hydrid.jpg?width=960', 2, FALSE),
(9, 'https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_Corolla_E210_sedan_hybrid_rear.jpg?width=960', 3, FALSE),
(9, 'https://commons.wikimedia.org/wiki/Special:FilePath/TOYOTA_COROLLA_SEDAN_HYBRID_%28E210%29_China.jpg?width=960', 4, FALSE),
(10, 'https://commons.wikimedia.org/wiki/Special:FilePath/Nissan_NP300_Frontier_--_Front.jpg?width=960', 1, TRUE),
(10, 'https://commons.wikimedia.org/wiki/Special:FilePath/2021_Nissan_NP300_Frontier_Crew_Cab.jpg?width=960', 2, FALSE),
(10, 'https://commons.wikimedia.org/wiki/Special:FilePath/2018_Nissan_Navara_N-Guard_DCi_Automatic_2.3_Front.jpg?width=960', 3, FALSE),
(10, 'https://commons.wikimedia.org/wiki/Special:FilePath/2017_Nissan_Navara_Tekna_DCi_2.3_Front.jpg?width=960', 4, FALSE),
(11, 'https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_Fortuner%2C_Cape_Town_%28P1060077%29.jpg?width=960', 1, TRUE),
(11, 'https://commons.wikimedia.org/wiki/Special:FilePath/TOYOTA_FORTUNER_%28AN150%2CAN160%29_China.jpg?width=960', 2, FALSE),
(11, 'https://commons.wikimedia.org/wiki/Special:FilePath/Toyota_Fortuner_in_Milnerton%2C_Cape_Town.jpg?width=960', 3, FALSE),
(11, 'https://commons.wikimedia.org/wiki/Special:FilePath/2015_Toyota_Fortuner_%28New_Zealand%29.jpg?width=960', 4, FALSE),
(12, 'https://commons.wikimedia.org/wiki/Special:FilePath/Honda_CB_190R_Repsol.jpg?width=960', 1, TRUE),
(12, 'https://commons.wikimedia.org/wiki/Special:FilePath/Honda_CB_190R_Repsol.jpg?width=960', 2, FALSE),
(12, 'https://commons.wikimedia.org/wiki/Special:FilePath/Honda_CB_190R_Repsol.jpg?width=960', 3, FALSE),
(12, 'https://commons.wikimedia.org/wiki/Special:FilePath/Honda_CB_190R_Repsol.jpg?width=960', 4, FALSE),
(13, 'https://commons.wikimedia.org/wiki/Special:FilePath/Kia_Picanto_%28JA%3B_2017%29.jpg?width=960', 1, TRUE),
(13, 'https://commons.wikimedia.org/wiki/Special:FilePath/2017_Kia_Picanto_GT-Line_S_1.2_Front.jpg?width=960', 2, FALSE),
(13, 'https://commons.wikimedia.org/wiki/Special:FilePath/2017_Kia_Picanto_GT-Line_S_1.2_Rear.jpg?width=960', 3, FALSE),
(13, 'https://commons.wikimedia.org/wiki/Special:FilePath/2024_Kia_Picanto_%28JA%29_Rutesheimer_Autoschau_2025_DSC_9198.jpg?width=960', 4, FALSE),
(14, 'https://commons.wikimedia.org/wiki/Special:FilePath/Wuling_Rongguang_China_2012-04-15.jpg?width=960', 1, TRUE),
(14, 'https://commons.wikimedia.org/wiki/Special:FilePath/Wuling_Rongguang_Shishi_01_2022-06-20.jpg?width=960', 2, FALSE),
(14, 'https://commons.wikimedia.org/wiki/Special:FilePath/Wuling_Rongguang_Extended_Version_%28front%29.jpg?width=960', 3, FALSE),
(14, 'https://commons.wikimedia.org/wiki/Special:FilePath/Wuling_Rongguang_Extended_Version_%28rear%29.jpg?width=960', 4, FALSE),
(15, 'https://commons.wikimedia.org/wiki/Special:FilePath/Moscow%2C_Bajaj_Pulsar_NS200_red%2C_Oct_2026_01.jpg?width=960', 1, TRUE),
(15, 'https://commons.wikimedia.org/wiki/Special:FilePath/Bajaj_Pulsar_200_NS.jpg?width=960', 2, FALSE),
(15, 'https://commons.wikimedia.org/wiki/Special:FilePath/Bj_Pulsar_NS_200.jpg?width=960', 3, FALSE),
(15, 'https://commons.wikimedia.org/wiki/Special:FilePath/Black_Bajaj_Pulsar_200.jpg?width=960', 4, FALSE),
(16, 'https://commons.wikimedia.org/wiki/Special:FilePath/Volkswagen_Golf_VII_Shishi_02_2022-09-06.jpg?width=960', 1, TRUE),
(16, 'https://commons.wikimedia.org/wiki/Special:FilePath/Volkswagen_Golf_VII_Shishi_01_2022-09-06.jpg?width=960', 2, FALSE),
(16, 'https://commons.wikimedia.org/wiki/Special:FilePath/Volkswagen_Golf_VII_Sanming_01_2022-08-05.jpg?width=960', 3, FALSE),
(16, 'https://commons.wikimedia.org/wiki/Special:FilePath/Volkswagen_Golf_VII_GTI_%28KW_P_36%29.jpg?width=960', 4, FALSE),
(17, 'https://commons.wikimedia.org/wiki/Special:FilePath/MAZDA_CX-30_China.jpg?width=960', 1, TRUE),
(17, 'https://commons.wikimedia.org/wiki/Special:FilePath/Mazda_CX-30_XD_AWD_rear.jpg?width=960', 2, FALSE),
(17, 'https://commons.wikimedia.org/wiki/Special:FilePath/Mazda_CX-30_Washington_DC_Metro_Area%2C_USA.jpg?width=960', 3, FALSE),
(17, 'https://commons.wikimedia.org/wiki/Special:FilePath/MAZDA_CX-30_China_%282%29.jpg?width=960', 4, FALSE),
(18, 'https://commons.wikimedia.org/wiki/Special:FilePath/Russian_Renault_Sandero_%28front%29.jpg?width=960', 1, TRUE),
(18, 'https://commons.wikimedia.org/wiki/Special:FilePath/Russian_Renault_Sandero_%28rear%29.jpg?width=960', 2, FALSE),
(18, 'https://commons.wikimedia.org/wiki/Special:FilePath/Renault_Sandero%2C_Cuba.jpg?width=960', 3, FALSE),
(18, 'https://commons.wikimedia.org/wiki/Special:FilePath/2018_Renault_Sandero_1.6_Expression.jpg?width=960', 4, FALSE);

INSERT INTO conversacion (id_conversacion, id_vehiculo, codigo_comprador) VALUES
(1,1,'ST-0'), (2,3,'NS-1'), (3,5,'AN-0'), (4,9,'NS-3');

INSERT INTO mensaje (id_conversacion, codigo_remitente, contenido, leido, fecha_envio) VALUES
(1,'ST-0',
 'Hola Carlos, ¿el Logan sigue disponible? ¿Aceptas permuta?',
 TRUE, now() - interval '3 days'),
(1,'NS-0',
 'Hola Luis, sí está disponible. Por ahora solo venta de contado.',
 TRUE, now() - interval '3 days'),
(1,'ST-0',
 'Perfecto, ¿puedo verlo este sábado en Cúcuta?',
 FALSE, now() - interval '2 days'),
(2,'NS-1',
 'Buenas tardes, ¿cuál es el último precio del Mazda 3?',
 TRUE, now() - interval '2 days'),
(2,'ST-0',
 'Buenas, el precio es negociable hasta $66.000.000.',
 FALSE, now() - interval '1 days'),
(3,'AN-0',
 'Hola, ¿la Hilux tiene historial de mantenimientos?',
 TRUE, now() - interval '4 days'),
(3,'BG-0',
 'Sí, todos en concesionario. Te envío las facturas.',
 TRUE, now() - interval '4 days'),
(4,'NS-3',
 '¿El Corolla híbrido todavía tiene garantía?',
 FALSE, now() - interval '1 days');

INSERT INTO favorito (codigo_usuario, id_vehiculo) VALUES
('ST-0',5), ('ST-0',9), ('NS-1',3), ('AN-0',5), ('NS-3',9), ('RI-0',2), ('BG-0',4);

INSERT INTO reporte (id_vehiculo, codigo_usuario, motivo) VALUES
(2, 'BG-0', 'Las fotos parecen de otro vehículo');

-- Ajustar los contadores de identidad tras insertar IDs manuales
SELECT setval(pg_get_serial_sequence('vehiculo','id_vehiculo'), 18);
SELECT setval(pg_get_serial_sequence('conversacion','id_conversacion'), 4);
