from django.db import models

class difusiones(models.Model):
    difusion_id = models.AutoField(primary_key = True)
    titulo = models.CharField(max_length = 60, default= '')
    contenido_difusion = models.CharField(max_length = 500, default='')
    tipo_difusion = models.CharField(max_length = 30, default= '')
    repetir = models.IntegerField()
    frecuencia = models.CharField(max_length = 30, default= '')
    canal = models.CharField(max_length = 60)
    configuracion_app = models.CharField(max_length = 60)
    inicio_difusion = models.DateField()
    fin_difusion = models.DateField()
    habilitado = models.BooleanField(default = True)
    veces_enviadas = models.PositiveIntegerField(default=0)
    ultima_fecha_envio = models.DateField(null=True, blank=True)
    activo = models.BooleanField(default=True)