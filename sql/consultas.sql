-- =====================================================================
--  consultas.sql  |  Consultas de prueba (ejecutar DESPUÉS de seed.sql)
--  Sirven para comprobar que la base quedó bien y que las reglas de
--  integridad funcionan.
-- =====================================================================

-- 1) Verificar que los códigos de usuario se generaron bien (NS-0, NS-1, ST-0, BG-0 ...)
SELECT codigo_usuario, primer_nombre, primer_apellido, id_departamento, id_municipio
  FROM usuario ORDER BY id_departamento, codigo_usuario;

-- 2) Listado público de carros, ordenados del más barato al más caro
SELECT id_vehiculo, marca, modelo, tipo, anio, precio, municipio, departamento
  FROM v_vehiculos_publicados
 WHERE categoria = 'Carro'
 ORDER BY precio;

-- 3) Camionetas Pick Up en Norte de Santander o Bogotá, desde el año 2018
SELECT marca, modelo, anio, precio, municipio
  FROM v_vehiculos_publicados
 WHERE tipo = 'Pick Up' AND anio >= 2018 AND departamento IN ('Norte de Santander','Bogotá D.C.');

-- 4) Municipios de un departamento (para la lista desplegable dependiente)
SELECT id_municipio, nombre FROM municipio WHERE id_departamento = 23 ORDER BY nombre;

-- 5) Fotos del carrusel de un vehículo, en orden
SELECT url_imagen FROM foto_vehiculo WHERE id_vehiculo = 3 ORDER BY orden;

-- 6) Conversación completa de una publicación
SELECT m.fecha_envio, m.codigo_remitente, m.contenido
  FROM mensaje m WHERE m.id_conversacion = 1 ORDER BY m.fecha_envio;

-- 7) Número de publicaciones por usuario
SELECT u.codigo_usuario, u.primer_nombre, COUNT(v.id_vehiculo) AS publicaciones
  FROM usuario u LEFT JOIN vehiculo v ON v.codigo_usuario = u.codigo_usuario
 GROUP BY u.codigo_usuario, u.primer_nombre ORDER BY publicaciones DESC;

-- 7b) El listado público debe mostrar 16 vehículos (no aparecen el vendido ni el pausado)
SELECT COUNT(*) AS publicados FROM v_vehiculos_publicados;

-- 8) Pruebas que DEBEN fallar (validaciones de la base de datos).
--    Cada una va en su propio bloque para que el error de una no detenga las demás.
--    Ejecútelas una por una: todas deben terminar con ERROR.

-- a) Moto con tipo de carrocería (id_categoria = 1 y id_tipo = 7) -> viola CHECK / FK compuesta
INSERT INTO vehiculo (codigo_usuario, id_categoria, id_tipo, id_modelo, anio, cilindraje_cc,
                      placa, precio, combustible, id_departamento, id_municipio)
VALUES ('NS-0', 1, 7, 22, 2021, 150, 'ZZZ11A', 5000000, 'Gasolina', 23, 23);

-- b) Municipio de otro departamento: usuario con id_departamento = 23 y id_municipio = 41 (San Gil)
INSERT INTO usuario (primer_nombre, primer_apellido, correo, telefono,
                     id_departamento, id_municipio, contrasena_hash)
VALUES ('Prueba', 'Error', 'prueba.error@example.com', '3000000000',
        23, 41, crypt('Demo1234', gen_salt('bf')));

-- c) Placa repetida: segundo vehículo con placa 'GHT215'
INSERT INTO vehiculo (codigo_usuario, id_categoria, id_tipo, id_modelo, anio, cilindraje_cc,
                      placa, precio, combustible, id_departamento, id_municipio)
VALUES ('NS-1', 2, 1, 5, 2019, 1600, 'GHT215', 30000000, 'Gasolina', 23, 23);

-- d) Comprador = vendedor (el vehículo 1 es de NS-0) -> lo impide el trigger
INSERT INTO conversacion VALUES (DEFAULT, 1, 'NS-0', now());

-- 9) Comprobar el inicio de sesión con bcrypt (debe devolver la fila de Carlos)
SELECT codigo_usuario, primer_nombre
  FROM usuario
 WHERE correo = 'carlos.rojas@example.com'
   AND contrasena_hash = crypt('Demo1234', contrasena_hash);
