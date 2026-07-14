import os
from apscheduler.schedulers.background import BackgroundScheduler
from django_apscheduler.jobstores import DjangoJobStore
from django.utils import timezone
import requests
from .models import difusiones


def start_scheduler_prueba():
    scheduler = BackgroundScheduler()
    scheduler.add_jobstore(DjangoJobStore(), "default")
    scheduler.remove_all_jobs(jobstore='default')

    scheduler.add_job(
        ejecutar_notificaciones_prueba,
        'interval',
        seconds = 2,
        name='notificaciones_prueba',
        jobstore='default',
        replace_existing=True
    )

    scheduler.start()
    print("APScheduler (PRUEBA) iniciada")

def ejecutar_notificaciones_prueba():
    difusiones_qs = difusiones.objects.filter(activo=True)
    hoy = timezone.now().date()
    for dif in difusiones_qs:
        print(f"Procesando: {dif.titulo} | canal: {dif.canal} | veces_enviadas: {dif.veces_enviadas} | repetir: {dif.repetir} | inicio: {dif.inicio_difusion} | fin: {dif.fin_difusion}")
        if dif.veces_enviadas >= dif.repetir:
            print("-> Saltado: ya se envió suficientes veces")
            dif.activo = False
            dif.save()
            continue
        if hoy < dif.inicio_difusion:
            print("-> Saltado: aún no es la fecha de inicio")
            continue
        if hoy > dif.fin_difusion:
            print("-> Saltado: ya pasó la fecha de fin")
            dif.activo = False
            dif.save()
            continue
        enviar_notificacion(dif)
        dif.veces_enviadas += 1
        dif.ultima_fecha_envio = hoy
        if dif.veces_enviadas >= dif.repetir:
            dif.activo = False
        dif.save()


def start_scheduler_real():
    scheduler = BackgroundScheduler()
    scheduler.add_jobstore(DjangoJobStore(), "default")
    scheduler.add_job(
        ejecutar_notificaciones_diarias,
        'cron',
        hour=12, minute=10,
        name='notificaciones_reales',
        jobstore='default',
        replace_existing=True
    )

    scheduler.start()
    print("APScheduler (REAL) iniciado")

def ejecutar_notificaciones_diarias():
    hoy = timezone.now().date()
    difusiones_qs = difusiones.objects.filter(activo=True)

    for dif in difusiones_qs:
        if dif.veces_enviadas >= dif.repetir:
            dif.activo = False
            dif.save()
            continue
        if not (dif.inicio_difusion <= hoy <= dif.fin_difusion):
            continue
        if dif.ultima_fecha_envio == hoy:
            continue

        if dif.ultima_fecha_envio:
            diff_dias = (hoy - dif.ultima_fecha_envio).days
        else:
            diff_dias = (hoy - dif.inicio_difusion).days

        if validar_dia_corresponde(diff_dias, dif.frecuencia):
            enviar_notificacion(dif)
            dif.veces_enviadas += 1
            dif.ultima_fecha_envio = hoy
            if dif.veces_enviadas >= dif.repetir:
                dif.activo = False
            dif.save()

def validar_dia_corresponde(diff_dias, frecuencia):
    if frecuencia == 'diario':
        return diff_dias >= 1
    elif frecuencia == 'semanal':
        return diff_dias % 7 == 0
    elif frecuencia == 'mensual':
        return diff_dias % 30 == 0
    elif frecuencia == 'anual':
        return diff_dias % 365 == 0
    return False

def enviar_notificacion(difusion):
    titulo = difusion.titulo
    cuerpo = f"{difusion.tipo_difusion}: {difusion.contenido_difusion}"

    if difusion.canal == 'web':
        tokenWeb = os.getenv('FCM_TOKEN_WEB', '')
        requests.post(
            'http://localhost:8000/difusiones/api/enviarNotificacionV1/',
            json={"token": tokenWeb, "title": titulo, "body": cuerpo}
        )
    elif difusion.canal == 'whatsapp':
        msg = (
            f"¡Hora salud comunica!\n\n"
            f"{titulo}\n\n"
            f"{difusion.tipo_difusion}:\n\n"
            f"{difusion.contenido_difusion}"
        )
        requests.post(
            'http://localhost:3000/enviarWhatsApp',
            json={"to": os.getenv('NOTIFICATION_PHONE', ''), "body": msg}
        )
    elif difusion.canal == 'app':
        tokenFlutter = os.getenv('FCM_TOKEN_FLUTTER', '')
        requests.post(
            'http://localhost:8000/difusiones/api/enviarNotificacionApp/',
            json={"token": tokenFlutter, "title": titulo, "body": difusion.contenido_difusion}
        )
    elif difusion.canal == 'callcenter':
        msgSMS = (
            f"-\n\n¡Hora salud comunica!\n\n"
            f"{titulo}\n\n"
            f"{difusion.tipo_difusion}:\n\n"
            f"{difusion.contenido_difusion}"
        )
        requests.post(
            'http://localhost:3000/enviarSMS',
            json={"to": f"+{os.getenv('NOTIFICATION_PHONE', '')}", "body": msgSMS}
        )
