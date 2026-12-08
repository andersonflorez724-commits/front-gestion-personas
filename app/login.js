import { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../src/context/AuthContext';
import { canjearCodigoOAuth, login, urlOAuth } from '../src/api/authApi';

function codigoDesdeUrl(url) {
  try {
    const { queryParams } = Linking.parse(url);
    const codigo = queryParams?.codigo || queryParams?.code;
    return typeof codigo === 'string' ? codigo : '';
  } catch {
    return '';
  }
}

export default function Login() {
  const { token, inisiarSesion } = useAuth();
  const parametros = useLocalSearchParams();
  const correoInicial = typeof parametros.correo === 'string' ? parametros.correo : '';
  const [correo, setCorreo] = useState(correoInicial);
  const [contraseña, setContraseña] = useState('');
  const [cargando, setCargando] = useState(false);
  const [oauthCargando, setOauthCargando] = useState('');
  const [error, setError] = useState('');
  const [aviso] = useState(
    parametros.verificado === '1' ? 'Correo verificado. Ya puedes iniciar sesión.' : ''
  );

  async function abrirOAuth(proveedor) {
    if (oauthCargando) return;

    setError('');
    setOauthCargando(proveedor);

    try {
      const redirectUrl = Linking.createURL('oauth');
      if (__DEV__) {
        console.log('OAuth redirect URL:', redirectUrl);
      }
      const resultado = await WebBrowser.openAuthSessionAsync(
        urlOAuth(proveedor),
        redirectUrl
      );

      if (resultado.type === 'success' && resultado.url) {
        const codigo = codigoDesdeUrl(resultado.url);
        if (!codigo) {
          setError('No se recibió el código de autorización.');
          return;
        }

        const data = await canjearCodigoOAuth(codigo);
        if (data.token) {
          await inisiarSesion(data.token, data.cuenta);
        } else {
          setError('El servidor no devolvió un token.');
        }
        return;
      }

      router.push({
        pathname: '/oauth',
        params: { proveedor: proveedor }
      });
    } catch (problema) {
      setError(problema.message || 'No se pudo completar el ingreso.');
    } finally {
      setOauthCargando('');
    }
  }

  async function obtenerToken() {
    if (cargando) return;
    if (!correo.trim() || !contraseña.trim()) {
      setError('Escribe el correo y la contraseña.');
      return;
    }

    setError('');
    setCargando(true);

    try {
      const data = await login(correo.trim(), contraseña);
      if (data.token) {
        await inisiarSesion(data.token, data.cuenta);
      }
    } catch (problema) {
      setError(problema.message || 'No se pudo iniciar sesión.');
    } finally {
      setCargando(false);
    }
  }

  if (token) {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.tarjeta}>
        <Text style={estilos.titulo}>Gestion del personal</Text>
        <Text style={estilos.subtitulo}>Inicia sesión para continuar</Text>

        {aviso ? <Text style={estilos.aviso}>{aviso}</Text> : null}

        <Text style={estilos.etiqueta}>Correo</Text>
        <TextInput
          style={estilos.campo}
          placeholder="correo@ejemplo.com"
          value={correo}
          onChangeText={setCorreo}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={estilos.etiqueta}>Contraseña</Text>
        <TextInput
          style={estilos.campo}
          placeholder="Escribe tu contraseña"
          value={contraseña}
          onChangeText={setContraseña}
          secureTextEntry
        />

        {error ? <Text style={estilos.error}>{error}</Text> : null}

        <TouchableOpacity
          style={estilos.boton}
          onPress={obtenerToken}
          disabled={cargando}
        >
          {cargando ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={estilos.textoBoton}>Iniciar sesión</Text>
          )}
        </TouchableOpacity>

        <View style={estilos.separador}>
          <View style={estilos.linea} />
          <Text style={estilos.textoSeparador}>o continúa con</Text>
          <View style={estilos.linea} />
        </View>

        <TouchableOpacity
          style={[estilos.botonOAuth, estilos.botonGoogle]}
          onPress={() => abrirOAuth('google')}
          disabled={Boolean(oauthCargando)}
        >
          {oauthCargando === 'google' ? (
            <ActivityIndicator color="#0f243f" />
          ) : (
            <>
              <Ionicons name="logo-google" size={18} color="#0f243f" />
              <Text style={estilos.textoBotonGoogle}>Continuar con Google</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[estilos.botonOAuth, estilos.botonFacebook]}
          onPress={() => abrirOAuth('facebook')}
          disabled={Boolean(oauthCargando)}
        >
          {oauthCargando === 'facebook' ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <>
              <Ionicons name="logo-facebook" size={18} color="#ffffff" />
              <Text style={estilos.textoBotonFacebook}>Continuar con Facebook</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={estilos.enlaceBoton}
          onPress={() => router.push('/registro')}
        >
          <Text style={estilos.enlace}>Crear una cuenta</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: '#0f243f',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20
  },
  tarjeta: {
    width: '100%',
    maxWidth: 420,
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
  aviso: {
    color: '#15803d',
    backgroundColor: '#dcfce7',
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    marginBottom: 14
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
  separador: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
    marginBottom: 12
  },
  linea: {
    flex: 1,
    height: 1,
    backgroundColor: '#e2e8f0'
  },
  textoSeparador: {
    color: '#64748b',
    fontSize: 13
  },
  botonOAuth: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 10,
    marginBottom: 10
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
  enlaceBoton: {
    paddingVertical: 12,
    alignItems: 'center'
  },
  enlace: {
    color: '#208AEF',
    fontSize: 15,
    fontWeight: '600'
  }
});
