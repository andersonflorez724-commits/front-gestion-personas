import { useCallback, useRef, useState } from 'react';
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
import {
  crearPersona,
  editarPersona,
  eliminarPersona,
  obtenerPersonas
} from '../../src/api/personasApi';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import Buscador from '../../src/components/Buscador';
import { coincideAlguno } from '../../src/utils/texto';

function Dato({ etiqueta, valor }) {
  return (
    <View style={estilos.filaDato}>
      <Text style={estilos.etiquetaDato}>{etiqueta}</Text>
      <Text style={estilos.valorDato}>{valor || 'Sin dato'}</Text>
    </View>
  );
}

export default function Personas() {
  const { token } = useAuth();
  const router = useRouter();
  const parametros = useLocalSearchParams();

  const [personas, setPersonas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const busquedaParam = typeof parametros.busqueda === 'string' ? parametros.busqueda : '';
  const [busqueda, setBusqueda] = useState(busquedaParam);
  const ultimaBusquedaParam = useRef(busquedaParam);

  const [modalFormulario, setModalFormulario] = useState(false);
  const [esEdicion, setEsEdicion] = useState(false);
  const [personaEditandoId, setPersonaEditandoId] = useState(null);

  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [correo, setCorreo] = useState('');

  const [modalDetalle, setModalDetalle] = useState(false);
  const [personaDetalle, setPersonaDetalle] = useState(null);

  const [modalEliminar, setModalEliminar] = useState(false);
  const [personaAEliminar, setPersonaAEliminar] = useState(null);

  const cargarPersonas = async () => {
    setCargando(true);
    try {
      const datos = await obtenerPersonas(token);
      setPersonas(datos);
    } catch (error) {
      alert(error.message || 'No se pudieron cargar las personas.');
    } finally {
      setCargando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      cargarPersonas();

      if (busquedaParam && busquedaParam !== ultimaBusquedaParam.current) {
        ultimaBusquedaParam.current = busquedaParam;
        setBusqueda(busquedaParam);
      }
    }, [token, busquedaParam])
  );

  const personasFiltradas = personas.filter((persona) =>
    coincideAlguno(
      [
        persona.nombreCompleto,
        persona.nombres,
        persona.apellidos,
        persona.ciudad,
        persona.correo,
        ...(persona.telefonos || []).map((telefono) => `${telefono.numero} ${telefono.tipo}`),
        ...(persona.perfiles || []).map((perfil) => `${perfil.redSocial} ${perfil.urlPerfil}`)
      ],
      busqueda
    )
  );

  const limpiarFormulario = () => {
    setNombres('');
    setApellidos('');
    setFechaNacimiento('');
    setCiudad('');
    setCorreo('');
    setPersonaEditandoId(null);
  };

  const abrirCrear = () => {
    limpiarFormulario();
    setEsEdicion(false);
    setModalFormulario(true);
  };

  const abrirEditar = (persona) => {
    setNombres(persona.nombres);
    setApellidos(persona.apellidos);
    setFechaNacimiento(persona.fechaNacimiento);
    setCiudad(persona.ciudad);
    setCorreo(persona.correo || '');
    setPersonaEditandoId(persona.id);
    setEsEdicion(true);
    setModalFormulario(true);
  };

  const cerrarFormulario = () => {
    setModalFormulario(false);
    limpiarFormulario();
  };

  const guardar = async () => {
    if (!nombres.trim() || !apellidos.trim() || !fechaNacimiento.trim() || !ciudad.trim()) {
      alert('Completa nombres, apellidos, fecha de nacimiento y ciudad.');
      return;
    }

    const datos = {
      nombres: nombres.trim(),
      apellidos: apellidos.trim(),
      fechaNacimiento: fechaNacimiento.trim(),
      ciudad: ciudad.trim(),
      correo: correo.trim() || null
    };

    setGuardando(true);

    try {
      if (esEdicion) {
        await editarPersona(datos, personaEditandoId, token);
      } else {
        await crearPersona(datos, token);
      }
      await cargarPersonas();
      cerrarFormulario();
    } catch (error) {
      alert(error.message || 'No se pudo guardar la persona.');
    } finally {
      setGuardando(false);
    }
  };

  const abrirDetalle = (persona) => {
    setPersonaDetalle(persona);
    setModalDetalle(true);
  };

  const pedirEliminar = (persona) => {
    setPersonaAEliminar(persona);
    setModalEliminar(true);
  };

  const confirmarEliminar = async () => {
    if (!personaAEliminar) return;

    const persona = personaAEliminar;
    setModalEliminar(false);
    setPersonaAEliminar(null);

    try {
      await eliminarPersona(persona.id, token);
      await cargarPersonas();
    } catch (error) {
      alert(error.message || 'No se pudo eliminar la persona.');
    }
  };

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>Personas</Text>

      <TouchableOpacity style={estilos.botonAgregar} onPress={abrirCrear}>
        <Text style={estilos.textoBotonAgregar}>+ Agregar persona</Text>
      </TouchableOpacity>

      <Buscador
        valor={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar personas..."
      />

      {cargando ? (
        <ActivityIndicator size="large" color="#208AEF" style={estilos.cargando} />
      ) : (
        <ScrollView contentContainerStyle={estilos.lista}>
          {personas.length === 0 ? (
            <Text style={estilos.vacio}>No hay personas registradas.</Text>
          ) : personasFiltradas.length === 0 ? (
            <Text style={estilos.vacio}>No hay personas que coincidan con la búsqueda.</Text>
          ) : (
            personasFiltradas.map((persona) => (
              <View key={persona.id} style={estilos.tarjeta}>
                <Text style={estilos.nombre}>{persona.nombreCompleto}</Text>
                <Text style={estilos.textoDetalle}>
                  {persona.ciudad} · {persona.edad} años
                </Text>

                <View style={estilos.accionesRapidas}>
                  <TouchableOpacity
                    style={estilos.botonRapido}
                    onPress={() =>
                      router.push({
                        pathname: '/(tabs)/telefonos',
                        params: { usuarioId: String(persona.id), nuevo: '1' }
                      })
                    }
                  >
                    <Text style={estilos.textoBotonRapido}>Agregar número</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={estilos.botonRapido}
                    onPress={() =>
                      router.push({
                        pathname: '/(tabs)/redes_sociales',
                        params: { usuarioId: String(persona.id), nuevoPerfil: '1' }
                      })
                    }
                  >
                    <Text style={estilos.textoBotonRapido}>Agregar perfil social</Text>
                  </TouchableOpacity>
                </View>

                <View style={estilos.acciones}>
                  <TouchableOpacity
                    style={[estilos.boton, estilos.botonSecundario]}
                    onPress={() => abrirDetalle(persona)}
                  >
                    <Text style={estilos.textoBotonSecundario}>Ver detalle</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[estilos.boton, estilos.botonEditar]}
                    onPress={() => abrirEditar(persona)}
                  >
                    <Text style={estilos.textoBotonEditar}>Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[estilos.boton, estilos.botonPeligro]}
                    onPress={() => pedirEliminar(persona)}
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
        visible={modalFormulario}
        transparent
        animationType="slide"
        onRequestClose={cerrarFormulario}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            <Text style={estilos.tituloModal}>
              {esEdicion ? 'Editar persona' : 'Agregar persona'}
            </Text>

            <ScrollView>
              <TextInput
                style={estilos.campo}
                placeholder="Nombres"
                value={nombres}
                onChangeText={setNombres}
              />
              <TextInput
                style={estilos.campo}
                placeholder="Apellidos"
                value={apellidos}
                onChangeText={setApellidos}
              />
              <TextInput
                style={estilos.campo}
                placeholder="Fecha de nacimiento (AAAA-MM-DD)"
                value={fechaNacimiento}
                onChangeText={setFechaNacimiento}
              />
              <TextInput
                style={estilos.campo}
                placeholder="Ciudad"
                value={ciudad}
                onChangeText={setCiudad}
              />
              <TextInput
                style={estilos.campo}
                placeholder="Correo"
                value={correo}
                onChangeText={setCorreo}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <TouchableOpacity
                style={estilos.botonGuardar}
                onPress={guardar}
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
                onPress={cerrarFormulario}
              >
                <Text style={estilos.textoBotonCancelar}>Cancelar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={modalDetalle}
        transparent
        animationType="slide"
        onRequestClose={() => setModalDetalle(false)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            {personaDetalle ? (
              <ScrollView>
                <Text style={estilos.tituloModal}>{personaDetalle.nombreCompleto}</Text>

                <Dato etiqueta="Nombres" valor={personaDetalle.nombres} />
                <Dato etiqueta="Apellidos" valor={personaDetalle.apellidos} />
                <Dato etiqueta="Fecha nac." valor={personaDetalle.fechaNacimiento} />
                <Dato etiqueta="Edad" valor={`${personaDetalle.edad} años`} />
                <Dato etiqueta="Ciudad" valor={personaDetalle.ciudad} />
                <Dato etiqueta="Correo" valor={personaDetalle.correo} />

                <Text style={estilos.subtitulo}>Teléfonos</Text>
                {(personaDetalle.telefonos || []).length === 0 ? (
                  <Text style={estilos.itemLista}>Sin teléfonos registrados.</Text>
                ) : (
                  (personaDetalle.telefonos || []).map((telefono) => (
                    <Text key={telefono.id} style={estilos.itemLista}>
                      {telefono.numero} ({telefono.tipo})
                    </Text>
                  ))
                )}

                <Text style={estilos.subtitulo}>Redes sociales</Text>
                {(personaDetalle.perfiles || []).length === 0 ? (
                  <Text style={estilos.itemLista}>Sin redes sociales registradas.</Text>
                ) : (
                  (personaDetalle.perfiles || []).map((perfil) => (
                    <Text
                      key={`${perfil.redSocialId}-${perfil.usuarioId}`}
                      style={estilos.itemLista}
                    >
                      {perfil.redSocial}: {perfil.urlPerfil}
                    </Text>
                  ))
                )}

                <TouchableOpacity
                  style={estilos.botonCancelar}
                  onPress={() => setModalDetalle(false)}
                >
                  <Text style={estilos.textoBotonCancelar}>Cerrar</Text>
                </TouchableOpacity>
              </ScrollView>
            ) : null}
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
            <Text style={estilos.tituloModal}>Eliminar persona</Text>
            <Text style={estilos.textoConfirmacion}>
              ¿Seguro que quieres eliminar a {personaAEliminar?.nombreCompleto}?
              La persona quedará desactivada.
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
    fontSize: 17,
    fontWeight: '700',
    color: '#0f243f',
    marginBottom: 4
  },
  textoDetalle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 2
  },
  accionesRapidas: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10
  },
  botonRapido: {
    flex: 1,
    backgroundColor: '#e8f1ff',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center'
  },
  textoBotonRapido: {
    color: '#208AEF',
    fontWeight: '700',
    fontSize: 12,
    textAlign: 'center'
  },
  acciones: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12
  },
  boton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 8,
    alignItems: 'center'
  },
  botonSecundario: {
    backgroundColor: '#e8f1ff'
  },
  botonEditar: {
    backgroundColor: '#fff4d6'
  },
  botonPeligro: {
    backgroundColor: '#fee2e2'
  },
  textoBotonSecundario: {
    color: '#208AEF',
    fontWeight: '600',
    fontSize: 13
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
  subtitulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f243f',
    marginTop: 14,
    marginBottom: 6
  },
  filaDato: {
    flexDirection: 'row',
    marginBottom: 6
  },
  etiquetaDato: {
    width: 110,
    color: '#64748b',
    fontSize: 14
  },
  valorDato: {
    flex: 1,
    color: '#1f2937',
    fontSize: 14
  },
  itemLista: {
    fontSize: 14,
    color: '#1f2937',
    marginBottom: 4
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

