# SyJ Car — Plataforma web de publicación de vehículos

Plataforma de **clasificados de vehículos** (carros, camionetas, motos y furgones). No es una compraventa:
cualquier persona se registra, publica su vehículo con datos y fotos, y los compradores interesados le
escriben. La plataforma no interviene en la negociación ni en el pago.

**Integrantes:** Samuel Alexander García Sandoval (1152371) · Juan Camilo Guarín Solano (1152393).
Ver `integrantes.txt`.

**Documentación técnica completa:** [docs/SyJ_Car_Documentacion_Tecnica.pdf](docs/SyJ_Car_Documentacion_Tecnica.pdf).

---

## 1. Cómo ejecutarlo

### Opción A — Sin servidor (lo normal)
1. Abra la carpeta `autoclasificados/`.
2. Haga doble clic en **`index.html`** (Chrome, Edge, Firefox o Safari).
3. Listo: el sitio carga los datos de ejemplo desde `js/data.js` y guarda los cambios en `localStorage`.

> Las fotos de ejemplo son **fotos reales de cada modelo** publicadas en Wikimedia Commons con licencias
> libres (autor y licencia en `CREDITOS-FOTOS.md` y bajo el carrusel de cada vehículo). Se cargan desde
> internet; sin conexión se muestra `img/placeholder.svg` en su lugar.
> Para volver a los datos iniciales use **«Restablecer datos de ejemplo»** en el pie de cualquier página.

### Opción B — Base de datos PostgreSQL 14+
```bash
createdb autoclasificados
psql -d autoclasificados -f sql/schema.sql     # tablas, índices, triggers y vista
psql -d autoclasificados -f sql/seed.sql       # datos de ejemplo
psql -d autoclasificados -f sql/consultas.sql  # consultas de prueba (la sección 8 DEBE fallar)
```

## 2. Credenciales de prueba
Todas usan la contraseña **`Demo1234`**. En `login.html` hay una tabla con botones «Usar».

| Código | Nombre | Correo |
|---|---|---|
| NS-0 | Carlos Andrés Rojas Pérez | carlos.rojas@example.com |
| NS-1 | María Fernanda Castro Díaz | maria.castro@example.com |
| ST-0 | Luis Eduardo Vargas | luis.vargas@example.com |
| ST-1 | Ana Sofía Mendoza Ruiz | ana.mendoza@example.com |
| BG-0 | Jorge Iván Torres Gómez | jorge.torres@example.com |
| AN-0 | Laura Ríos Montoya | laura.rios@example.com |
| VC-0 | Andrés Felipe Cardona Ospina | andres.cardona@example.com |
| NS-2 | Diana Carolina Suárez Mora | diana.suarez@example.com |
| BG-1 | Camilo Esteban Ortiz | camilo.ortiz@example.com |
| AT-0 | Sandra Milena Peña Lozano | sandra.pena@example.com |
| NS-3 | Ricardo Alonso Duarte Becerra | ricardo.duarte@example.com |
| ST-2 | Paula Andrea Jaramillo | paula.jaramillo@example.com |
| AN-1 | Felipe Hernández Zapata | felipe.hernandez@example.com |
| RI-0 | Natalia Isabel Giraldo Arias | natalia.giraldo@example.com |
| — | **Administrador** (RF-15) | admin@syjcar.co |

Cuentas útiles para probar: **NS-0** (tiene mensajes sin leer de un comprador), **ST-0** (comprador con
favoritos y conversaciones), **NS-3** (tiene una publicación pausada).

## 3. Estructura de archivos
```
autoclasificados/
├── index.html               Listado de vehículos con filtros
├── registro.html            Registro de usuario
├── login.html               Inicio de sesión
├── publicar.html            Crear / editar publicación
├── vehiculo.html            Detalle (usa ?id=3) con carrusel
├── mis-publicaciones.html   Gestión de mis vehículos
├── mensajes.html            Bandeja y chat
├── favoritos.html           Vehículos guardados
├── perfil.html              Datos del usuario
├── admin.html               Panel de administración (RF-15, opcional)
├── css/estilos.css          Variables, layout, tarjetas, carrusel, formularios, responsive
├── js/
│   ├── data.js              Datos de ejemplo (mismo contenido que seed.sql)
│   ├── almacen.js           Lectura/escritura en localStorage
│   ├── auth.js              Registro, login, sesión, código de usuario, perfil
│   ├── ubicacion.js         Listas dependientes departamento → municipio
│   ├── vehiculos.js         Listado, filtros, detalle, publicar, editar, estados, favoritos
│   ├── carrusel.js          Componente de carrusel de fotos
│   ├── mensajes.js          Conversaciones y mensajes
│   ├── validaciones.js      Reglas de formularios y escape de HTML
│   └── admin.js             Panel de administración
├── img/                     Logo y marcador de posición
├── sql/
│   ├── schema.sql           Esquema PostgreSQL (tablas, restricciones, índices, triggers, vista)
│   ├── seed.sql             Datos de ejemplo
│   └── consultas.sql        Consultas de prueba (sección 9 del instructivo)
├── integrantes.txt
└── README.md
```

## 4. Requerimientos cubiertos
| ID | Dónde |
|---|---|
| RF-01 Registro | `registro.html` + `auth.js`: obligatorios con *, valida correo, teléfono (`^3[0-9]{9}$`), correo único, contraseña 8+ con letras y números; muestra el código asignado. |
| RF-02 Código único | `generarCodigoUsuario` (auth.js) y trigger `generar_codigo_usuario` (schema.sql). Secuencia por departamento desde 0; inicia en NS 3, ST 2, BG 1, AN 1, VC/AT/RI 0 → el siguiente de Norte de Santander es **NS-4** y el de Santander **ST-3**. |
| RF-03 Ubicación dependiente | `ubicacion.js`: sin departamento, el municipio queda deshabilitado. |
| RF-04 Sesión | `localStorage`; se mantiene al recargar; el menú cambia (Entrar/Salir, Perfil, saludo, no leídos). |
| RF-05 Publicar | Categoría → tipo → marca → modelo en cascada; «Tipo» solo en carro/camioneta/furgón. |
| RF-06 Fotos | 1 a 10, JPG/PNG/WebP ≤ 5 MB, vista previa, elegir principal (★) y ordenar (◀ ▶). Carrusel con flechas, puntos, miniaturas, teclado y deslizamiento. |
| RF-07 Listado | Tarjetas (foto 3:2, precio, marca, modelo, año, km, ciudad), filtros combinables en vivo, búsqueda, orden y «Cargar más». |
| RF-08 Detalle | Carrusel, ficha técnica, descripción, ubicación, vendedor, placa parcial (ABC-1**). Teléfono y correo solo con sesión. |
| RF-09 Contactar | «Escribir al vendedor» abre o crea la conversación; enlace opcional a WhatsApp con mensaje prellenado. |
| RF-10 Mis publicaciones | Editar, pausar, reactivar, marcar como vendido y eliminar (con confirmación y borrado en cascada). |
| RF-11 Mensajes | Bandeja, indicador de no leídos (menú y por conversación) y chat. |
| RF-12 Favoritos | Corazón en cada tarjeta y en el detalle; página de favoritos. |
| RF-13 Reportar | Motivo obligatorio; queda «pendiente». |
| RF-14 Perfil | Ver/editar datos; el código se ve pero no se modifica; cambio de contraseña; borrado lógico. |
| RF-15 Administración | `admin.html`: revisar/descartar reportes, suspender/restablecer publicaciones y usuarios. |

## 5. Supuestos declarados
1. **«java» = JavaScript**, como indica el instructivo.
2. **Hash de contraseñas en el navegador.** La base de datos usa **bcrypt** (`crypt(..., gen_salt('bf'))` de
   pgcrypto). En el front-end, sin librerías externas, se usa **SHA-256 con sal aleatoria por usuario y
   1000 iteraciones** (implementado en `auth.js`). Nunca se guarda la contraseña en texto plano ni se muestra el hash.
3. **Placa por categoría.** La BD acepta `^[A-Z]{3}[0-9]{2}[0-9A-Z]$`; en el formulario se exige ABC123 para
   carro/camioneta/furgón y ABC12D para motos (sección 10.6).
4. **Transmisión en motos.** Como en el seed (motos con transmisión NULL), el formulario oculta ese campo para motos.
5. **Fechas de publicación.** En `data.js` se escalonan (un día de diferencia) para que el orden «Más recientes»
   sea visible; en el seed todas quedan con `now()`.
6. **Administrador.** RF-15 es opcional y el esquema no define roles; el administrador existe solo en el front-end
   (`DATA.administradores`). Una publicación suspendida queda en estado `rechazado`.
7. **Fotos subidas.** Se reducen a máx. 1200 px (JPEG) para que quepan en `localStorage` (~5 MB por sitio).
8. **Usuarios suspendidos o eliminados.** Sus vehículos no aparecen en el listado público y no pueden iniciar sesión.

## 6. Lista de verificación (sección 11)
- [x] Un usuario nuevo de Norte de Santander recibe **NS-4** y uno de Santander **ST-3**.
- [x] Al elegir Santander, los municipios son Bucaramanga, Floridablanca, Girón, Piedecuesta y San Gil.
- [x] No se puede registrar un correo repetido ni un teléfono que no empiece por 3.
- [x] Una moto no permite tipo de carrocería; carro, camioneta y furgón lo exigen.
- [x] No se puede repetir una placa ni publicar sin al menos una foto.
- [x] El listado público muestra **16 vehículos** (no aparecen el vendido ni el pausado).
- [x] Cada carrusel muestra 4 fotos y funciona con flechas, puntos, teclado y deslizamiento.
- [x] Un comprador puede iniciar una conversación; el vendedor no puede escribirse a sí mismo.
- [x] Se ve y se usa bien a 360 px de ancho.
- [x] Las cuentas de prueba inician sesión con **Demo1234**.
