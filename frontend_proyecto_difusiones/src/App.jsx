import React from 'react'
import {BrowserRouter, Routes, Route} from 'react-router-dom'
import {DifusionesPage} from './pages/DifusionesPage'
import {DifusionesFormPage} from './pages/DifusionesFormPage'
// import {PruebaNotificaciones} from './components/PruebaNotificaciones'
import {Navegacion} from './components/Navegacion'
import { Toaster } from 'react-hot-toast'
import { ToastContainer } from 'react-toastify';


if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/firebase-messaging-sw.js')
    .then((registration) => {
      // console.log('Service Worker registrado:', registration);
    })
    .catch((err) => console.error('Error al registrar Service Worker:', err));
}

function App() {
  return (
    <BrowserRouter>
    <div className='container mx-auto'>
    <ToastContainer />
      <Navegacion/>
      <Routes>
      <Route path='/' element={<DifusionesPage/>}/>
      {/* <Route path='/prueba' element={<PruebaNotificaciones/>}/> */}
      <Route path='/difusiones' element={<DifusionesPage/>}/>
      <Route path='/difusiones-crear' element={<DifusionesFormPage/>}/>
      <Route path='/difusiones/:id' element={<DifusionesFormPage/>}/>
      </Routes>
      <Toaster/>
    </div>
    </BrowserRouter>
  )
}

export default App