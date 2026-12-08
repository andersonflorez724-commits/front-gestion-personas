import { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useAuth } from '../../src/context/AuthContext';
import { descargarReporte } from '../../src/api/reportesApi';

export default function Inicio() {
  const { token, cerrarSesion } = useAuth();
  const [descargando, setDescargando] = useState(false);
  const [error, setError] = useState('');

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

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.tarjeta}>
        <Text style={estilos.titulo}>Inicio</Text>
        <Text style={estilos.texto}>
          Bienvenido a la gestión del personal. Usa las pestañas para administrar
          personas, teléfonos y redes sociales.
        </Text>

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

        <TouchableOpacity style={estilos.boton} onPress={cerrarSesion}>
          <Text style={estilos.textoBoton}>Cerrar sesión</Text>
        </TouchableOpacity>
      </View>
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
  }
});
