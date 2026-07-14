# Hora Salud Comunica — Sistema de difusión de notificaciones

Sistema de gestión y envío programado de difusiones (avisos/recordatorios de salud) a múltiples canales: **web push**, **app móvil (push)**, **WhatsApp** y **SMS**. Un administrador crea una "difusión" desde el panel web y un scheduler en background la despacha automáticamente según la frecuencia configurada (diaria, semanal, mensual, anual).

## Arquitectura

- **React (panel admin)** llama al **Django REST API**, donde se hace el CRUD de difusiones.
- El **scheduler de Django** (APScheduler) revisa periódicamente las difusiones activas y, según su `canal`, despacha a:
  - **Firebase Cloud Messaging** — push al navegador (canal `web`) o a la app Flutter (canal `app`).
  - **Microservicio Node/Twilio** (`servidor-imagenes/`) — WhatsApp (canal `whatsapp`) y SMS (canal `callcenter`).
- La **app Flutter** (`hs_difusiones/`) recibe las notificaciones push del canal `app`.

- **`django_crud_api/` + `difusiones/`** — Backend Django + DRF. Expone el CRUD de difusiones y dos endpoints para disparar notificaciones FCM (`enviarNotificacionV1`, `enviarNotificacionApp`). `difusiones/schedule.py` corre un `BackgroundScheduler` (APScheduler) que revisa las difusiones activas y las envía por el canal correspondiente.
- **`frontend_proyecto_difusiones/`** — Panel de administración en React 19 + Vite + Tailwind. Permite crear, listar, editar y borrar difusiones. Recibe push notifications vía Firebase Cloud Messaging (service worker en `public/firebase-messaging-sw.js`).
- **`servidor-imagenes/`** — Microservicio Node/Express que expone endpoints para subir/borrar archivos y para enviar WhatsApp/SMS a través de Twilio.
- **`hs_difusiones/`** — App cliente en Flutter (Android/iOS/web/desktop) que recibe las notificaciones push del canal `app`.

## Requisitos

- Python 3.11+
- Node.js 18+
- PostgreSQL
- Flutter SDK (solo si quieres correr la app móvil)
- Una cuenta de Firebase (proyecto propio) y credenciales de Twilio si quieres probar los canales de push/WhatsApp/SMS con datos reales

## Puesta en marcha

### 1. Backend (Django)

```bash
python -m venv venv
venv\Scripts\activate        # o source venv/bin/activate en Linux/Mac
pip install -r requirements.txt

cp .env.example .env         # completar con tus valores
```

Variables relevantes en `.env` (ver `.env.example`):

| Variable | Descripción |
|---|---|
| `DJANGO_SECRET_KEY` | Generar una propia, nunca reusar la de ejemplo |
| `DJANGO_DEBUG` | `True` en desarrollo |
| `DB_*` | Credenciales de tu PostgreSQL local |
| `CORS_ALLOWED_ORIGINS` | Origen del frontend (por defecto `http://localhost:5173`) |
| `FIREBASE_SERVICE_ACCOUNT_KEY_PATH` | Ruta a tu propio `serviceAccountKey.json` de Firebase (ver más abajo) |
| `FCM_TOKEN_WEB` / `FCM_TOKEN_FLUTTER` | Tokens de dispositivo de prueba para los canales `web`/`app` |
| `NOTIFICATION_PHONE` | Número destino (formato E.164 sin `+`) para los canales `whatsapp`/`callcenter` |

Firebase Admin SDK requiere un `serviceAccountKey.json` real (no se incluye en el repo por seguridad). Descárgalo desde tu propio proyecto de Firebase → *Configuración del proyecto → Cuentas de servicio → Generar nueva clave privada*, y guárdalo donde apunte `FIREBASE_SERVICE_ACCOUNT_KEY_PATH` (ver estructura de referencia en `difusiones/serviceAccountKey.example.json`).

```bash
python manage.py migrate
python manage.py runserver
```

### 2. Frontend (React)

```bash
cd frontend_proyecto_difusiones
npm install
cp .env.example .env         # completar con la config web de tu proyecto Firebase
npm run dev
```

> La config de Firebase para web no es secreta por diseño (Google la protege con reglas de seguridad y restricciones de la API key, no ocultándola), por eso también aparece hardcodeada en `public/firebase-messaging-sw.js` — un service worker no puede leer variables de entorno de Vite en build time.

### 3. Microservicio de imágenes / Twilio (Node)

```bash
cd servidor-imagenes
npm install
cp .env.example .env         # completar con tus credenciales de Twilio
node servidor.js
```

### 4. App Flutter (opcional)

```bash
cd hs_difusiones
flutter pub get
flutter run
```

## Nota sobre los servicios externos

Este proyecto integra servicios de terceros (Twilio, Firebase Cloud Messaging) que requieren credenciales propias y, en el caso de Twilio, una cuenta con saldo/número habilitado. Sin esas credenciales, los canales `whatsapp`, `callcenter`, `web` y `app` no van a disparar notificaciones reales — el CRUD de difusiones y la lógica de scheduling funcionan igual sin ellas.

## Estado conocido / limitaciones

- No hay autenticación en la API (`difusionesView` es un `ModelViewSet` abierto) — pensado como proyecto de práctica, no para producción tal cual.
- No hay suite de tests automatizados.
- `npm audit` en `servidor-imagenes/` reporta vulnerabilidades en dependencias transitivas (proyecto de práctica, no auditado para producción).
