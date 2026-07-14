from rest_framework import serializers
from .models import difusiones



class difusionesSerializer(serializers.ModelSerializer):
    class Meta:
        model = difusiones
        fields = '__all__'