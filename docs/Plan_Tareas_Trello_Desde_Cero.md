# Dulcería García — Tarjetas para Trello

Este documento está preparado para crear las tarjetas manualmente en Trello.
Cada bloque `T-*` representa una tarjeta independiente.

## Integrantes

| Código | Integrante | Área principal |
|---|---|---|
| P | Paola Guadalupe Becerra Rodríguez | Análisis, requisitos y coordinación |
| C | Carlos Enrique Blanco Ortiz | Arquitectura, base de datos y backend |
| A | Alan Gael Gallardo Jiménez | Frontend e inventario |
| CI | Cinthia Edith García de Luna | Ventas, caja y proveedores |
| AL | Alondra Lizbeth Ibarra Chávez | Reportes, pruebas y despliegue |

## Listas del tablero

Crear estas listas, en este orden:

1. **Backlog**
2. **Por hacer**
3. **En análisis**
4. **En desarrollo**
5. **En revisión**
6. **En pruebas**
7. **Hecho**
8. **Bloqueado**

## Etiquetas

`Análisis` · `Base de datos` · `Backend` · `Frontend` · `Seguridad` ·
`Pruebas` · `Documentación` · `Alta prioridad` · `Integración`

## Cómo usar cada tarjeta

- Copiar el título de la tarjeta como nombre en Trello.
- Copiar la descripción y el checklist en el detalle de la tarjeta.
- Asignar la persona indicada.
- Agregar las etiquetas indicadas.
- Colocar la tarjeta inicialmente en **Backlog**.
- Moverla a **Por hacer** cuando se cumplan sus dependencias.
- Moverla a **Hecho** únicamente cuando todo el checklist esté completo.

---

# Fase 1 — Análisis, acceso, catálogo e inventario

Esta fase construye la base del sistema y deja listo el inventario inicial.

# Tarjetas iniciales del sistema

## S-01-T-01 — Levantar procesos actuales del negocio

**Responsable:** CI · **Apoyo:** P  
**Lista inicial:** Backlog  
**Etiquetas:** Análisis, Alta prioridad

**Descripción:** Documentar cómo se realizan actualmente las compras, entradas,
existencias, ventas, cortes y control de proveedores.

**Checklist:**

- [ ] Entrevistar al dueño y al personal.
- [ ] Documentar el proceso de entrada de mercancía.
- [ ] Documentar el proceso de venta y cancelación.
- [ ] Identificar datos obligatorios y reglas de negocio.
- [ ] Validar el flujo con el cliente.

**Dependencias:** Ninguna.

## S-01-T-02 — Definir alcance y prioridades

**Responsable:** P · **Apoyo:** Todo el equipo  
**Lista inicial:** Backlog  
**Etiquetas:** Análisis

**Descripción:** Priorizar las historias de usuario y separar el MVP de las
funciones futuras.

**Checklist:**

- [ ] Relacionar HU-01 a HU-10 con tarjetas.
- [ ] Definir el MVP.
- [ ] Definir entregables por iteración.
- [ ] Validar prioridades con el cliente.

**Dependencias:** S-01-T-01.

## S-01-T-03 — Seleccionar arquitectura y herramientas

**Responsable:** C · **Apoyo:** Todo el equipo  
**Lista inicial:** Backlog  
**Etiquetas:** Análisis, Backend

**Descripción:** Elegir arquitectura, base de datos, autenticación, despliegue y
herramientas de pruebas.

**Checklist:**

- [ ] Comparar alternativas técnicas.
- [ ] Elegir la arquitectura.
- [ ] Definir la base de datos.
- [ ] Definir el despliegue.
- [ ] Documentar la decisión y sus riesgos.

**Dependencias:** S-01-T-02.

## S-01-T-04 — Preparar repositorio y ambientes

**Responsable:** C · **Apoyo:** AL  
**Lista inicial:** Backlog  
**Etiquetas:** Backend

**Descripción:** Preparar la estructura del proyecto y un entorno reproducible
para todo el equipo.

**Checklist:**

- [ ] Definir estructura de carpetas.
- [ ] Configurar dependencias.
- [ ] Configurar variables de entorno de ejemplo.
- [ ] Configurar formato y linting.
- [ ] Documentar instalación y ejecución local.

**Dependencias:** S-01-T-03.

---

# Análisis y diseño de la Fase 1

## S-01-T-05 — Diseñar modelo de datos

**Responsable:** C · **Apoyo:** P, CI  
**Lista inicial:** Backlog  
**Etiquetas:** Base de datos, Análisis, Alta prioridad

**Descripción:** Diseñar las entidades de usuarios, roles, productos, categorías,
proveedores, entradas, ventas, movimientos, existencias y stock mínimo.

**Checklist:**

- [ ] Crear diagrama entidad-relación.
- [ ] Definir claves y relaciones.
- [ ] Definir campos obligatorios.
- [ ] Definir restricciones para cantidades y precios.
- [ ] Validar el modelo con el equipo.

**Dependencias:** S-01-T-01, S-01-T-03.

## S-01-T-06 — Diseñar permisos por rol

**Responsable:** P · **Apoyo:** C  
**Lista inicial:** Backlog  
**Etiquetas:** Análisis, Seguridad

**Descripción:** Definir permisos para administrador, cajero y cliente final.

**Checklist:**

- [ ] Crear matriz de permisos.
- [ ] Definir operaciones exclusivas del administrador.
- [ ] Definir operaciones del cajero.
- [ ] Definir información pública.
- [ ] Validar la matriz con el cliente.

**Dependencias:** S-01-T-01.

## S-01-T-07 — Diseñar pantallas y flujos

**Responsable:** A · **Apoyo:** CI, P  
**Lista inicial:** Backlog  
**Etiquetas:** Frontend, Análisis

**Descripción:** Diseñar las pantallas de acceso, panel, productos, entradas,
ventas, proveedores, alertas, reportes y respaldos.

**Checklist:**

- [ ] Diseñar flujo de inicio de sesión.
- [ ] Diseñar flujo de catálogo.
- [ ] Diseñar flujo de entrada de mercancía.
- [ ] Diseñar flujo de venta y ticket.
- [ ] Diseñar estados vacío, cargando, éxito y error.
- [ ] Validar prototipos con el cliente.

**Dependencias:** S-01-T-02, S-01-T-06.

## S-01-T-08 — Definir catálogo inicial

**Responsable:** CI · **Apoyo:** A, C  
**Lista inicial:** Backlog  
**Etiquetas:** Análisis, Base de datos

**Descripción:** Revisar el catálogo existente y definir productos, categorías,
unidades, precios y existencias iniciales.

**Checklist:**

- [ ] Crear plantilla de carga.
- [ ] Detectar duplicados.
- [ ] Completar categorías y unidades.
- [ ] Validar precios.
- [ ] Separar datos reales de datos de prueba.

**Dependencias:** S-01-T-05, S-01-T-07.

---

# Usuarios y seguridad de la Fase 1

## S-01-T-09 — Implementar autenticación

**Responsable:** C · **Apoyo:** AL  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Seguridad, Alta prioridad

**Descripción:** Implementar inicio de sesión, cierre de sesión, contraseñas
seguras y expiración de sesión.

**Checklist:**

- [ ] Implementar inicio y cierre de sesión.
- [ ] Aplicar hash seguro a las contraseñas.
- [ ] Proteger sesiones.
- [ ] Manejar credenciales inválidas.
- [ ] Probar sesión expirada.

**Dependencias:** S-01-T-05, S-01-T-06, S-01-T-04.

## S-01-T-10 — Implementar autorización por rol

**Responsable:** C · **Apoyo:** P  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Seguridad

**Descripción:** Aplicar los permisos definidos a las rutas y operaciones del
sistema.

**Checklist:**

- [ ] Proteger rutas administrativas.
- [ ] Proteger operaciones del administrador.
- [ ] Limitar operaciones del cajero.
- [ ] Rechazar accesos no autorizados en servidor.
- [ ] Registrar intentos sin guardar datos sensibles.

**Dependencias:** S-01-T-09.

## S-01-T-11 — Crear administración de usuarios

**Responsable:** C · **Apoyo:** A  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Frontend, Seguridad

**Descripción:** Permitir al administrador crear, editar, activar y desactivar
usuarios internos.

**Checklist:**

- [ ] Crear listado de usuarios.
- [ ] Crear formulario de usuario.
- [ ] Asignar roles.
- [ ] Activar y desactivar usuarios.
- [ ] Impedir desactivar al último administrador.

**Dependencias:** S-01-T-10.

---

# Catálogo y productos — HU-01 — Fase 1

## S-01-T-12 — Crear servicio de productos y categorías

**Responsable:** C · **Apoyo:** A  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Base de datos, Alta prioridad

**Descripción:** Crear operaciones para consultar, registrar, editar, activar y
desactivar productos y categorías.

**Checklist:**

- [ ] Guardar nombre, categoría y unidad.
- [ ] Guardar precio de compra y venta.
- [ ] Guardar código y stock mínimo.
- [ ] Validar precios y cantidades.
- [ ] Evitar eliminación física de productos vendidos.

**Dependencias:** S-01-T-05, S-01-T-04.

## S-01-T-13 — Crear pantalla de catálogo administrativo

**Responsable:** A · **Apoyo:** C  
**Lista inicial:** Backlog  
**Etiquetas:** Frontend

**Descripción:** Crear listado, búsqueda, filtros y formularios de alta y edición
de productos.

**Checklist:**

- [ ] Mostrar categoría, unidad, precios y estado.
- [ ] Crear producto.
- [ ] Editar producto.
- [ ] Activar y desactivar producto.
- [ ] Mostrar errores de validación.

**Dependencias:** S-01-T-07, S-01-T-12.

## S-01-T-14 — Cargar y validar catálogo inicial

**Responsable:** CI · **Apoyo:** A  
**Lista inicial:** Backlog  
**Etiquetas:** Base de datos, Alta prioridad

**Descripción:** Cargar los productos iniciales y validarlos con el negocio.

**Checklist:**

- [ ] Cargar dulces.
- [ ] Cargar desechables.
- [ ] Cargar botanas y salsas.
- [ ] Cargar piñatas.
- [ ] Revisar duplicados y precios.
- [ ] Obtener validación del cliente.

**Dependencias:** S-01-T-08, S-01-T-12.

---

# Inventario — HU-02 y HU-06 — Fase 1

## S-01-T-15 — Implementar movimientos y existencias

**Responsable:** C · **Apoyo:** CI  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Base de datos, Alta prioridad

**Descripción:** Implementar entradas, salidas, ajustes y consulta del historial
de movimientos.

**Checklist:**

- [ ] Registrar producto y cantidad.
- [ ] Registrar tipo, fecha, usuario y motivo.
- [ ] Incrementar existencias con entradas.
- [ ] Disminuir existencias con salidas.
- [ ] Evitar existencias negativas.

**Dependencias:** S-01-T-12.

## S-01-T-16 — Registrar entradas de mercancía

**Responsable:** CI · **Apoyo:** A, C  
**Lista inicial:** Backlog  
**Etiquetas:** Frontend, Backend, Alta prioridad

**Descripción:** Crear el formulario de compras y entradas con proveedor, fecha,
productos, cantidades y costo unitario.

**Checklist:**

- [ ] Seleccionar proveedor.
- [ ] Agregar uno o más productos.
- [ ] Capturar cantidad y costo unitario.
- [ ] Calcular costo total.
- [ ] Incrementar stock automáticamente.
- [ ] Consultar la entrada después de guardarla.

**Dependencias:** S-01-T-13, S-01-T-15, S-02-T-06.

## S-01-T-17 — Configurar stock mínimo y alertas

**Responsable:** A · **Apoyo:** C, CI  
**Lista inicial:** Backlog  
**Etiquetas:** Frontend, Backend, Alta prioridad

**Descripción:** Permitir configurar el límite mínimo y mostrar alertas cuando el
stock sea igual o menor a ese límite.

**Checklist:**

- [ ] Editar stock mínimo por producto.
- [ ] Mostrar existencia actual.
- [ ] Mostrar alerta visual.
- [ ] Identificar productos críticos.
- [ ] No alertar productos por encima del mínimo.

**Dependencias:** S-01-T-15, S-01-T-13.

## S-01-T-18 — Consultar y ajustar inventario

**Responsable:** A · **Apoyo:** C  
**Lista inicial:** Backlog  
**Etiquetas:** Frontend, Backend

**Descripción:** Crear consulta de existencias y ajustes por conteo, merma o error
justificado.

**Checklist:**

- [ ] Filtrar por nombre.
- [ ] Filtrar por categoría y código.
- [ ] Filtrar por estado de stock.
- [ ] Solicitar motivo del ajuste.
- [ ] Mostrar valor anterior y nuevo.
- [ ] Guardar usuario y fecha del ajuste.

**Dependencias:** S-01-T-15, S-01-T-17.

---

# Fase 2 — Ventas, tickets, proveedores y reportes

Esta fase habilita la operación diaria de venta y la información para tomar
decisiones sobre compras y productos.

# Punto de venta y tickets — HU-03, HU-04 y HU-05

## S-02-T-01 — Buscar productos para caja

**Responsable:** CI · **Apoyo:** A  
**Lista inicial:** Backlog  
**Etiquetas:** Frontend, Backend, Alta prioridad

**Descripción:** Crear búsqueda rápida por nombre, categoría y código de barras,
mostrando precio y existencia.

**Checklist:**

- [ ] Buscar por nombre.
- [ ] Filtrar por categoría.
- [ ] Buscar por código.
- [ ] Mostrar precio y existencia.
- [ ] Identificar productos sin stock.
- [ ] Agregar producto a la venta.

**Dependencias:** S-01-T-12, S-01-T-13.

## S-02-T-02 — Crear carrito y cálculo de venta

**Responsable:** CI · **Apoyo:** C  
**Lista inicial:** Backlog  
**Etiquetas:** Frontend, Backend, Alta prioridad

**Descripción:** Construir el carrito de caja con cantidades, subtotal, total,
pago recibido y cambio.

**Checklist:**

- [ ] Agregar y quitar productos.
- [ ] Cambiar cantidades.
- [ ] Calcular subtotal y total.
- [ ] Capturar pago recibido.
- [ ] Calcular cambio.
- [ ] Impedir pago insuficiente.
- [ ] Impedir vender más existencias.

**Dependencias:** S-02-T-01, S-01-T-15.

## S-02-T-03 — Registrar venta y descontar inventario

**Responsable:** C · **Apoyo:** CI  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Base de datos, Alta prioridad

**Descripción:** Guardar la venta y descontar el inventario en una sola operación.

**Checklist:**

- [ ] Generar folio único.
- [ ] Guardar cajero, fecha y totales.
- [ ] Guardar detalle de artículos.
- [ ] Descontar existencias una sola vez.
- [ ] Revertir la operación si ocurre un error.

**Dependencias:** S-01-T-15, S-02-T-02.

## S-02-T-04 — Generar e imprimir ticket

**Responsable:** CI · **Apoyo:** AL  
**Lista inicial:** Backlog  
**Etiquetas:** Frontend, Alta prioridad

**Descripción:** Generar un comprobante con folio, artículos, cantidades, precios,
total, pago y cambio.

**Checklist:**

- [ ] Mostrar folio y fecha.
- [ ] Mostrar datos del negocio.
- [ ] Mostrar artículos y cantidades.
- [ ] Mostrar total, pago y cambio.
- [ ] Preparar vista para impresión.
- [ ] Consultar ticket por folio.

**Dependencias:** S-02-T-03.

## S-02-T-05 — Integrar catálogo público y carrito existente

**Responsable:** A · **Apoyo:** CI  
**Lista inicial:** Backlog  
**Etiquetas:** Frontend, Integración

**Descripción:** Conectar las páginas públicas actuales con el catálogo central,
evitando productos, precios o reglas duplicadas.

**Checklist:**

- [ ] Conectar categorías públicas.
- [ ] Usar precios del catálogo central.
- [ ] Validar existencias en el carrito.
- [ ] Conservar búsqueda y filtros útiles.
- [ ] Revisar vista móvil y escritorio.

**Dependencias:** S-01-T-14, S-02-T-01.

---

# Proveedores — HU-09 — Fase 2

## S-02-T-06 — Crear directorio de proveedores

**Responsable:** CI · **Apoyo:** C  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Frontend

**Descripción:** Crear alta, consulta, edición y desactivación de proveedores.

**Checklist:**

- [ ] Guardar nombre y teléfono.
- [ ] Guardar datos de contacto.
- [ ] Registrar productos que surte.
- [ ] Validar campos obligatorios.
- [ ] Permitir solo acceso administrativo.
- [ ] Evitar eliminación física de proveedores usados.

**Dependencias:** S-01-T-05, S-01-T-06.

## S-02-T-07 — Relacionar proveedores con productos

**Responsable:** C · **Apoyo:** CI  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Base de datos

**Descripción:** Permitir consultar qué productos surte cada proveedor y qué
proveedores pueden surtir un producto.

**Checklist:**

- [ ] Crear relación proveedor-producto.
- [ ] Evitar relaciones duplicadas.
- [ ] Consultar productos por proveedor.
- [ ] Consultar proveedores por producto.
- [ ] No modificar existencias al crear la relación.

**Dependencias:** S-02-T-06, S-01-T-12.

## S-02-T-08 — Consultar entradas por proveedor

**Responsable:** CI · **Apoyo:** AL  
**Lista inicial:** Backlog  
**Etiquetas:** Frontend, Reportes

**Descripción:** Mostrar historial de entradas filtrable por proveedor y periodo.

**Checklist:**

- [ ] Filtrar por proveedor.
- [ ] Filtrar por fechas.
- [ ] Mostrar cantidades y costos.
- [ ] Mostrar totales.
- [ ] Identificar entradas canceladas o ajustadas.

**Dependencias:** S-01-T-16, S-02-T-06.

---

# Reportes — HU-07 y HU-08 — Fase 2

## S-02-T-09 — Definir métricas financieras

**Responsable:** P · **Apoyo:** AL, CI  
**Lista inicial:** Backlog  
**Etiquetas:** Análisis, Reportes

**Descripción:** Acordar fórmulas de ingresos, costos, ganancia, margen,
productos más vendidos y periodos.

**Checklist:**

- [ ] Definir ingreso total.
- [ ] Definir costo total.
- [ ] Definir ganancia neta.
- [ ] Definir ventas diarias, semanales y mensuales.
- [ ] Definir tratamiento de cancelaciones y devoluciones.
- [ ] Validar ejemplos manuales con el cliente.

**Dependencias:** S-01-T-01, S-01-T-05.

## S-02-T-10 — Crear reporte de ventas y ganancias

**Responsable:** AL · **Apoyo:** C  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Reportes, Alta prioridad

**Descripción:** Crear reporte por día, semana, mes o rango personalizado.

**Checklist:**

- [ ] Seleccionar periodo.
- [ ] Mostrar ingresos.
- [ ] Mostrar costos.
- [ ] Mostrar ganancia neta.
- [ ] Mostrar cantidad de ventas.
- [ ] Comparar resultados con datos conocidos.

**Dependencias:** S-02-T-03, S-02-T-09.

## S-02-T-11 — Crear ranking de productos vendidos

**Responsable:** AL · **Apoyo:** C, CI  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Reportes

**Descripción:** Mostrar productos con mayor y menor volumen de ventas en un
rango de fechas.

**Checklist:**

- [ ] Filtrar por rango.
- [ ] Ordenar por cantidad.
- [ ] Ordenar por importe.
- [ ] Mostrar productos sin ventas.
- [ ] Validar ranking con datos de prueba.

**Dependencias:** S-02-T-03, S-02-T-09.

## S-02-T-12 — Imprimir y exportar reportes

**Responsable:** AL · **Apoyo:** A  
**Lista inicial:** Backlog  
**Etiquetas:** Reportes, Frontend

**Descripción:** Preparar reportes para impresión y exportación, respetando los
permisos del usuario.

**Checklist:**

- [ ] Incluir periodo y filtros.
- [ ] Incluir fecha de generación.
- [ ] Coincidir con los datos de pantalla.
- [ ] Preparar vista imprimible.
- [ ] Validar permisos de exportación.

**Dependencias:** S-02-T-10, S-02-T-11.

---

# Fase 3 — Respaldos, pruebas, documentación y entrega

Esta fase asegura la operación, valida el sistema completo y prepara la
entrega al cliente.

# Respaldos — HU-10 — Fase 3

## S-03-T-01 — Diseñar estrategia de respaldo

**Responsable:** AL · **Apoyo:** C  
**Lista inicial:** Backlog  
**Etiquetas:** Seguridad, Análisis

**Descripción:** Definir frecuencia, ubicación, formato, retención y recuperación
de respaldos.

**Checklist:**

- [ ] Definir información incluida.
- [ ] Definir ubicación.
- [ ] Definir frecuencia.
- [ ] Definir retención.
- [ ] Definir quién puede respaldar y restaurar.
- [ ] Documentar comprobación de integridad.

**Dependencias:** S-01-T-03, S-01-T-05.

## S-03-T-02 — Implementar respaldo con un clic

**Responsable:** C · **Apoyo:** AL  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Seguridad, Alta prioridad

**Descripción:** Permitir al administrador crear un respaldo local y conocer su
resultado.

**Checklist:**

- [ ] Mostrar botón de respaldo.
- [ ] Restringirlo al administrador.
- [ ] Generar identificador y fecha.
- [ ] Mostrar ubicación o identificador.
- [ ] Informar claramente los errores.
- [ ] No mostrar éxito si el respaldo falló.

**Dependencias:** S-03-T-01, S-01-T-10.

## S-03-T-03 — Probar restauración y contingencia

**Responsable:** AL · **Apoyo:** C  
**Lista inicial:** Backlog  
**Etiquetas:** Pruebas, Seguridad, Documentación

**Descripción:** Restaurar un respaldo de prueba en un ambiente separado y
documentar el procedimiento.

**Checklist:**

- [ ] Crear respaldo de prueba.
- [ ] Restaurarlo en ambiente separado.
- [ ] Recuperar usuarios y productos.
- [ ] Recuperar inventario y ventas.
- [ ] Registrar evidencia.
- [ ] Documentar el procedimiento.

**Dependencias:** S-03-T-02.

---

# Pruebas e integración — Fase 3

## S-03-T-04 — Crear matriz de pruebas

**Responsable:** P · **Apoyo:** AL  
**Lista inicial:** Backlog  
**Etiquetas:** Pruebas

**Descripción:** Crear casos de prueba para las diez historias, permisos,
cálculos, inventario, impresión y respaldos.

**Checklist:**

- [ ] Crear caso exitoso por historia.
- [ ] Crear caso de validación o error por historia.
- [ ] Definir datos de entrada.
- [ ] Definir resultado esperado.
- [ ] Definir evidencia requerida.

**Dependencias:** S-01-T-02, S-01-T-06.

## S-03-T-05 — Integrar módulos y flujo completo

**Responsable:** C · **Apoyo:** Todo el equipo  
**Lista inicial:** Backlog  
**Etiquetas:** Integración, Pruebas, Alta prioridad

**Descripción:** Integrar autenticación, catálogo, inventario, proveedores,
ventas, tickets, reportes y respaldos.

**Checklist:**

- [ ] Crear producto.
- [ ] Registrar entrada de mercancía.
- [ ] Verificar aumento de stock.
- [ ] Registrar una venta.
- [ ] Verificar descuento de stock.
- [ ] Consultar ticket y reporte.
- [ ] Crear y restaurar respaldo de prueba.

**Dependencias:** S-01-T-11, S-01-T-14, S-01-T-18, S-02-T-04, S-02-T-08, S-02-T-12, S-03-T-03.

## S-03-T-06 — Ejecutar pruebas funcionales y regresión

**Responsable:** AL · **Apoyo:** P  
**Lista inicial:** Backlog  
**Etiquetas:** Pruebas

**Descripción:** Ejecutar la matriz completa, registrar defectos y repetir las
pruebas después de corregirlos.

**Checklist:**

- [ ] Ejecutar pruebas funcionales.
- [ ] Ejecutar pruebas de permisos.
- [ ] Ejecutar pruebas de cálculos.
- [ ] Ejecutar pruebas de inventario.
- [ ] Ejecutar pruebas de impresión.
- [ ] Ejecutar pruebas de respaldo.
- [ ] Cerrar defectos críticos y bloqueantes.

**Dependencias:** S-03-T-04, S-03-T-05.

## S-03-T-07 — Revisar accesibilidad y diseño responsivo

**Responsable:** A · **Apoyo:** P  
**Lista inicial:** Backlog  
**Etiquetas:** Frontend, Pruebas

**Descripción:** Revisar navegación, etiquetas, contraste, tamaños de pantalla y
mensajes de las pantallas principales.

**Checklist:**

- [ ] Revisar navegación con teclado.
- [ ] Revisar etiquetas de formularios.
- [ ] Revisar contraste.
- [ ] Revisar mensajes de error.
- [ ] Probar móvil.
- [ ] Probar escritorio.

**Dependencias:** S-03-T-05.

## S-03-T-08 — Revisar seguridad y datos sensibles

**Responsable:** C · **Apoyo:** AL  
**Lista inicial:** Backlog  
**Etiquetas:** Seguridad, Pruebas

**Descripción:** Revisar permisos, sesiones, validaciones, exposición de datos y
configuración de producción.

**Checklist:**

- [ ] Probar rutas sin autenticación.
- [ ] Probar rutas con rol incorrecto.
- [ ] Revisar validación de entradas.
- [ ] Revisar manejo de sesiones.
- [ ] Buscar secretos en el repositorio.
- [ ] Revisar datos y respaldos de prueba.

**Dependencias:** S-03-T-05.

---

# Documentación y entrega — Fase 3

## S-03-T-09 — Crear manual de instalación y administración

**Responsable:** P · **Apoyo:** C  
**Lista inicial:** Backlog  
**Etiquetas:** Documentación

**Descripción:** Documentar instalación, configuración, usuarios, catálogo,
inventario, proveedores, respaldos y recuperación.

**Checklist:**

- [ ] Documentar requisitos.
- [ ] Documentar instalación.
- [ ] Documentar configuración.
- [ ] Documentar administración de usuarios.
- [ ] Documentar inventario y proveedores.
- [ ] Documentar respaldo y recuperación.
- [ ] Revisar el manual con la versión final.

**Dependencias:** S-03-T-05, S-03-T-03.

## S-03-T-10 — Crear manual de cajero

**Responsable:** CI · **Apoyo:** AL  
**Lista inicial:** Backlog  
**Etiquetas:** Documentación

**Descripción:** Documentar inicio de sesión, búsqueda, venta, cambio, ticket y
errores frecuentes.

**Checklist:**

- [ ] Documentar inicio de sesión.
- [ ] Documentar búsqueda de productos.
- [ ] Documentar registro de venta.
- [ ] Documentar cálculo de cambio.
- [ ] Documentar impresión de ticket.
- [ ] Agregar capturas o pasos numerados.
- [ ] Validar el manual con un usuario.

**Dependencias:** S-02-T-04, S-03-T-06.

## S-03-T-11 — Preparar capacitación

**Responsable:** AL · **Apoyo:** CI, P  
**Lista inicial:** Backlog  
**Etiquetas:** Documentación

**Descripción:** Preparar una sesión práctica para administrador y cajero.

**Checklist:**

- [ ] Crear agenda.
- [ ] Preparar datos de demostración.
- [ ] Practicar alta de producto.
- [ ] Practicar entrada y venta.
- [ ] Practicar reporte y respaldo.
- [ ] Registrar dudas y acuerdos.

**Dependencias:** S-03-T-09, S-03-T-10, S-03-T-06.

## S-03-T-12 — Preparar despliegue y entrega

**Responsable:** C · **Apoyo:** Todo el equipo  
**Lista inicial:** Backlog  
**Etiquetas:** Backend, Documentación, Alta prioridad

**Descripción:** Publicar o instalar la versión acordada y entregar el sistema
configurado de forma segura.

**Checklist:**

- [ ] Identificar versión entregada.
- [ ] Configurar ambiente de entrega.
- [ ] Crear usuarios iniciales de forma segura.
- [ ] Verificar inicio de sesión.
- [ ] Verificar flujo de venta.
- [ ] Entregar respaldo inicial.
- [ ] Entregar documentación.

**Dependencias:** S-03-T-06, S-03-T-07, S-03-T-08, S-03-T-09, S-03-T-11.

## S-03-T-13 — Obtener aceptación y cerrar proyecto

**Responsable:** P · **Apoyo:** Todo el equipo  
**Lista inicial:** Backlog  
**Etiquetas:** Documentación

**Descripción:** Realizar demostración final, obtener aceptación y convertir los
pendientes fuera de alcance en nuevas tarjetas.

**Checklist:**

- [ ] Demostrar las funciones incluidas.
- [ ] Registrar observaciones del cliente.
- [ ] Obtener aceptación.
- [ ] Crear tarjetas para pendientes.
- [ ] Guardar evidencias finales.
- [ ] Cerrar la entrega y archivar la evidencia.

**Dependencias:** S-03-T-12.

---

# Resumen de las 3 fases

## Fase 1 — Base del sistema

S-01-T-01, S-01-T-02, S-01-T-03, S-01-T-04, S-01-T-05, S-01-T-06, S-01-T-07, S-01-T-08,
S-01-T-09, S-01-T-10, S-01-T-11, S-01-T-12, S-01-T-13, S-01-T-14, S-01-T-15, S-01-T-16,
S-01-T-17 y S-01-T-18.

**Resultado esperado:** usuarios con acceso controlado, catálogo funcional y
existencias administrables con alertas de stock mínimo.

## Fase 2 — Operación de ventas y reportes

S-02-T-01, S-02-T-02, S-02-T-03, S-02-T-04, S-02-T-05, S-02-T-06, S-02-T-07, S-02-T-08,
S-02-T-09, S-02-T-10, S-02-T-11 y S-02-T-12.

**Resultado esperado:** el cajero puede vender, emitir tickets, descontar
inventario y consultar información de proveedores y ventas.

## Fase 3 — Seguridad operativa y entrega

S-03-T-01, S-03-T-02, S-03-T-03, S-03-T-04, S-03-T-05, S-03-T-06, S-03-T-07, S-03-T-08,
S-03-T-09, S-03-T-10, S-03-T-11, S-03-T-12 y S-03-T-13.

**Resultado esperado:** sistema probado, respaldado, documentado y validado por
el cliente.

---

# Relación con las historias de usuario

| Historia | Tarjetas |
|---|---|
| HU-01 — Registro de productos | S-01-T-12, S-01-T-13, S-01-T-14 |
| HU-02 — Entradas de mercancía | S-01-T-15, S-01-T-16, S-02-T-06 |
| HU-03 — Ventas en punto de venta | S-02-T-01, S-02-T-02, S-02-T-03 |
| HU-04 — Consulta de precios y existencias | S-01-T-18, S-02-T-01 |
| HU-05 — Ticket de compra | S-02-T-04 |
| HU-06 — Alertas de stock mínimo | S-01-T-17 |
| HU-07 — Reportes de ventas y ganancias | S-02-T-09, S-02-T-10, S-02-T-12 |
| HU-08 — Productos más vendidos | S-02-T-09, S-02-T-11 |
| HU-09 — Directorio de proveedores | S-02-T-06, S-02-T-07, S-02-T-08 |
| HU-10 — Respaldo de base de datos | S-03-T-01, S-03-T-02, S-03-T-03 |

## Nota sobre el prototipo existente

El repositorio ya tiene páginas públicas, categorías, búsqueda, filtros,
preguntas frecuentes y carrito. Ese código puede reutilizarse como referencia,
pero las tarjetas comienzan desde cero para el sistema completo. Antes de cerrar
S-02-T-05 se debe comprobar que el catálogo público use una única fuente de datos,
que el carrito valide existencias y que ninguna función administrativa quede
expuesta al cliente final.
