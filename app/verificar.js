import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { reenviarVerificacion, verificarCodigo } from '../src/api/authApi';

export default function Verificar() {
  const parametros = useLocalSearchParams();
  const correoParametro = typeof parametros.correo === 'string' ? parametros.correo : '';
  const envioFallido = parametros.correoEnviado === '0';

  const [correo, setCorreo] = useState(correoParametro);
  const [codigo, setCodigo] = useState('');
  const [cargando, setCargando] = useState(false);
  const [cargandoReenvio, setCargandoReenvio] = useState(false);
  const [segundos, setSegundos] = useState(0);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState(
    envioFallido ? 'No se pudo confirmar el envío del correo. Puedes reenviar el código.' : ''
  );

  useEffect(() => {
    if (segundos <= 0) return;
    const temporizador = setTimeout(() => setSegundos(segundos - 1), 1000);
    return () => clearTimeout(temporizador);
  }, [segundos]);

  async function verificar() {
    if (cargando) return;

    const correoLimpio = correo.trim();
    const codigoLimpio = codigo.trim();

    if (!correoLimpio) {
      setError('Escribe el correo.');
      return;
    }

    if (!/^\d{6}$/.test(codigoLimpio)) {
      setError('El código debe tener 6 dígitos.');
      return;
    }

    setError('');
    setMensaje('');
    setCargando(true);

    try {
      await verificarCodigo(correoLimpio, codigoLimpio);
      router.replace({
        pathname: '/login',
        params: {
          correo: correoLimpio,
          verificado: '1'
        }
      });
    } catch (problema) {
      setError(problema.message || 'No se pudo verificar el código.');
    } finally {
      setCargando(false);
    }
  }

  async function reenviar() {
    if (cargandoReenvio || segundos > 0) return;

    const correoLimpio = correo.trim();

    if (!correoLimpio) {
      setError('Escribe el correo.');
      return;
    }

    setError('');
    setMensaje('');
    setCargandoReenvio(true);

    try {
      await reenviarVerificacion(correoLimpio);
      setMensaje('Enviamos un nuevo código. Revisa tu correo.');
      setSegundos(60);
    } catch (problema) {
      setError(problema.message || 'No se pudo reenviar el código.');
    } finally {
      setCargandoReenvio(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={estilos.contenedor}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={estilos.contenido}>
        <View style={estilos.tarjeta}>
          <Text style={estilos.titulo}>Verificar correo</Text>
          <Text style={estilos.subtitulo}>
            Escribe el código de 6 dígitos que enviamos a tu correo
          </Text>

          <Text style={estilos.etiqueta}>Correo</Text>
          <TextInput
            style={estilos.campo}
            placeholder="correo@ejemplo.com"
            value={correo}
            onChangeText={setCorreo}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={estilos.etiqueta}>Código</Text>
          <TextInput
            style={[estilos.campo, estilos.campoCodigo]}
            placeholder="000000"
            value={codigo}
            onChangeText={(texto) => setCodigo(texto.replace(/[^0-9]/g, ''))}
            keyboardType="number-pad"
            maxLength={6}
          />

          {mensaje ? <Text style={estilos.aviso}>{mensaje}</Text> : null}
          {error ? <Text style={estilos.error}>{error}</Text> : null}

          <TouchableOpacity
            style={estilos.boton}
            onPress={verificar}
            disabled={cargando}
          >
            {cargando ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={estilos.textoBoton}>Verificar cuenta</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={estilos.botonSecundario}
            onPress={reenviar}
            disabled={cargandoReenvio || segundos > 0}
          >
            {cargandoReenvio ? (
              <ActivityIndicator color="#208AEF" />
            ) : (
              <Text style={estilos.textoBotonSecundario}>
                {segundos > 0 ? `Reenviar en ${segundos}s` : 'Reenviar código'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={estilos.enlaceBoton}
            onPress={() => router.replace('/login')}
          >
            <Text style={estilos.enlace}>Volver a iniciar sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#0f243f'
  },
  contenido: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20
  },
  tarjeta: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 22
  },
  titulo: {
    fontSize: 26,
    fontWeight: '700',
    color: '#0f243f',
    textAlign: 'center'
  },
  subtitulo: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 22
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6
  },
  campo: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 14,
    color: '#1f2937'
  },
  campoCodigo: {
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 6
  },
  aviso: {
    color: '#b45309',
    backgroundColor: '#fff4d6',
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    marginBottom: 12
  },
  error: {
    color: '#dc2626',
    fontSize: 14,
    marginBottom: 12
  },
  boton: {
    backgroundColor: '#208AEF',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4
  },
  textoBoton: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700'
  },
  botonSecundario: {
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: '#e8f1ff'
  },
  textoBotonSecundario: {
    color: '#208AEF',
    fontSize: 15,
    fontWeight: '700'
  },
  enlaceBoton: {
    paddingVertical: 12,
    alignItems: 'center'
  },
  enlace: {
    color: '#64748b',
    fontSize: 15,
    fontWeight: '600'
  }
});
