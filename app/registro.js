import { useState } from 'react';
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
import { Redirect, router } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { registrar } from '../src/api/authApi';

export default function Registro() {
  const { token } = useAuth();
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [contraseña, setContraseña] = useState('');
  const [confirmarContraseña, setConfirmarContraseña] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  async function crearCuenta() {
    if (cargando) return;

    const nombreLimpio = nombre.trim();
    const correoLimpio = correo.trim();

    if (!nombreLimpio || !correoLimpio || !contraseña || !confirmarContraseña) {
      setError('Completa todos los campos.');
      return;
    }

    if (nombreLimpio.length < 2) {
      setError('El nombre debe tener al menos 2 caracteres.');
      return;
    }

    if (!/\S+@\S+\.\S+/.test(correoLimpio)) {
      setError('Escribe un correo válido.');
      return;
    }

    if (
      contraseña.length < 8 ||
      !/[A-Z]/.test(contraseña) ||
      !/[a-z]/.test(contraseña) ||
      !/[0-9]/.test(contraseña)
    ) {
      setError(
        'La contraseña debe tener 8 caracteres, una mayúscula, una minúscula y un número.'
      );
      return;
    }

    if (contraseña !== confirmarContraseña) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setError('');
    setCargando(true);

    try {
      const data = await registrar(correoLimpio, contraseña, nombreLimpio);
      router.replace({
        pathname: '/verificar',
        params: {
          correo: correoLimpio,
          correoEnviado: data.correoEnviado === false ? '0' : '1'
        }
      });
    } catch (problema) {
      setError(problema.message || 'No se pudo crear la cuenta.');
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
          <Text style={estilos.titulo}>Crear cuenta</Text>
          <Text style={estilos.subtitulo}>
            Registra tu correo y verifica el código que te enviamos
          </Text>

          <Text style={estilos.etiqueta}>Nombre</Text>
          <TextInput
            style={estilos.campo}
            placeholder="Escribe tu nombre"
            value={nombre}
            onChangeText={setNombre}
          />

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
          <Text style={estilos.ayuda}>
            Mínimo 8 caracteres, una mayúscula, una minúscula y un número.
          </Text>

          <Text style={estilos.etiqueta}>Confirmar contraseña</Text>
          <TextInput
            style={estilos.campo}
            placeholder="Repite tu contraseña"
            value={confirmarContraseña}
            onChangeText={setConfirmarContraseña}
            secureTextEntry
          />

          {error ? <Text style={estilos.error}>{error}</Text> : null}

          <TouchableOpacity
            style={estilos.boton}
            onPress={crearCuenta}
            disabled={cargando}
          >
            {cargando ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={estilos.textoBoton}>Crear cuenta</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={estilos.enlaceBoton}
            onPress={() => router.replace('/login')}
          >
            <Text style={estilos.enlace}>Ya tengo una cuenta</Text>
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
  ayuda: {
    fontSize: 12,
    color: '#64748b',
    marginTop: -8,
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
