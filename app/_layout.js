import { Stack } from 'expo-router';
import AuthProvider from '../src/context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen
          name="(tabs)"
          options={{
            title: 'Gestion del personal 👤',
            headerStyle: { backgroundColor: '#0f243f' },
            headerTintColor: '#fff',
            headerTitleAlign: 'center'
          }}
        />
        <Stack.Screen
          name="login"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="registro"
          options={{
            title: 'Crear cuenta',
            headerStyle: { backgroundColor: '#0f243f' },
            headerTintColor: '#fff',
            headerTitleAlign: 'center'
          }}
        />
        <Stack.Screen
          name="verificar"
          options={{
            title: 'Verificar correo',
            headerStyle: { backgroundColor: '#0f243f' },
            headerTintColor: '#fff',
            headerTitleAlign: 'center'
          }}
        />
        <Stack.Screen
          name="oauth"
          options={{
            title: 'Ingreso con Google o Facebook',
            headerStyle: { backgroundColor: '#0f243f' },
            headerTintColor: '#fff',
            headerTitleAlign: 'center'
          }}
        />
        <Stack.Screen
          name="perfil"
          options={{
            title: 'Perfil social',
            headerStyle: { backgroundColor: '#0f243f' },
            headerTintColor: '#fff',
            headerTitleAlign: 'center'
          }}
        />
      </Stack>
    </AuthProvider>
  );
}
