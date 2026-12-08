import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import {
  editarPerfilSocial,
  eliminarPerfilSocial
} from '../src/api/redes_socialesApi';
import { completarUrlPerfil, prefijoRedSocial } from '../src/utils/redes';

export default function PerfilSocial() {
  const { token } = useAuth();
  const router = useRouter();
  const parametros = useLocalSearchParams();

  const redSocialId = Number(parametros.redSocialId);
  const usuarioId = Number(parametros.usuarioId);
  const redSocial = parametros.redSocial || 'Red social';
  const usuario = parametros.usuario || 'Persona';

  const [urlPerfil, setUrlPerfil] = useState(String(parametros.urlPerfil || ''));
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [modalEliminar, setModalEliminar] = useState(false);

  if (!token) {
    return <Redirect href="/login" />;
  }

  if (!redSocialId || !usuarioId) {
    return (
      <View style={estilos.contenedor}>
        <View style={estilos.tarjeta}>
          <Text style={estilos.titulo}>Faltan datos del perfil</Text>
          <TouchableOpacity
            style={estilos.botonGuardar}
            onPress={() => router.back()}
          >
            <Text style={estilos.textoBotonGuardar}>Volver</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const guardar = async () => {
    const urlFinal = completarUrlPerfil(redSocial, urlPerfil);
    const prefijo = prefijoRedSocial(redSocial);

    if (!urlFinal || urlFinal === prefijo) {
      alert('Escribe el usuario o la dirección completa del perfil.');
      return;
    }

    setGuardando(true);

    try {
      await editarPerfilSocial(
        redSocialId,
        usuarioId,
        urlFinal,
        token
      );
      router.back();
    } catch (error) {
      alert(error.message || 'No se pudo actualizar el perfil.');
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async () => {
    setEliminando(true);

    try {
      await eliminarPerfilSocial(redSocialId, usuarioId, token);
      setModalEliminar(false);
      router.back();
    } catch (error) {
      alert(error.message || 'No se pudo eliminar el perfil.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.tarjeta}>
        <Text style={estilos.titulo}>{usuario}</Text>
        <Text style={estilos.subtitulo}>Red social: {redSocial}</Text>

        <Text style={estilos.etiqueta}>URL del perfil</Text>
        <TextInput
          style={estilos.campo}
          value={urlPerfil}
          onChangeText={setUrlPerfil}
          placeholder={prefijoRedSocial(redSocial)}
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={estilos.botonGuardar}
          onPress={guardar}
          disabled={guardando}
        >
          {guardando ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={estilos.textoBotonGuardar}>Guardar cambios</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={estilos.botonEliminar}
          onPress={() => setModalEliminar(true)}
        >
          <Text style={estilos.textoBotonBlanco}>Eliminar perfil social</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={modalEliminar}
        transparent
        animationType="fade"
        onRequestClose={() => setModalEliminar(false)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            <Text style={estilos.tituloModal}>Eliminar perfil social</Text>
            <Text style={estilos.textoConfirmacion}>
              ¿Seguro que quieres eliminar el perfil de {usuario} en {redSocial}?
            </Text>

            <View style={estilos.accionesModal}>
              <TouchableOpacity
                style={[estilos.botonModal, estilos.botonModalCancelar]}
                onPress={() => setModalEliminar(false)}
              >
                <Text style={estilos.textoModalCancelar}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[estilos.botonModal, estilos.botonModalPeligro]}
                onPress={eliminar}
                disabled={eliminando}
              >
                {eliminando ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={estilos.textoBotonBlanco}>Eliminar</Text>
                )}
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
    padding: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  titulo: {
    fontSize: 22,
    fontWeight: '700',
    color: '#0f243f',
    marginBottom: 4
  },
  subtitulo: {
    fontSize: 15,
    color: '#64748b',
    marginBottom: 18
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
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 14,
    color: '#1f2937'
  },
  botonGuardar: {
    backgroundColor: '#208AEF',
    paddingVertical: 12,
    borderRadius: 9,
    alignItems: 'center'
  },
  textoBotonGuardar: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15
  },
  botonEliminar: {
    backgroundColor: '#dc2626',
    paddingVertical: 12,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 10
  },
  textoBotonBlanco: {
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
  }
});
