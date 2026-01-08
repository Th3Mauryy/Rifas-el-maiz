# 🎯 Sistema de Sorteos

Sistema completo de gestión de sorteos con panel de administración, notificaciones por email, ruleta animada y más.

## 🚀 Deploy en Vercel

### 1. Preparar el repositorio

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/tu-usuario/tu-repo.git
git push -u origin main
```

### 2. Importar en Vercel

1. Ve a [vercel.com](https://vercel.com)
2. **Import Project** → Selecciona tu repositorio
3. **Framework Preset**: Vite
4. **Build Command**: `npm run build`
5. **Output Directory**: `dist`

### 3. Configurar Variables de Entorno en Vercel

En Vercel, ve a **Settings → Environment Variables** y copia el contenido de tu archivo `.env` local.

**⚠️ IMPORTANTE**: Cambia `VITE_ADMIN_PASSWORD` a una contraseña segura en producción.

### 4. Deploy

Click en **Deploy** y espera. Vercel construirá y desplegará tu aplicación.

---

## 💻 Desarrollo Local

### Instalación

```bash
npm install
```

### Configurar Variables de Entorno

El archivo `.env` ya está configurado con tus credenciales. **NO lo subas a Git.**

### Ejecutar

```bash
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173)

---

## 📦 Tecnologías

- **React 18** + **Vite 7.3.1**
- **Tailwind CSS 3.4.1**
- **Firebase** (Firestore + Auth)
- **EmailJS** (Notificaciones)
- **React Router DOM**
- **jsPDF** (Generación de PDFs)
- **React Icons**

---

## 🔐 Seguridad

### ✅ Datos Protegidos

Todos los datos sensibles están en variables de entorno y **NO se suben a Git**:
- Firebase credentials
- EmailJS credentials
- Contraseña de admin
- Número de WhatsApp

### 📁 Archivos Ignorados por Git

- `.env` (credenciales)
- `node_modules`
- `dist`
- `.vercel`
- `.firebase`

---

## 🎨 Características

### Panel de Administración (`/admin`)
- ✅ Crear/Editar/Eliminar sorteos
- ✅ Gestionar reservaciones (Aprobar/Rechazar)
- ✅ Ruleta animada para seleccionar ganador
- ✅ Exportar participantes a PDF
- ✅ Historial de sorteos finalizados
- ✅ Filtros por estado (Activos/Finalizados/Todos)
- ✅ Enviar mensajes por WhatsApp
- ✅ Copiar links de sorteos

### Página Pública (`/sorteo/:id`)
- ✅ Selección visual de números disponibles
- ✅ Contador regresivo hasta la fecha límite
- ✅ Formulario de reserva con validación
- ✅ Diseño totalmente responsive

### Notificaciones Automáticas
- ✅ Email al aprobar un pago
- ✅ Email al ganador del sorteo
- ✅ Integración con WhatsApp

---

## 📱 Credenciales de Acceso

### Panel de Admin
- **URL**: `tu-dominio.vercel.app/admin`
- **Email**: `admin@sorteos.com`
- **Password**: `Admin123!` (Cambiar en producción)

---

## 🔧 Configuración Adicional

### EmailJS (Ya configurado)

Si necesitas cambiar algo:
1. Ve a [emailjs.com](https://emailjs.com)
2. Tus templates:
   - **Pago Aprobado**: `template_g6hoedr`
   - **Ganador**: `template_ewixf6b`
3. Service ID: `service_bud64lo`

Documentación completa en: `CONFIGURACION_NOTIFICACIONES.md`

### Firebase (Ya configurado)

Proyecto: `sorteosmaiz`
- Firestore: Base de datos
- Authentication: Email/Password

---

## 📋 Comandos Útiles

```bash
# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview del build
npm run preview

# Lint
npm run lint
```

---

## 🐛 Troubleshooting

### Emails no llegan
- Verifica que `To Email` en EmailJS tenga: `{{to_email}}`
- Revisa la consola del navegador (F12)
- Confirma que las variables de entorno estén en Vercel

### Error 404 en rutas en Vercel
- ✅ Ya incluido `vercel.json` para routing

### Firebase no conecta
- Verifica que todas las variables `VITE_FIREBASE_*` estén en Vercel

---

## 📄 Archivos Importantes

- `.env` - Variables de entorno (NO subir a Git)
- `.env.example` - Plantilla de variables
- `vercel.json` - Configuración de Vercel
- `.gitignore` - Archivos excluidos de Git
- `CONFIGURACION_NOTIFICACIONES.md` - Guía de EmailJS

---

## 🚀 Próximos Pasos para Deploy

1. **Crear repositorio en GitHub**
2. **Subir código** (los datos sensibles ya están protegidos)
3. **Importar en Vercel**
4. **Copiar variables de entorno** del archivo `.env` a Vercel
5. **Deploy**

¡Listo! 🎉

---

## 👤 Información

- **Proyecto**: Sistema de Sorteos
- **Año**: 2026
- **WhatsApp Soporte**: 523123108241

