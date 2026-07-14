from django.urls import include, path
from rest_framework import routers
from difusiones import views
from .views import enviar_notificacion_fcm_view, enviarNotificacionAppView

router = routers.DefaultRouter()
router.register(r'difusiones', views.difusionesView, "difusiones")

urlpatterns = [
    path("api/", include(router.urls)),
    path("api/enviarNotificacionV1/", enviar_notificacion_fcm_view),
    path("api/enviarNotificacionApp/", enviarNotificacionAppView),
]