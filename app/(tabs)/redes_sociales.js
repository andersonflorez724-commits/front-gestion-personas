import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import {
  crearPerfilSocial,
  crearRed,
  editarRedSocial,
  eliminarPerfilSocial,
  eliminarRedSocial,
  obtenerPerfilesSociales,
  obtenerRedes
} from '../../src/api/redes_socialesApi';
import { obtenerPersonas } from '../../src/api/personasApi';
import { useAuth } from '../../src/context/AuthContext';
import Buscador from '../../src/components/Buscador';
import { coincideAlguno } from '../../src/utils/texto';
import { completarUrlPerfil, prefijoRedSocial } from '../../src/utils/redes';

export default function RedesSociales() {
  const { token } = useAuth();
  const router = useRouter();
  const parametros = useLocalSearchParams();

  const [redes, setRedes] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [busquedaPerfiles, setBusquedaPerfiles] = useState('');
  const [busquedaPersonas, setBusquedaPersonas] = useState('');
  const [busquedaRedes, setBusquedaRedes] = useState('');

  const [modalAgregar, setModalAgregar] = useState(false);
  const [nombreRed, setNombreRed] = useState('');
  const [guardando, setGuardando] = useState(false);

  const [modalEditarRed, setModalEditarRed] = useState(false);
  const [redAEditar, setRedAEditar] = useState(null);
  const [nombreRedEditar, setNombreRedEditar] = useState('');
  const [guardandoEdicionRed, setGuardandoEdicionRed] = useState(false);

  const [modalEliminarRed, setModalEliminarRed] = useState(false);
  const [redAEliminar, setRedAEliminar] = useState(null);
  const [eliminandoRed, setEliminandoRed] = useState(false);

  const [modalRedConPerfiles, setModalRedConPerfiles] = useState(false);
  const [redConPerfiles, setRedConPerfiles] = useState(null);

  const [modalUsuarios, setModalUsuarios] = useState(false);
  const [modalSeleccionarRed, setModalSeleccionarRed] = useState(false);
  const [redSeleccionada, setRedSeleccionada] = useState(null);
  const [perfiles, setPerfiles] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [cargandoPerfiles, setCargandoPerfiles] = useState(false);

  const [modalAgregarPerfil, setModalAgregarPerfil] = useState(false);
  const [personaSeleccionadaId, setPersonaSeleccionadaId] = useState('');
  const [urlNuevoPerfil, setUrlNuevoPerfil] = useState('');
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);

  const [modalEliminar, setModalEliminar] = useState(false);
  const [perfilAEliminar, setPerfilAEliminar] = useState(null);

  const cargarRedes = async () => {
    setCargando(true);
    try {
      const datos = await obtenerRedes(token);
      setRedes(datos);
    } catch (error) {
      alert(error.message || 'No se pudieron cargar las redes sociales.');
    } finally {
      setCargando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      cargarRedes();

      if (parametros.nuevoPerfil === '1' && parametros.usuarioId) {
        setPersonaSeleccionadaId(String(parametros.usuarioId));
        setRedSeleccionada(null);
        setPerfiles([]);
        setUrlNuevoPerfil('');
        setBusquedaRedes('');
        setModalSeleccionarRed(true);
        router.setParams({ nuevoPerfil: '', usuarioId: '' });
      }
    }, [token, parametros.nuevoPerfil, parametros.usuarioId, router])
  );

  const abrirAgregar = () => {
    setNombreRed('');
    setModalAgregar(true);
  };

  const guardarRed = async () => {
    if (!nombreRed.trim()) {
      alert('Escribe el nombre de la red social.');
      return;
    }

    setGuardando(true);

    try {
      await crearRed({ nombre: nombreRed.trim() }, token);
      await cargarRedes();
      setModalAgregar(false);
      setNombreRed('');
    } catch (error) {
      alert(error.message || 'No se pudo agregar la red social.');
    } finally {
      setGuardando(false);
    }
  };

  const abrirEditarRed = (red) => {
    setRedAEditar(red);
    setNombreRedEditar(red.nombre);
    setModalEditarRed(true);
  };

  const guardarEdicionRed = async () => {
    if (!redAEditar || !nombreRedEditar.trim()) {
      alert('Escribe el nombre de la red social.');
      return;
    }

    setGuardandoEdicionRed(true);

    try {
      const actualizada = await editarRedSocial(
        redAEditar.id,
        { nombre: nombreRedEditar.trim() },
        token
      );
      await cargarRedes();
      if (Number(redSeleccionada?.id) === Number(actualizada.id)) {
        setRedSeleccionada(actualizada);
      }
      setModalEditarRed(false);
      setRedAEditar(null);
      setNombreRedEditar('');
    } catch (error) {
      alert(error.message || 'No se pudo editar la red social.');
    } finally {
      setGuardandoEdicionRed(false);
    }
  };

  const pedirEliminarRed = async (red) => {
    try {
      const todos = await obtenerPerfilesSociales(token);
      const tienePerfiles = todos.some(
        (perfil) => Number(perfil.redSocialId) === Number(red.id)
      );

      if (tienePerfiles) {
        setRedConPerfiles(red);
        setModalRedConPerfiles(true);
        return;
      }

      setRedAEliminar(red);
      setModalEliminarRed(true);
    } catch (error) {
      alert(error.message || 'No se pudo verificar los perfiles asociados.');
    }
  };

  const confirmarEliminarRed = async () => {
    if (!redAEliminar) return;

    const red = redAEliminar;
    setEliminandoRed(true);

    try {
      await eliminarRedSocial(red.id, token);
      await cargarRedes();
      if (Number(redSeleccionada?.id) === Number(red.id)) {
        setModalUsuarios(false);
        setRedSeleccionada(null);
        setPerfiles([]);
      }
      setModalEliminarRed(false);
      setRedAEliminar(null);
    } catch (error) {
      alert(
        error.message ||
          'No se pudo eliminar la red social. Verifica que no tenga perfiles asociados.'
      );
    } finally {
      setEliminandoRed(false);
    }
  };

  const cargarPerfilesDeRed = async (red) => {
    setCargandoPerfiles(true);
    try {
      const [todos, datosPersonas] = await Promise.all([
        obtenerPerfilesSociales(token),
        obtenerPersonas(token)
      ]);
      const filtrados = todos.filter(
        (perfil) => Number(perfil.redSocialId) === Number(red.id)
      );
      setPerfiles(filtrados);
      setPersonas(datosPersonas);
    } catch (error) {
      alert(error.message || 'No se pudieron cargar los usuarios.');
    } finally {
      setCargandoPerfiles(false);
    }
  };

  const verUsuarios = async (red) => {
    setRedSeleccionada(red);
    setBusquedaPerfiles('');
    setBusquedaPersonas('');
    setModalUsuarios(true);
    await cargarPerfilesDeRed(red);
  };

  const abrirAgregarPerfil = () => {
    setPersonaSeleccionadaId('');
    setBusquedaPersonas('');
    setUrlNuevoPerfil(prefijoRedSocial(redSeleccionada?.nombre));
    setModalAgregarPerfil(true);
  };

  const seleccionarRedParaPerfil = async (red) => {
    setRedSeleccionada(red);
    setUrlNuevoPerfil(prefijoRedSocial(red.nombre));
    setBusquedaPersonas('');
    setModalSeleccionarRed(false);
    setModalAgregarPerfil(true);
    await cargarPerfilesDeRed(red);
  };

  const guardarPerfil = async () => {
    if (!redSeleccionada) return;

    const urlFinal = completarUrlPerfil(redSeleccionada.nombre, urlNuevoPerfil);
    const prefijo = prefijoRedSocial(redSeleccionada.nombre);

    if (!personaSeleccionadaId || !urlFinal) {
      alert('Selecciona una persona y escribe la URL del perfil.');
      return;
    }

    if (urlFinal === prefijo) {
      alert('Escribe el usuario o la dirección completa del perfil.');
      return;
    }

    setGuardandoPerfil(true);

    try {
      await crearPerfilSocial(
        {
          usuarioId: Number(personaSeleccionadaId),
          redSocialId: Number(redSeleccionada.id),
          urlPerfil: urlFinal
        },
        token
      );
      await cargarPerfilesDeRed(redSeleccionada);
      setModalAgregarPerfil(false);
      setPersonaSeleccionadaId('');
      setUrlNuevoPerfil('');
    } catch (error) {
      alert(error.message || 'No se pudo agregar el perfil social.');
    } finally {
      setGuardandoPerfil(false);
    }
  };

  const editarPerfil = (perfil) => {
    setModalUsuarios(false);
    router.push({
      pathname: '/perfil',
      params: {
        redSocialId: String(perfil.redSocialId),
        usuarioId: String(perfil.usuarioId),
        redSocial: perfil.redSocial,
        usuario: perfil.usuario,
        urlPerfil: perfil.urlPerfil
      }
    });
  };

  const pedirEliminar = (perfil) => {
    setPerfilAEliminar(perfil);
    setModalEliminar(true);
  };

  const confirmarEliminar = async () => {
    if (!perfilAEliminar) return;

    const perfil = perfilAEliminar;
    setModalEliminar(false);
    setPerfilAEliminar(null);

    try {
      await eliminarPerfilSocial(perfil.redSocialId, perfil.usuarioId, token);
      if (redSeleccionada) {
        await cargarPerfilesDeRed(redSeleccionada);
      }
    } catch (error) {
      alert(error.message || 'No se pudo eliminar el perfil social.');
    }
  };

  const personasDisponibles = personas.filter(
    (persona) =>
      !perfiles.some(
        (perfil) => Number(perfil.usuarioId) === Number(persona.id)
      )
  );

  const redesFiltradas = redes.filter((red) =>
    coincideAlguno([red.nombre], busqueda)
  );

  const redesModalFiltradas = redes.filter((red) =>
    coincideAlguno([red.nombre], busquedaRedes)
  );

  const perfilesFiltrados = perfiles.filter((perfil) =>
    coincideAlguno(
      [perfil.usuario, perfil.urlPerfil, perfil.redSocial],
      busquedaPerfiles
    )
  );

  const personasDisponiblesFiltradas = personasDisponibles.filter((persona) =>
    coincideAlguno(
      [persona.nombreCompleto, persona.nombres, persona.apellidos],
      busquedaPersonas
    )
  );

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>Redes sociales</Text>

      <TouchableOpacity style={estilos.botonAgregar} onPress={abrirAgregar}>
        <Text style={estilos.textoBotonAgregar}>+ Agregar red social</Text>
      </TouchableOpacity>

      <Buscador
        valor={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar redes sociales..."
      />

      {cargando ? (
        <ActivityIndicator size="large" color="#208AEF" style={estilos.cargando} />
      ) : (
        <ScrollView contentContainerStyle={estilos.lista}>
          {redes.length === 0 ? (
            <Text style={estilos.vacio}>No hay redes sociales registradas.</Text>
          ) : redesFiltradas.length === 0 ? (
            <Text style={estilos.vacio}>No hay redes que coincidan con la búsqueda.</Text>
          ) : (
            redesFiltradas.map((red) => (
              <View key={red.id} style={estilos.tarjeta}>
                <Text style={estilos.nombre}>{red.nombre}</Text>

                <View style={estilos.acciones}>
                  <TouchableOpacity
                    style={[estilos.boton, estilos.botonVer]}
                    onPress={() => verUsuarios(red)}
                  >
                    <Text style={estilos.textoBotonVer}>Ver usuarios</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[estilos.boton, estilos.botonEditar]}
                    onPress={() => abrirEditarRed(red)}
                  >
                    <Text style={estilos.textoBotonEditar}>Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[estilos.boton, estilos.botonPeligro]}
                    onPress={() => pedirEliminarRed(red)}
                  >
                    <Text style={estilos.textoBotonPeligro}>Eliminar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      <Modal
        visible={modalAgregar}
        transparent
        animationType="slide"
        onRequestClose={() => setModalAgregar(false)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            <Text style={estilos.tituloModal}>Agregar red social</Text>

            <TextInput
              style={estilos.campo}
              placeholder="Nombre de la red social"
              value={nombreRed}
              onChangeText={setNombreRed}
            />

            <TouchableOpacity
              style={estilos.botonGuardar}
              onPress={guardarRed}
              disabled={guardando}
            >
              {guardando ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={estilos.textoBotonGuardar}>Guardar</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.botonCancelar}
              onPress={() => setModalAgregar(false)}
            >
              <Text style={estilos.textoBotonCancelar}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalEditarRed}
        transparent
        animationType="slide"
        onRequestClose={() => setModalEditarRed(false)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            <Text style={estilos.tituloModal}>Editar red social</Text>

            <TextInput
              style={estilos.campo}
              placeholder="Nombre de la red social"
              value={nombreRedEditar}
              onChangeText={setNombreRedEditar}
            />

            <TouchableOpacity
              style={estilos.botonGuardar}
              onPress={guardarEdicionRed}
              disabled={guardandoEdicionRed}
            >
              {guardandoEdicionRed ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={estilos.textoBotonGuardar}>Guardar cambios</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.botonCancelar}
              onPress={() => setModalEditarRed(false)}
            >
              <Text style={estilos.textoBotonCancelar}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalEliminarRed}
        transparent
        animationType="fade"
        onRequestClose={() => setModalEliminarRed(false)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            <Text style={estilos.tituloModal}>Eliminar red social</Text>
            <Text style={estilos.textoConfirmacion}>
              ¿Seguro que quieres eliminar {redAEliminar?.nombre}? Solo se puede
              eliminar si no tiene perfiles asociados.
            </Text>

            <View style={estilos.accionesModal}>
              <TouchableOpacity
                style={[estilos.botonModal, estilos.botonModalCancelar]}
                onPress={() => setModalEliminarRed(false)}
              >
                <Text style={estilos.textoModalCancelar}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[estilos.botonModal, estilos.botonModalPeligro]}
                onPress={confirmarEliminarRed}
                disabled={eliminandoRed}
              >
                {eliminandoRed ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={estilos.textoBotonBlanco}>Eliminar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalRedConPerfiles}
        transparent
        animationType="fade"
        onRequestClose={() => setModalRedConPerfiles(false)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            <Text style={estilos.tituloModal}>No se puede eliminar</Text>
            <Text style={estilos.textoConfirmacion}>
              La red social &quot;{redConPerfiles?.nombre}&quot; no se puede
              eliminar porque tiene perfiles asociados.
            </Text>

            <TouchableOpacity
              style={estilos.botonGuardar}
              onPress={() => {
                setModalRedConPerfiles(false);
                setRedConPerfiles(null);
              }}
            >
              <Text style={estilos.textoBotonGuardar}>Entendido</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalUsuarios}
        transparent
        animationType="slide"
        onRequestClose={() => setModalUsuarios(false)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            <Text style={estilos.tituloModal}>
              Usuarios de {redSeleccionada?.nombre}
            </Text>

            <TouchableOpacity
              style={estilos.botonAgregarPerfil}
              onPress={abrirAgregarPerfil}
            >
              <Text style={estilos.textoBotonAgregarPerfil}>
                + Agregar perfil a esta red
              </Text>
            </TouchableOpacity>

            <Buscador
              valor={busquedaPerfiles}
              onChangeText={setBusquedaPerfiles}
              placeholder="Buscar perfiles..."
            />

            {cargandoPerfiles ? (
              <ActivityIndicator color="#208AEF" style={estilos.cargandoPerfiles} />
            ) : (
              <ScrollView style={estilos.listaModal}>
                {perfiles.length === 0 ? (
                  <Text style={estilos.vacio}>Nadie usa esta red social todavía.</Text>
                ) : perfilesFiltrados.length === 0 ? (
                  <Text style={estilos.vacio}>No hay perfiles que coincidan.</Text>
                ) : (
                  perfilesFiltrados.map((perfil) => (
                    <View
                      key={`${perfil.redSocialId}-${perfil.usuarioId}`}
                      style={estilos.tarjetaPerfil}
                    >
                      <Text style={estilos.nombrePerfil}>{perfil.usuario}</Text>
                      <Text style={estilos.urlPerfil}>{perfil.urlPerfil}</Text>

                      <View style={estilos.acciones}>
                        <TouchableOpacity
                          style={[estilos.boton, estilos.botonEditar]}
                          onPress={() => editarPerfil(perfil)}
                        >
                          <Text style={estilos.textoBotonEditar}>Editar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[estilos.boton, estilos.botonPeligro]}
                          onPress={() => pedirEliminar(perfil)}
                        >
                          <Text style={estilos.textoBotonPeligro}>Eliminar</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))
                )}
              </ScrollView>
            )}

            <TouchableOpacity
              style={estilos.botonCancelar}
              onPress={() => setModalUsuarios(false)}
            >
              <Text style={estilos.textoBotonCancelar}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalSeleccionarRed}
        transparent
        animationType="slide"
        onRequestClose={() => setModalSeleccionarRed(false)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            <Text style={estilos.tituloModal}>Seleccionar red social</Text>

            <Buscador
              valor={busquedaRedes}
              onChangeText={setBusquedaRedes}
              placeholder="Buscar redes..."
            />

            <ScrollView style={estilos.listaModal}>
              {redes.length === 0 ? (
                <Text style={estilos.vacio}>No hay redes sociales registradas.</Text>
              ) : redesModalFiltradas.length === 0 ? (
                <Text style={estilos.vacio}>No hay redes que coincidan.</Text>
              ) : (
                redesModalFiltradas.map((red) => (
                  <TouchableOpacity
                    key={red.id}
                    style={estilos.itemSelector}
                    onPress={() => seleccionarRedParaPerfil(red)}
                  >
                    <Text style={estilos.textoItemSelector}>{red.nombre}</Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>

            <TouchableOpacity
              style={estilos.botonCancelar}
              onPress={() => setModalSeleccionarRed(false)}
            >
              <Text style={estilos.textoBotonCancelar}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalAgregarPerfil}
        transparent
        animationType="slide"
        onRequestClose={() => setModalAgregarPerfil(false)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            <Text style={estilos.tituloModal}>
              Agregar perfil a {redSeleccionada?.nombre}
            </Text>

            <Text style={estilos.etiqueta}>Persona</Text>
            <Buscador
              valor={busquedaPersonas}
              onChangeText={setBusquedaPersonas}
              placeholder="Buscar personas..."
            />
            {cargandoPerfiles ? (
              <ActivityIndicator color="#208AEF" style={estilos.cargandoPerfiles} />
            ) : (
              <ScrollView style={estilos.listaPersonasModal}>
                {personas.length === 0 ? (
                  <Text style={estilos.vacio}>No hay personas registradas.</Text>
                ) : personasDisponibles.length === 0 ? (
                  <Text style={estilos.vacio}>
                    Todas las personas ya tienen perfil en esta red.
                  </Text>
                ) : personasDisponiblesFiltradas.length === 0 ? (
                  <Text style={estilos.vacio}>No hay personas que coincidan.</Text>
                ) : (
                  personasDisponiblesFiltradas.map((persona) => (
                    <TouchableOpacity
                      key={persona.id}
                      style={[
                        estilos.opcionPersona,
                        String(persona.id) === String(personaSeleccionadaId) &&
                          estilos.opcionPersonaActiva
                      ]}
                      onPress={() => setPersonaSeleccionadaId(String(persona.id))}
                    >
                      <Text
                        style={[
                          estilos.textoOpcionPersona,
                          String(persona.id) === String(personaSeleccionadaId) &&
                            estilos.textoOpcionPersonaActiva
                        ]}
                      >
                        {persona.nombreCompleto}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </ScrollView>
            )}

            <Text style={estilos.etiqueta}>URL del perfil</Text>
            <TextInput
              style={estilos.campo}
              placeholder={prefijoRedSocial(redSeleccionada?.nombre)}
              value={urlNuevoPerfil}
              onChangeText={setUrlNuevoPerfil}
              autoCapitalize="none"
            />
            <Text style={estilos.ayudaCampo}>
              Escribe solo el usuario o la dirección completa. Ejemplo: {prefijoRedSocial(redSeleccionada?.nombre)}usuario
            </Text>

            <TouchableOpacity
              style={estilos.botonGuardar}
              onPress={guardarPerfil}
              disabled={guardandoPerfil}
            >
              {guardandoPerfil ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={estilos.textoBotonGuardar}>Agregar perfil</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.botonCancelar}
              onPress={() => setModalAgregarPerfil(false)}
            >
              <Text style={estilos.textoBotonCancelar}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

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
              ¿Seguro que quieres eliminar el perfil de {perfilAEliminar?.usuario} en{' '}
              {perfilAEliminar?.redSocial}?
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
                onPress={confirmarEliminar}
              >
                <Text style={estilos.textoBotonBlanco}>Eliminar</Text>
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
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#0f243f',
    marginBottom: 12
  },
  botonAgregar: {
    backgroundColor: '#208AEF',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16
  },
  textoBotonAgregar: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15
  },
  cargando: {
    marginTop: 30
  },
  lista: {
    paddingBottom: 30
  },
  vacio: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: 20
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  nombre: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f243f',
    marginBottom: 10
  },
  botonVer: {
    backgroundColor: '#e8f1ff',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center'
  },
  textoBotonVer: {
    color: '#208AEF',
    fontWeight: '700',
    fontSize: 14
  },
  botonAgregarPerfil: {
    backgroundColor: '#e8f1ff',
    paddingVertical: 11,
    borderRadius: 9,
    alignItems: 'center',
    marginBottom: 12
  },
  textoBotonAgregarPerfil: {
    color: '#208AEF',
    fontWeight: '700',
    fontSize: 14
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
    padding: 18,
    maxHeight: '85%'
  },
  tituloModal: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0f243f',
    marginBottom: 12
  },
  campo: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    color: '#1f2937'
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
    marginTop: 4
  },
  ayudaCampo: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 17,
    marginTop: -4,
    marginBottom: 10
  },
  listaPersonasModal: {
    maxHeight: 220,
    marginBottom: 10
  },
  opcionPersona: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 6
  },
  opcionPersonaActiva: {
    backgroundColor: '#208AEF',
    borderColor: '#208AEF'
  },
  textoOpcionPersona: {
    color: '#334155',
    fontSize: 14
  },
  textoOpcionPersonaActiva: {
    color: '#ffffff',
    fontWeight: '600'
  },
  botonGuardar: {
    backgroundColor: '#208AEF',
    paddingVertical: 12,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 6
  },
  textoBotonGuardar: {
    color: '#ffffff',
    fontWeight: '700'
  },
  botonCancelar: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4
  },
  textoBotonCancelar: {
    color: '#64748b',
    fontWeight: '600'
  },
  cargandoPerfiles: {
    marginVertical: 24
  },
  listaModal: {
    maxHeight: 360
  },
  itemSelector: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  textoItemSelector: {
    fontSize: 15,
    color: '#1f2937'
  },
  tarjetaPerfil: {
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  nombrePerfil: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f243f',
    marginBottom: 4
  },
  urlPerfil: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 2
  },
  acciones: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10
  },
  boton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center'
  },
  botonEditar: {
    backgroundColor: '#fff4d6'
  },
  botonPeligro: {
    backgroundColor: '#fee2e2'
  },
  textoBotonEditar: {
    color: '#b45309',
    fontWeight: '600',
    fontSize: 13
  },
  textoBotonPeligro: {
    color: '#dc2626',
    fontWeight: '600',
    fontSize: 13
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
