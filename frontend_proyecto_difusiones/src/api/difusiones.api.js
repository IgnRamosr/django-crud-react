import axios from 'axios'


const difusionesApi = axios.create({
    baseURL: 'http://localhost:8000/difusiones/api/difusiones'
})

export const obtenerListadoDifusiones = () =>  difusionesApi.get('/')


export const crearDifusion = (difusion) => difusionesApi.post('/', difusion)


export const borrarDifusion = (id) => difusionesApi.delete(`/${id}/`)


export const actualizarDifusion = (id, difusion) => difusionesApi.patch(`/${id}/`, difusion);


export const obtenerDifusion = (id) => difusionesApi.get(`/${id}/`);