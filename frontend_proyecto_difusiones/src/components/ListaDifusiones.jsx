import React, { useEffect, useState } from 'react';
import { obtenerListadoDifusiones } from '../api/difusiones.api';
import { DifusionesCarta } from './DifusionesCarta';

import { onMessage, getToken } from 'firebase/messaging';
import { messaging } from '../firebase/firebase'; 
import { toast } from 'react-toastify';

export function ListaDifusiones() {
  const [difusiones, setDifusiones] = useState([]);

  useEffect(() => {
    async function cargarDifusiones() {
      const res = await obtenerListadoDifusiones();
      setDifusiones(res.data);
    }
    cargarDifusiones();
  }, []);

  useEffect(() => {
    async function getFCMToken() {
      try {
        const currentToken = await getToken(messaging, {
          vapidKey: 'BJaxLfN69Z6DsOwsG9xLmMTiIhBftR7nv-HGDjgKBIxy7C0yrOWZfrSIAM8e3p8R3oimComeCHj06u9Q5yP3KoQ'
        });
        if (currentToken) {
          console.log('Token:', currentToken);

        } else {
          console.log('No se pudo obtener token');
        }
      } catch (error) {
        console.error('Error al obtener token', error);
      }
    }

    getFCMToken();
  }, []);


  useEffect(() => {
      onMessage(messaging, (payload) => {

      console.log("Payload completo:", payload);
      const titulo = payload.notification?.title;
      const cuerpo = payload.notification?.body;


      toast.info(`${titulo} - ${cuerpo}`);
    });
  }, []);

  return (
    <div className="grid grid-cols-3 gap-3">
      {difusiones.map(difusion => (
        <DifusionesCarta key={difusion.difusion_id} difusion={difusion} />
      ))}
    </div>
  );
}
