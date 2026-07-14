import React, {useEffect} from 'react';
import {getAuth,signInAnonymously} from 'firebase/auth';
import {messaging} from '../firebase/firebase';
import {getToken, onMessage} from 'firebase/messaging';
import {ToastContainer, toast} from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

export function PruebaNotificaciones() {

    const loguearse = () => {
        signInAnonymously(getAuth()).then(usuario => console.log(usuario));
    }

    const activarMensajes = async () =>{
        const token = await getToken(messaging,{
            vapidKey: "BJaxLfN69Z6DsOwsG9xLmMTiIhBftR7nv-HGDjgKBIxy7C0yrOWZfrSIAM8e3p8R3oimComeCHj06u9Q5yP3KoQ"
        }).catch(error => console.error('error al generar token')
        );
        if(token){
            console.log('Tú token:', token);
        }
        if(!token){
            console.log('no hay token');
        }
    }

    useEffect(()=>{
        onMessage(messaging, message=>{
            console.log('Tú mensaje: ', message);
            toast(message.notification.title);
        });
        loguearse();
    }, [])

  return (
    <div>
        <ToastContainer/>
        <button onClick={activarMensajes}>Activar notificaciones</button>
    </div>
  )
}
