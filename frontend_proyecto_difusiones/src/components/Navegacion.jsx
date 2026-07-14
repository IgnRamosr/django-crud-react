import {Link} from 'react-router-dom'

export function Navegacion() {
  return (
    <div className='flex justify-between py-3'>
        <h1 className='font-bold text-3xl mb-4'><Link to={'/'}>App difusiones</Link></h1>
        <button className='bg-indigo-500 px-3 py-2 rounded-lg hover:bg-indigo-400 cursor-pointer'>
          <Link to={"/difusiones-crear"} className='p-3'>Crear difusion</Link>
        </button>
    </div>
  )
}
