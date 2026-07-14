import os
from django.apps import AppConfig

class DifusionesConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'difusiones'

    def ready(self):
        import sys
        if 'runserver' not in sys.argv:
            return
        if os.environ.get('RUN_MAIN') != 'true':
            return
        from .schedule import start_scheduler_prueba
        start_scheduler_prueba()