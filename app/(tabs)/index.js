import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useAuth } from '../../src/context/AuthContext';
import { descargarReporte } from '../../src/api/reportesApi';

function formatearFecha(valor) {
  if (!valor) return 'No disponible';

  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return 'No disponible';

  return fecha.toLocaleDateString('es-CO');
}

export default function Inicio() {
  const { token, usuario, cargandoSesion, cargandoPerfil, cerrarSesion } =
    useAuth();
  const [descargando, setDescargando] = useState(false);
  const [error, setError] = useState('');
  const [modalCerrarSesion, setModalCerrarSesion] = useState(false);

  async function descargarPdf() {
    if (descargando) return;

    setError('');
    setDescargando(true);

    try {
      await descargarReporte(token);
    } catch (problema) {
      setError(problema.message || 'No se pudo descargar el reporte.');
    } finally {
      setDescargando(false);
    }
  }

  const confirmarCerrarSesion = async () => {
    setModalCerrarSesion(false);
    await cerrarSesion();
  };

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.tarjeta}>
        <Text style={estilos.titulo}>Inicio</Text>
        <Text style={estilos.texto}>
          Bienvenido a la gestión del personal. Usa las pestañas para administrar
          personas, teléfonos y redes sociales.
        </Text>

        <View style={estilos.datosCuenta}>
          <Text style={estilos.tituloDatos}>Datos de la cuenta</Text>

          {cargandoSesion || cargandoPerfil ? (
            <ActivityIndicator color="#208AEF" style={estilos.cargandoDatos} />
          ) : usuario ? (
            <>
              <View style={estilos.filaDato}>
                <Text style={estilos.etiquetaDato}>Nombre</Text>
                <Text style={estilos.valorDato}>{usuario.nombre}</Text>
              </View>

              <View style={estilos.filaDato}>
                <Text style={estilos.etiquetaDato}>Correo</Text>
                <Text style={estilos.valorDato}>{usuario.correo}</Text>
              </View>

              <View style={estilos.filaDato}>
                <Text style={estilos.etiquetaDato}>Estado</Text>
                <Text style={estilos.valorDato}>
                  {usuario.verificado ? 'Verificado' : 'Pendiente'}
                </Text>
              </View>

              <View style={estilos.filaDato}>
                <Text style={estilos.etiquetaDato}>Miembro desde</Text>
                <Text style={estilos.valorDato}>
                  {formatearFecha(usuario.creadoEn)}
                </Text>
              </View>
            </>
          ) : (
            <Text style={estilos.textoDatos}>
              No se pudieron cargar los datos de la cuenta.
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={estilos.botonReporte}
          onPress={descargarPdf}
          disabled={descargando}
        >
          {descargando ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={estilos.textoBotonReporte}>Descargar reporte PDF</Text>
          )}
        </TouchableOpacity>

        {error ? <Text style={estilos.error}>{error}</Text> : null}

        <TouchableOpacity
          style={estilos.boton}
          onPress={() => setModalCerrarSesion(true)}
        >
          <Text style={estilos.textoBoton}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalCerrarSesion}
        transparent
        animationType="fade"
        onRequestClose={() => setModalCerrarSesion(false)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            <Text style={estilos.tituloModal}>Cerrar sesión</Text>
            <Text style={estilos.textoConfirmacion}>
              ¿Estás seguro que quieres cerrar sesión?
            </Text>

            <View style={estilos.accionesModal}>
              <TouchableOpacity
                style={[estilos.botonModal, estilos.botonModalCancelar]}
                onPress={() => setModalCerrarSesion(false)}
              >
                <Text style={estilos.textoModalCancelar}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[estilos.botonModal, estilos.botonModalPeligro]}
                onPress={confirmarCerrarSesion}
              >
                <Text style={estilos.textoBotonBlanco}>Cerrar sesión</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#f4f6fb',
    padding: 16
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f243f',
    marginBottom: 10
  },
  texto: {
    fontSize: 15,
    lineHeight: 22,
    color: '#475569',
    marginBottom: 20
  },
  datosCuenta: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    marginBottom: 16
  },
  tituloDatos: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f243f',
    marginBottom: 10
  },
  cargandoDatos: {
    marginVertical: 8
  },
  filaDato: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 8
  },
  etiquetaDato: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b'
  },
  valorDato: {
    flexShrink: 1,
    fontSize: 14,
    color: '#1f2937',
    textAlign: 'right'
  },
  textoDatos: {
    fontSize: 14,
    color: '#64748b'
  },
  botonReporte: {
    backgroundColor: '#208AEF',
    paddingVertical: 12,
    borderRadius: 9,
    alignItems: 'center',
    marginBottom: 10
  },
  textoBotonReporte: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15
  },
  error: {
    color: '#dc2626',
    fontSize: 14,
    marginBottom: 12
  },
  boton: {
    backgroundColor: '#dc2626',
    paddingVertical: 12,
    borderRadius: 9,
    alignItems: 'center'
  },
  textoBoton: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15
  },
  fondoModal: {
    flex: 1,
    backgroundColor: 'rgba(15,36,63,0.45)',
    justifyContent: 'center',
    padding: 18
  },
  contenidoModal: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 18
  },
  tituloModal: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f243f',
    marginBottom: 12
  },
  textoConfirmacion: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
    marginBottom: 16
  },
  accionesModal: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8
  },
  botonModal: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 9,
    alignItems: 'center'
  },
  botonModalCancelar: {
    backgroundColor: '#e2e8f0'
  },
  botonModalPeligro: {
    backgroundColor: '#dc2626'
  },
  textoModalCancelar: {
    color: '#334155',
    fontWeight: '700'
  },
  textoBotonBlanco: {
    color: '#ffffff',
    fontWeight: '700'
  }
});
