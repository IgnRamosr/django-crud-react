import React from 'react'
import { useNavigate } from 'react-router-dom'

export function DifusionesCarta({difusion}) {

  const navigate = useNavigate()

  return (
    <div 
    className='bg-zinc-800 p-3 hover:bg-zinc-700 hover:cursor-pointer rounded-lg'
    onClick={() => {
      navigate(`/difusiones/${difusion.difusion_id}`)
    }}
    >
        <h1 className='font-bold uppercase'>
            {difusion.titulo}
        </h1>
        <p className='text-slate-400'>
            {difusion.contenido_difusion}
        </p>
    </div>
  )
}
