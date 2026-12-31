> **Aviso de vigencia (31-12-2026):** este documento se conserva como referencia histórica y puede contener decisiones o contratos desactualizados. Para el programa de transformación, consulta primero [MASTER_TRANSFORMATION_PLAN.md](./MASTER_TRANSFORMATION_PLAN.md), [AUDIT_BASELINE_2026-12-31.md](./AUDIT_BASELINE_2026-12-31.md), [TARGET_ARCHITECTURE.md](./TARGET_ARCHITECTURE.md), [DATA_API_SECURITY_AUDIT.md](./DATA_API_SECURITY_AUDIT.md) y [DESIGN_SYSTEM_DIRECTION.md](./DESIGN_SYSTEM_DIRECTION.md). No implementar cambios basándose únicamente en este documento sin reconciliarlo con el código y las migraciones actuales.

---

# DATABASE.md

# BeautyFlow - Diseño de Base de Datos

Versión: MVP + Escalabilidad Futura

Motor recomendado:

* PostgreSQL

Objetivo:

* Cumplir Tercera Forma Normal (3FN)
* Escalable
* Multi-profesional
* Preparada para futuras categorías (pestañas, cejas, maquillaje, etc.)
* Compatible con SaaS

---

# Convenciones

## Claves Primarias

Todas las tablas:

```text
id UUID PRIMARY KEY
```

---

## Fechas

```text
created_at
updated_at
```

---

## Soft Delete

Donde aplique:

```text
deleted_at
```

---

# TABLA: roles

Propósito:

Controlar permisos del sistema.

Campos:

```text
id
nombre
descripcion
created_at
updated_at
```

Ejemplos:

```text
SUPERADMIN

PROFESIONAL

CLIENTE

TESTER
```

---

# TABLA: usuarios

Propósito:

Autenticación general.

Campos:

```text
id
rol_id
nombre
apellido
email
telefono
password_hash
foto_perfil
activo
email_verificado
ultimo_acceso
created_at
updated_at
```

Relaciones:

```text
usuarios
    └── roles
```

---

# TABLA: provincias

Propósito:

Evitar repetir nombres de provincias.

Campos:

```text
id
nombre
```

Ejemplos:

```text
Santiago de Cuba
La Habana
Matanzas
Camagüey
```

---

# TABLA: municipios

Campos:

```text
id
provincia_id
nombre
```

Relaciones:

```text
municipios
    └── provincias
```

---

# TABLA: categorias_profesionales

Preparada para expansión futura.

Campos:

```text
id
nombre
descripcion
activa
```

Ejemplos:

```text
Manicurista

Lashista

Especialista en Cejas

Pedicurista

Maquillista
```

Inicialmente:

```text
Solo Manicurista
```

---

# TABLA: perfiles_profesionales

Propósito:

Información comercial.

Campos:

```text
id
usuario_id
categoria_id
municipio_id

nombre_negocio

descripcion

whatsapp

direccion_referencia

foto_portada

estado_publicacion

visible

created_at
updated_at
```

Estados:

```text
ACTIVO

PAUSADO

SUSPENDIDO
```

---

# TABLA: planes

Propósito:

Planes del SaaS.

Campos:

```text
id
nombre
descripcion
duracion_dias
precio
descuento_porcentaje
activo
```

Ejemplos:

```text
Mensual

Trimestral

Semestral

Anual
```

---

# TABLA: suscripciones

Campos:

```text
id

perfil_id

plan_id

fecha_inicio

fecha_fin

estado

renovacion_manual

created_at
updated_at
```

Estados:

```text
ACTIVA

VENCIDA

CANCELADA
```

---

# TABLA: beneficios_especiales

Propósito:

Usuarios gratuitos.

Campos:

```text
id

perfil_id

tipo

motivo

fecha_inicio

fecha_fin

activo
```

Tipos:

```text
TESTER

PROMOCIONAL

INVITADO

EXENTO_PAGO
```

Ejemplos:

* Tu novia.
* Tus amigas.
* Primeros 20 usuarios.
* Testers.

No visible para usuarios.

Solo superadmin.

---

# TABLA: servicios

Propósito:

Servicios ofrecidos.

Campos:

```text
id

perfil_id

nombre

descripcion

precio_base

duracion_minutos

activo

created_at
updated_at
```

Ejemplos:

```text
Acrílicas Cortas

Polygel Largo

Gel Mediano

Relleno
```

---

# TABLA: catalogos

Propósito:

Trabajos publicados.

Campos:

```text
id

perfil_id

titulo

descripcion

precio_referencia

activo

created_at
updated_at
```

---

# TABLA: catalogo_imagenes

Campos:

```text
id

catalogo_id

url_imagen

orden
```

---

# TABLA: clientes_favoritos

Propósito:

Seguir profesionales.

Campos:

```text
id

cliente_id

perfil_id

created_at
```

---

# TABLA: disponibilidad

Tabla clave del sistema.

Campos:

```text
id

perfil_id

fecha

hora_inicio

hora_fin

estado

created_at
updated_at
```

Estados:

```text
DISPONIBLE

RESERVADO

BLOQUEADO
```

---

# Restricción Crítica

Nunca pueden existir dos reservas sobre el mismo horario.

Restricción lógica:

```text
perfil_id
fecha
hora_inicio
```

deben ser únicos cuando estado sea:

```text
RESERVADO
```

---

# TABLA: reservas

Campos:

```text
id

perfil_id

cliente_id

servicio_id

disponibilidad_id

estado

notas_cliente

foto_referencia

cancelada_por

fecha_cancelacion

created_at
updated_at
```

Estados:

```text
PENDIENTE

CONFIRMADA

COMPLETADA

CANCELADA
```

Cancelada_por:

```text
CLIENTE

PROFESIONAL
```

---

# TABLA: valoraciones

Campos:

```text
id

reserva_id

cliente_id

perfil_id

puntuacion

comentario

created_at
```

Rango:

```text
1-5 estrellas
```

---

# TABLA: notificaciones

Campos:

```text
id

usuario_id

titulo

mensaje

tipo

leida

created_at
```

Tipos:

```text
INFO

SUCCESS

WARNING

ERROR
```

Ejemplos:

```text
Nueva reserva

Reserva cancelada

Pago registrado

Suscripción próxima a vencer
```

---

# TABLA: pagos

Propósito:

Control administrativo.

Campos:

```text
id

perfil_id

suscripcion_id

monto

metodo_pago

referencia

fecha_pago

aprobado_por

estado

created_at
```

Métodos:

```text
Transferencia

Efectivo
```

Estados:

```text
PENDIENTE

APROBADO

RECHAZADO
```

---

# TABLA: feature_flags

Propósito:

Funciones beta.

Campos:

```text
id

nombre

descripcion

activo

created_at
```

Ejemplos:

```text
nuevo_calendario

ia_disenos

chat_interno
```

---

# TABLA: acceso_features

Campos:

```text
id

usuario_id

feature_id

created_at
```

Permite:

```text
Solo testers

Solo superadmin

Solo usuarios seleccionados
```

---

# TABLA: auditoria

Propósito:

Registro de acciones.

Campos:

```text
id

usuario_id

accion

tabla_afectada

registro_id

detalle

created_at
```

Ejemplos:

```text
Reserva creada

Reserva cancelada

Pago aprobado

Perfil suspendido
```

---

# RELACIONES PRINCIPALES

```text
roles
└── usuarios

usuarios
└── perfiles_profesionales

categorias_profesionales
└── perfiles_profesionales

provincias
└── municipios

municipios
└── perfiles_profesionales

perfiles_profesionales
├── servicios
├── catalogos
├── disponibilidad
├── reservas
├── valoraciones
├── suscripciones
└── pagos

catalogos
└── catalogo_imagenes

reservas
├── clientes
├── servicios
└── disponibilidad

usuarios
└── notificaciones
```

---

# NORMALIZACIÓN

## Primera Forma Normal

Cumplida.

No existen listas dentro de columnas.

---

## Segunda Forma Normal

Cumplida.

Todos los atributos dependen de la clave primaria.

---

## Tercera Forma Normal

Cumplida.

No existen dependencias transitivas.

Ejemplo:

Provincia y municipio se almacenan en tablas independientes.

Categorías separadas.

Planes separados.

Roles separados.

---

# ÍNDICES RECOMENDADOS

```text
usuarios(email)

perfiles_profesionales(usuario_id)

reservas(perfil_id)

reservas(cliente_id)

disponibilidad(perfil_id, fecha)

valoraciones(perfil_id)

suscripciones(perfil_id)

notificaciones(usuario_id)
```

---

# PREPARACIÓN PARA ESCALAR

Preparado para:

* Manicuristas
* Lashistas
* Cejas
* Pedicura
* Maquillaje
* Nuevos servicios futuros

Sin modificar estructura principal.

---

# FUENTE DE VERDAD

La base de datos es la única fuente de verdad.

Nunca confiar únicamente en:

* React
* Navegador
* Estado local

Toda validación crítica debe realizarse en backend y PostgreSQL.
