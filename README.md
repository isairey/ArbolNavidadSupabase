# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration
<div align="center">

# 🎄 Mi Árbol de Navidad

**Un árbol, muchos regalos y recuerdos por descubrir.**

Aplicación web interactiva donde cada persona puede crear su propio árbol de Navidad, compartirlo con amigos y familiares y recibir regalos digitales personalizados con mensajes especiales que se revelan el 25 de diciembre.

![Estado](https://img.shields.io/badge/Estado-En%20desarrollo-yellow?style=for-the-badge)
![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-Typed-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Build%20Tool-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Backend-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-Deployment-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

---

## Descripción

**Mi Árbol de Navidad** es una aplicación web interactiva diseñada para compartir la magia de la Navidad mediante árboles digitales personalizados y regalos virtuales.

Cada usuario puede crear su propio árbol navideño y compartir un enlace con sus amigos, familiares o personas especiales para que puedan dejarle regalos digitales.

Los visitantes pueden personalizar sus regalos seleccionando diferentes formas, colores, texturas y listones, además de escribir mensajes personales que acompañarán cada obsequio.

Los regalos permanecen cerrados hasta el 25 de diciembre, fecha en la que el propietario del árbol puede descubrirlos y leer los mensajes que otras personas le dejaron.

La plataforma busca convertir una tradición navideña en una experiencia digital interactiva, especial y compartida.

## Características principales

### 🎄 Creación de árboles

- Creación de árboles navideños personalizados.
- Generación de un enlace único para cada árbol.
- Página individual para cada propietario.
- Personalización de la experiencia navideña.
- Administración privada del árbol.

### 🎁 Regalos personalizados

Los visitantes pueden crear regalos digitales mediante diferentes opciones de personalización:

- Diferentes formas de envoltura.
- Selección de colores.
- Texturas decorativas.
- Diferentes estilos de listones.
- Nombre de la persona que envía el regalo.
- Posibilidad de enviar regalos anónimos.
- Mensajes personales para el destinatario.

### 🔗 Compartir árbol

- Generación de enlaces únicos.
- Enlace público para recibir regalos.
- Enlace privado para administrar el árbol.
- Acceso de invitados sin necesidad de crear una cuenta.
- Facilidad para compartir mediante redes sociales y aplicaciones de mensajería.

### 💌 Mensajes especiales

Cada regalo puede incluir un mensaje personal que el destinatario podrá descubrir cuando llegue el momento de abrirlo.

Los mensajes pueden contener felicitaciones, buenos deseos, recuerdos y palabras especiales.

### 🎅 Revelación navideña

Los regalos permanecen cerrados hasta el 25 de diciembre.

Cuando llega la fecha de revelación:

- Los regalos pueden abrirse individualmente.
- Se muestran animaciones de apertura.
- El destinatario descubre quién envió cada regalo.
- Se revela el mensaje especial.
- Se conserva la experiencia de descubrir cada sorpresa.

## Flujo de funcionamiento

```text
             MI ÁRBOL DE NAVIDAD
                      │
                      ▼
             Crear árbol navideño
                      │
                      ▼
             Generar enlaces únicos
                      │
             ┌────────┴────────┐
             ▼                 ▼
       Enlace público     Enlace privado
             │                 │
             ▼                 ▼
       Los invitados      Administrar árbol
       visitan el árbol
             │
             ▼
       Crear un regalo
             │
             ▼
       Personalizar regalo
       ├── Forma
       ├── Color
       ├── Textura
       └── Listón
             │
             ▼
       Escribir mensaje
             │
             ▼
       Enviar regalo
             │
             ▼
       Regalo permanece cerrado
             │
             ▼
       25 DE DICIEMBRE
             │
             ▼
       Abrir regalos
             │
             ▼
       Descubrir mensajes
```

## Tecnologías utilizadas

| Tecnología | Función |
|---|---|
| React | Desarrollo de interfaces de usuario. |
| TypeScript | Tipado estático y mantenibilidad. |
| Vite | Herramienta de desarrollo y compilación. |
| Supabase | Backend y servicios de datos. |
| PostgreSQL | Base de datos relacional. |
| Supabase Storage | Almacenamiento de recursos multimedia. |
| Supabase Auth | No requerido para el flujo de usuarios. |
| Row Level Security | Protección y control de acceso a los datos. |
| Supabase Functions | Lógica de negocio y operaciones controladas. |
| Framer Motion | Animaciones e interacciones. |
| Lucide React | Iconografía. |
| Vercel | Despliegue de la aplicación web. |
| Git | Control de versiones. |

## Arquitectura general

La aplicación utiliza una arquitectura web moderna basada en React y Supabase.

```text
MI ÁRBOL DE NAVIDAD
│
├── FRONTEND
│   │
│   ├── React
│   ├── TypeScript
│   ├── Vite
│   ├── Framer Motion
│   └── Lucide React
│
├── BACKEND
│   │
│   └── Supabase
│       ├── PostgreSQL
│       ├── Storage
│       ├── Row Level Security
│       └── Database Functions
│
└── DEPLOYMENT
    │
    └── Vercel
        └── Aplicación web
```

## Estructura del proyecto

El proyecto sigue una arquitectura modular organizada por funcionalidades para facilitar el mantenimiento y la escalabilidad.

```text
src/
│
├── app/
│   ├── routes/
│   └── providers/
│
├── features/
│   ├── trees/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── services/
│   │
│   ├── ownership/
│   │
│   ├── gifts/
│   │   ├── components/
│   │   ├── hooks/
│   │   └── services/
│   │
│   ├── sharing/
│   │
│   └── christmas/
│
├── components/
│
├── hooks/
│
├── services/
│
├── types/
│
├── utils/
│
└── assets/
```

## Rutas principales

| Ruta | Funcionalidad |
|---|---|
| `/` | Página principal. |
| `/crear` | Creación de un árbol navideño. |
| `/a/:slug` | Visualización del árbol público. |
| `/a/:slug/regalar` | Creación y personalización de regalos. |
| `/gestionar/:slug` | Administración privada del árbol. |

## Base de datos

La persistencia de información se gestiona mediante Supabase y PostgreSQL.

Las principales entidades contempladas son:

| Tabla | Responsabilidad |
|---|---|
| `profiles` | Información de propietarios, si aplica. |
| `christmas_trees` | Información y configuración de los árboles. |
| `gifts` | Registro y personalización de regalos. |
| `gift_messages` | Mensajes asociados a los regalos. |
| `christmas_settings` | Configuración de fechas y reglas navideñas. |

La protección de los datos se implementa mediante políticas de Row Level Security (RLS) y funciones de base de datos.

La fecha de revelación debe validarse desde el backend y la base de datos, evitando depender exclusivamente de la lógica del navegador.

## Privacidad y seguridad

La aplicación no requiere que los invitados creen cuentas ni inicien sesión para enviar regalos.

El acceso administrativo del propietario se realiza mediante un mecanismo privado asociado al árbol.

Se contemplan las siguientes medidas:

- Enlaces públicos para recibir regalos.
- Acceso privado para administrar árboles.
- Validación de permisos en el backend.
- Políticas RLS para proteger la información.
- Protección de los mensajes y regalos antes de la fecha de revelación.
- Separación entre acceso público y administración privada.

## Instalación y configuración

### Requisitos previos

- Node.js.
- npm.
- Git.
- Proyecto de Supabase.

### 1. Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
```

### 2. Acceder al proyecto

```bash
cd NOMBRE_DEL_PROYECTO
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar variables de entorno

Crear un archivo `.env.local` en la raíz del proyecto.

```env
VITE_SUPABASE_URL=https://TU_PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA
```

**Importante:** Nunca incluir claves privadas o `service_role` de Supabase en el frontend.

### 5. Ejecutar en desarrollo

```bash
npm run dev
```

### 6. Generar compilación de producción

```bash
npm run build
```

### 7. Previsualizar producción

```bash
npm run preview
```

## Despliegue

La aplicación está diseñada para desplegarse mediante Vercel.

El proceso contempla:

1. Conectar el repositorio de GitHub con Vercel.
2. Configurar las variables de entorno.
3. Ejecutar la compilación de producción.
4. Publicar la aplicación web.
5. Configurar las rutas para navegación directa mediante enlaces compartidos.

## Estado del proyecto

![En desarrollo](https://img.shields.io/badge/Proyecto-En%20desarrollo-yellow?style=for-the-badge)

El proyecto se encuentra en desarrollo, con funcionalidades orientadas a la creación de árboles personalizados, recepción de regalos digitales y revelación de mensajes durante la celebración navideña.

## Autores

Desarrollado por:

- **Isaí Reyes Peña** — [@isairey](https://github.com/isairey)
- **Irving** — [@irvzr16](https://github.com/irvzr16)

---

<div align="center">

🎄 **MI ÁRBOL DE NAVIDAD** 🎄

*Un pequeño regalo puede convertirse en un gran recuerdo.*

**La magia está en compartir.**

</div>
