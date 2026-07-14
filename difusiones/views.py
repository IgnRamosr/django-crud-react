from rest_framework.response import Response
from rest_framework import viewsets
from rest_framework.decorators import api_view
from .serializer import difusionesSerializer
from .models import difusiones
import firebase_admin
from firebase_admin import credentials, messaging
import os

class difusionesView(viewsets.ModelViewSet):
    serializer_class = difusionesSerializer
    queryset = difusiones.objects.all()


ruta_credenciales = os.getenv(
    'FIREBASE_SERVICE_ACCOUNT_KEY_PATH',
    os.path.join(os.path.dirname(__file__), 'serviceAccountKey.json'),
)
cred = credentials.Certificate(ruta_credenciales)

firebase_admin.initialize_app(cred)

def enviar_notificacion_fcm(token, titulo, cuerpo):
    message = messaging.Message(
        token=token,
        notification=messaging.Notification(
            title=titulo,
            body=cuerpo,
            image = 'https://play-lh.googleusercontent.com/R51KCTyL_uOxX_qS5XDouny-_cg9VP7MrSTadImxGMKHfW1sZGS8uwFuez3uurDoVfE'
        ),
        webpush=messaging.WebpushConfig(
            notification=messaging.WebpushNotification(
                title=titulo,
                body=cuerpo,
                image = 'https://play-lh.googleusercontent.com/R51KCTyL_uOxX_qS5XDouny-_cg9VP7MrSTadImxGMKHfW1sZGS8uwFuez3uurDoVfE'
            )
        )
    )
    response = messaging.send(message)
    return response


    response = messaging.send(message)
    return response


@api_view(['POST'])
def enviar_notificacion_fcm_view(request):

    fcm_token_web = request.data.get('token')  

    titulo = request.data.get('title', "Título genérico")
    cuerpo = request.data.get('body', "Cuerpo genérico")

    if not fcm_token_web:
        return Response({"detail": "Falta token en la solicitud."}, status=400)

    try:
        resp_id = enviar_notificacion_fcm(fcm_token_web, titulo, cuerpo)
        return Response({
            "ok": True,
            "message_id": resp_id
        })
    except Exception as e:
        print("ERROR en enviar_notificacion_fcm_view:", str(e))
        return Response({
            "ok": False,
            "error": str(e)
        }, status=500)

@api_view(['POST'])
def enviarNotificacionAppView(request):
    try:
        token = request.data.get('token')
        titulo = request.data.get('title', 'Título genérico')
        cuerpo = request.data.get('body', 'Cuerpo genérico')

        if not token:
            return Response({"detail": "Falta token"}, status=400)

        message = messaging.Message(
            token=token,
            notification=messaging.Notification(
                title=titulo,
                body=cuerpo,
                image = 'https://play-lh.googleusercontent.com/R51KCTyL_uOxX_qS5XDouny-_cg9VP7MrSTadImxGMKHfW1sZGS8uwFuez3uurDoVfE'
            )
        )
        resp_id = messaging.send(message)

        return Response({
            "ok": True,
            "message_id": resp_id
        }, status=200)

    except Exception as e:
        return Response({"ok": False, "error": str(e)}, status=500)

