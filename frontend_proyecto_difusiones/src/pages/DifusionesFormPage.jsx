import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  crearDifusion,
  actualizarDifusion,
  borrarDifusion,
  obtenerDifusion,
} from '../api/difusiones.api';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import axios from 'axios';

export function DifusionesFormPage() {
  const [mostrarArchivo, setMostrarArchivo] = useState(false);
  const [mostrarTexto, setMostrarTexto] = useState(false);
  const [contenidoDifusion, setContenidoDifusion] = useState('');
  const [contenidoSubido, setContenidoSubido] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    getValues,
  } = useForm();

  const navegar = useNavigate();
  const parametros = useParams();

  const configuracionValor = watch('configuracion_app');
  const inicioDifusionValor = watch('inicio_difusion');

  const hoy = new Date();
  const año = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, '0');
  const dia = String(hoy.getDate()).padStart(2, '0');
  const fechaHoy = `${año}-${mes}-${dia}`;

  function obtenerValorAceptado(configuracion) {
    switch (configuracion) {
      case 'imagen':
        return '.png,.jpg,.jfif,jpeg';
      case 'gif':
        return '.gif';
      case 'video':
        return '.mp4';
      default:
        return '';
    }
  }

  useEffect(() => {
    if (
      configuracionValor === 'imagen' ||
      configuracionValor === 'gif' ||
      configuracionValor === 'video'
    ) {
      setMostrarArchivo(true);
      setMostrarTexto(false);
    } else {
      setMostrarArchivo(false);
      setMostrarTexto(true);
    }
  }, [configuracionValor]);

  useEffect(() => {
    async function cargarDatosDifusion() {
      if (parametros.id) {
        const res = await obtenerDifusion(parametros.id);
        setValue('titulo', res.data.titulo);
        setValue('tipo_difusion', res.data.tipo_difusion);
        setValue('repetir', res.data.repetir);
        setValue('frecuencia', res.data.frecuencia);
        setValue('canal', res.data.canal);
        setValue('configuracion_app', res.data.configuracion_app);
        setValue('inicio_difusion', res.data.inicio_difusion);
        setValue('fin_difusion', res.data.fin_difusion);
        setValue('contenido_difusion', res.data.contenido_difusion);
        setContenidoDifusion(res.data.contenido_difusion);
      } else {
        setValue('titulo', '');
        setValue('tipo_difusion', 'Información'); 
        setValue('repetir', '');
        setValue('frecuencia', '');
        setValue('canal', '');
        setValue('configuracion_app', '');
        setValue('inicio_difusion', '');
        setValue('fin_difusion', '');
        setValue('contenido_difusion', '');
        setContenidoDifusion('');
      }
    }
    cargarDatosDifusion();
  }, [parametros.id, setValue]);
  function calcularDiferenciaDias(fechaInicio, fechaFin) {
    const start = new Date(fechaInicio);
    const end = new Date(fechaFin);
    return Math.floor((end - start) / (1000 * 60 * 60 * 24));
  }

  function validarFrecuencia(data) {
    const { repetir, frecuencia, inicio_difusion, fin_difusion } = data;
    if (!repetir || !frecuencia || !inicio_difusion || !fin_difusion) return true;

    const repeticiones = parseInt(repetir, 10);
    if (isNaN(repeticiones) || repeticiones < 1) {
      return 'El campo "repetir" debe ser mayor o igual 1.';
    }

    const diffDias = calcularDiferenciaDias(inicio_difusion, fin_difusion);
    if (diffDias < 0) return;

    let dias = 0;
    switch (frecuencia) {
      case 'diario':
        console.log(diffDias)
        if (diffDias < 0) {
          return `No hay suficiente rango de fechas para ${repeticiones} repeticiones con frecuencia "${frecuencia}".`;
        }
        break;
      case 'semanal':
        console.log(diffDias)
        if (diffDias <= 6) {
          return `No hay suficiente rango de fechas para ${repeticiones} repeticiones con frecuencia "${frecuencia}".`;
        }
        break;
      case 'mensual':
        console.log(diffDias)
        if (diffDias <= 28 || diffDias <= 29) {
          return `No hay suficiente rango de fechas para ${repeticiones} repeticiones con frecuencia "${frecuencia}".`;
        }
        break;
    }
    return true;
  }

  const onSubmit = handleSubmit(async (data) => {
    try {
      setContenidoSubido(true);
      const errorFrec = validarFrecuencia(data);
      if (errorFrec !== true) {
        toast.error(errorFrec);
        setContenidoSubido(false);
        return;
      }

      let urlArchivo = contenidoDifusion;

      if (
        (data.configuracion_app === 'imagen' ||
         data.configuracion_app === 'gif' ||
         data.configuracion_app === 'video') &&
        data.archivo && data.archivo.length > 0
      ) {
        const file = data.archivo[0];
        const formData = new FormData();
        formData.append('file', file);

        const respuestaNode = await axios.post(
          'http://localhost:3000/subir',
          formData,
          { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        const nuevaURL = respuestaNode.data.url;

        if (contenidoDifusion && contenidoDifusion !== nuevaURL) {
          const nombreAntiguoArchivo = obtenerNombreArchivoDeURL(contenidoDifusion);
          await axios.delete('http://localhost:3000/borrar', {
            data: { filename: nombreAntiguoArchivo },
          });
        }
        urlArchivo = nuevaURL;
      } else if (data.configuracion_app === 'texto' || data.configuracion_app === 'link') {
        urlArchivo = data.contenido_difusion || '';
      }

      const difusionBody = {
        titulo: data.titulo,
        tipo_difusion: data.tipo_difusion,
        repetir: data.repetir,
        frecuencia: data.frecuencia,
        canal: data.canal,
        configuracion_app: data.configuracion_app,
        inicio_difusion: data.inicio_difusion,
        fin_difusion: data.fin_difusion,
        contenido_difusion: urlArchivo,
      };

      if (parametros.id) {
        await actualizarDifusion(parametros.id, difusionBody);
        toast.success('Difusión actualizada exitosamente', { position: 'top-center' });
      } else {
        await crearDifusion(difusionBody);
        toast.success('Difusión creada exitosamente', { position: 'top-center' });
        setTimeout(() => navegar('/difusiones'), 1000);

      }
      navegar('/');
    } catch (error) {
      console.error(error);
      toast.error('Error al procesar la difusión');
    } finally {
      setContenidoSubido(false);
    }
  });

  function obtenerNombreArchivoDeURL(urlCompleta) {
    const partes = urlCompleta.split('/');
    return partes[partes.length - 1];
  }

  return (
    <div className="max-w-xl mx-auto">
      <form onSubmit={onSubmit}>
        <label>Título</label>
        <input
          className="bg-zinc-700 p-3 rounded-lg block w-full mb-3 focus:outline-none focus:ring-1 focus:ring-blue-600"
          type="text"
          placeholder="Título de difusión"
          {...register('titulo', { required: true })}
        />
        {errors.titulo && <span>Este campo es obligatorio</span>}

        <label>Tipo de difusión</label>
        <select
          className="bg-zinc-700 p-3 rounded-lg block w-full mb-3 focus:outline-none focus:ring-1 focus:ring-blue-600"
          {...register('tipo_difusion', { required: true })}
          defaultValue="Información"
        >
          <option value="Información">Información</option>
        </select>
        {errors.tipo_difusion && <span>Este campo es obligatorio</span>}

        <label>Repetir</label>
        <input
          className="bg-zinc-700 p-3 rounded-lg block w-full mb-3 focus:outline-none focus:ring-1 focus:ring-blue-600"
          type="number"
          min={1}
          max={20}
          placeholder="Repetir"
          {...register('repetir', { required: true })}
        />
        {errors.repetir && <span>Este campo es obligatorio</span>}

        <label>Frecuencia</label>
        <select
          className="bg-zinc-700 p-3 rounded-lg block w-full mb-3 focus:outline-none focus:ring-1 focus:ring-blue-600"
          {...register('frecuencia', { required: true })}
        >
          <option value="diario">Diario</option>
          <option value="semanal">Semanal</option>
          <option value="mensual">Mensual</option>
        </select>
        {errors.frecuencia && <span>Este campo es obligatorio</span>}

        <label>Canal</label>
        <select
          className="bg-zinc-700 p-3 rounded-lg block w-full mb-3 focus:outline-none focus:ring-1 focus:ring-blue-600"
          {...register('canal', { required: true })}
        >
          <option value="whatsapp">Whatsapp</option>
          <option value="app">App</option>
          <option value="callcenter">Callcenter</option>
          <option value="web">Web</option>
        </select>
        {errors.canal && <span>Este campo es obligatorio</span>}

        <label>Configuración app</label>
        <select
          className="bg-zinc-700 p-3 rounded-lg block w-full mb-3 focus:outline-none focus:ring-1 focus:ring-blue-600"
          {...register('configuracion_app', { required: true })}
        >
          <option value="texto">Texto</option>
          <option value="link">Link</option>
          <option value="imagen">Imagen</option>
          <option value="gif">Gif</option>
          <option value="video">Video</option>
        </select>
        {errors.configuracion_app && <span>Este campo es obligatorio</span>}

        <label>Inicio de difusión</label>
        <input
          className="bg-zinc-700 p-3 rounded-lg block w-full mb-3 focus:outline-none focus:ring-1 focus:ring-blue-600"
          type="date"
          min={fechaHoy}
          {...register('inicio_difusion', { required: true })}
        />
        {errors.inicio_difusion && (
          <span>Este campo es obligatorio</span>
        )}

        <label>Fin de difusión</label>
        <input
          className="bg-zinc-700 p-3 rounded-lg block w-full mb-3 focus:outline-none focus:ring-1 focus:ring-blue-600"
          type="date"
          disabled={!inicioDifusionValor}
          min={inicioDifusionValor || hoy}
          {...register('fin_difusion', {
            required: true,
            validate: (value) => {
              const inicio = watch('inicio_difusion');
              if (inicio && value) {
                const startDate = new Date(inicio);
                const endDate = new Date(value);
                if (endDate < startDate) {
                  return 'La fecha de fin no puede ser anterior a la fecha de inicio';
                }
              }
              return true;
            }
          })}
        />
        {errors.fin_difusion && <span>{errors.fin_difusion.message || 'Este campo es obligatorio'}</span>}

        {mostrarArchivo && contenidoDifusion && (
          <div className="mb-3">
            <p className="text-sm">Archivo actual:</p>
            <img
              src={contenidoDifusion}
              alt="Archivo existente"
              style={{ width: '200px', maxHeight: '200px', objectFit: 'cover' }}
            />
            <p className="text-xs">Puedes subir otro archivo para reemplazarlo.</p>
          </div>
        )}

        {mostrarTexto && contenidoDifusion && (
          <div className="mb-3">
            <p className="text-sm">Texto/Link actual:</p>
            <p className="bg-zinc-800 p-2 rounded-lg">
              {contenidoDifusion}
            </p>
            <p className="text-xs">Si editas el textarea, se actualizará.</p>
          </div>
        )}

        {mostrarArchivo && (
          <>
            <label>Archivo (imagen/gif/video)</label>
            <input
              className="bg-zinc-700 p-3 rounded-lg block w-full mb-3"
              type="file"
              accept={obtenerValorAceptado(configuracionValor)}
              {...register('archivo')}
            />
          </>
        )}

        {mostrarTexto && (
          <>
            <label>Contenido (texto o link)</label>
            <textarea
              className="bg-zinc-700 p-3 rounded-lg block w-full mb-3 focus:outline-none focus:ring-1 focus:ring-blue-600"
              rows={3}
              placeholder="Ingresa el texto o la URL aquí..."
              {...register('contenido_difusion')}
            />
          </>
        )}

        {!contenidoSubido && (
          <button className="bg-indigo-500 p3 rounded-lg block w-full mt-3 py-3 cursor-pointer ">
            Confirmar
          </button>
        )}
      </form>

      {parametros.id && (
        <div className="flex justify-end">
          <button
            className="bg-red-500 mx-auto p3 rounded-lg w-full mt-3 py-3 cursor-pointer "
            onClick={async () => {
              const accepted = window.confirm('¿Estás seguro de eliminar?');
              if (accepted) {
                try {
                  const valores = getValues();
                  if (
                    (valores.configuracion_app === 'imagen' ||
                     valores.configuracion_app === 'gif' ||
                     valores.configuracion_app === 'video') &&
                    contenidoDifusion
                  ) {
                    const filename = obtenerNombreArchivoDeURL(contenidoDifusion);
                    await axios.delete('http://localhost:3000/borrar', {
                      data: { filename },
                    });
                  }
                  await borrarDifusion(parametros.id);
                  toast.success('Difusión borrada exitosamente', {
                    position: 'top-center',
                  });
                  navegar('/difusiones');
                } catch (error) {
                  console.error(error);
                  toast.error('Error al borrar la difusión');
                }
              }
            }}
          >
            Eliminar
          </button>
        </div>
      )}
    </div>
  );
}
