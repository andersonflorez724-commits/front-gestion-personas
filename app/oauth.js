import { useEffect, useRef, useState } from 'react';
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
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../src/context/AuthContext';
import { canjearCodigoOAuth, urlOAuth } from '../src/api/authApi';

export default function OAuth() {
  const { token, inisiarSesion } = useAuth();
  const parametros = useLocalSearchParams();
  const proveedor = parametros.proveedor === 'facebook' ? 'facebook' : 'google';
  const nombre = proveedor === 'facebook' ? 'Facebook' : 'Google';

  const codigoParam = typeof parametros.codigo === 'string' ? parametros.codigo : '';
  const [codigo, setCodigo] = useState(codigoParam);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const yaCanjeado = useRef(false);
  const esPopupWeb = Platform.OS === 'web' && Boolean(globalThis.opener);

  useEffect(() => {
    if (Platform.OS === 'web' && codigoParam) {
      try {
        WebBrowser.maybeCompleteAuthSession({ skipRedirectCheck: true });
      } catch {
        return;
      }
    }
  }, [codigoParam]);

  useEffect(() => {
    if (!codigoParam || yaCanjeado.current || esPopupWeb) return;

    yaCanjeado.current = true;
    setCargando(true);
    setError('');

    canjearCodigoOAuth(codigoParam)
      .then(async (data) => {
        if (data.token) {
          await inisiarSesion(data.token, data.cuenta);
          return;
        }
        setError('El servidor no devolvió un token.');
      })
      .catch((problema) => {
        setError(problema.message || 'No se pudo canjear el código.');
      })
      .finally(() => {
        setCargando(false);
      });
  }, [codigoParam, esPopupWeb, inisiarSesion]);

  async function abrirNavegador() {
    setError('');

    try {
      await WebBrowser.openBrowserAsync(urlOAuth(proveedor));
    } catch (problema) {
      setError(problema.message || 'No se pudo abrir el navegador.');
    }
  }

  async function canjear(codigoParaCanjear) {
    if (cargando) return;

    const codigoLimpio = String(codigoParaCanjear ?? codigo).trim();

    if (!codigoLimpio) {
      setError('Escribe el código que muestra el navegador.');
      return;
    }

    setError('');
    setCargando(true);

    try {
      const data = await canjearCodigoOAuth(codigoLimpio);
      if (data.token) {
        await inisiarSesion(data.token, data.cuenta);
      } else {
        setError('El servidor no devolvió un token.');
      }
    } catch (problema) {
      setError(problema.message || 'No se pudo canjear el código.');
    } finally {
      setCargando(false);
    }
  }

  if (token) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <KeyboardAvoidingView
      style={estilos.contenedor}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={estilos.contenido}>
        <View style={estilos.tarjeta}>
          <Text style={estilos.titulo}>Ingreso con {nombre}</Text>
          <Text style={estilos.subtitulo}>
            La app intentará completar el ingreso automáticamente
          </Text>

          <View style={estilos.pasos}>
            <Text style={estilos.paso}>1. Autoriza el acceso en {nombre}.</Text>
            <Text style={estilos.paso}>2. Espera a que la app reciba el código.</Text>
            <Text style={estilos.paso}>3. Si no vuelve sola, pega el código aquí.</Text>
          </View>

          <TouchableOpacity
            style={[
              estilos.botonProveedor,
              proveedor === 'facebook' ? estilos.botonFacebook : estilos.botonGoogle
            ]}
            onPress={abrirNavegador}
          >
            <Ionicons
              name={proveedor === 'facebook' ? 'logo-facebook' : 'logo-google'}
              size={20}
              color={proveedor === 'facebook' ? '#ffffff' : '#0f243f'}
            />
            <Text
              style={
                proveedor === 'facebook'
                  ? estilos.textoBotonFacebook
                  : estilos.textoBotonGoogle
              }
            >
              Abrir {nombre} de nuevo
            </Text>
          </TouchableOpacity>

          <Text style={estilos.etiqueta}>Código OAuth</Text>
          <TextInput
            style={estilos.campo}
            placeholder="Pega el código"
            value={codigo}
            onChangeText={setCodigo}
            autoCapitalize="none"
            autoCorrect={false}
          />

          {error ? <Text style={estilos.error}>{error}</Text> : null}
          
          <TouchableOpacity
            style={estilos.boton}
            onPress={() => canjear()}
            disabled={cargando}
          >
            {cargando ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={estilos.textoBoton}>Canjear código e ingresar</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={estilos.enlaceBoton}
            onPress={() => router.replace('/login')}
          >
            <Text style={estilos.enlace}>Volver al inicio de sesión</Text>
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
    marginBottom: 18
  },
  pasos: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16
  },
  paso: {
    color: '#334155',
    fontSize: 13,
    lineHeight: 20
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
  error: {
    color: '#dc2626',
    fontSize: 14,
    marginBottom: 12
  },
  botonProveedor: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 16
  },
  botonGoogle: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1'
  },
  botonFacebook: {
    backgroundColor: '#1877f2'
  },
  textoBotonGoogle: {
    color: '#0f243f',
    fontSize: 15,
    fontWeight: '700'
  },
  textoBotonFacebook: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700'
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
