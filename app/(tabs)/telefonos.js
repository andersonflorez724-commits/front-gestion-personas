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
import {
  crearTelefono,
  editarTelefono,
  eliminarTelefono,
  obtenerTelefonos
} from '../../src/api/telefonosApi';
import { obtenerPersonas } from '../../src/api/personasApi';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import Buscador from '../../src/components/Buscador';
import { coincideAlguno } from '../../src/utils/texto';

const TIPOS = ['Celular', 'Fijo', 'Trabajo', 'Otro'];

const AYUDAS_TELEFONO = {
  Celular: 'Ejemplo: 3001234567 o +573001234567. Solo números; el + va al inicio.',
  Fijo: 'Ejemplo: 6013456789. Solo números, sin espacios ni guiones.',
  Trabajo: 'Ejemplo: +571234567890. Entre 7 y 15 dígitos.',
  Otro: 'Ejemplo: 1234567. Entre 7 y 15 dígitos.'
};

export default function Telefonos() {
  const { token } = useAuth();
  const router = useRouter();
  const parametros = useLocalSearchParams();

  const [telefonos, setTelefonos] = useState([]);
  const [personas, setPersonas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [busquedaPersonas, setBusquedaPersonas] = useState('');

  const [modalFormulario, setModalFormulario] = useState(false);
  const [esEdicion, setEsEdicion] = useState(false);
  const [telefonoEditandoId, setTelefonoEditandoId] = useState(null);

  const [numero, setNumero] = useState('');
  const [tipo, setTipo] = useState('Celular');
  const [usuarioId, setUsuarioId] = useState('');

  const [modalPersonas, setModalPersonas] = useState(false);

  const [modalEliminar, setModalEliminar] = useState(false);
  const [telefonoAEliminar, setTelefonoAEliminar] = useState(null);

  const cargarDatos = async () => {
    setCargando(true);
    try {
      const [datosTelefonos, datosPersonas] = await Promise.all([
        obtenerTelefonos(token),
        obtenerPersonas(token)
      ]);
      setTelefonos(datosTelefonos);
      setPersonas(datosPersonas);
    } catch (error) {
      alert(error.message || 'No se pudieron cargar los teléfonos.');
    } finally {
      setCargando(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      cargarDatos();

      if (parametros.nuevo === '1' && parametros.usuarioId) {
        const id = String(parametros.usuarioId);
        setEsEdicion(false);
        setTelefonoEditandoId(null);
        setNumero('');
        setTipo('Celular');
        setUsuarioId(id);
        setBusquedaPersonas('');
        setModalFormulario(true);
        router.setParams({ nuevo: '', usuarioId: '' });
      }
    }, [token, parametros.nuevo, parametros.usuarioId, router])
  );

  const nombrePersona = (id) => {
    const persona = personas.find(
      (item) => String(item.id) === String(id)
    );
    return persona ? persona.nombreCompleto : `Persona no activa (#${id})`;
  };

  const telefonosFiltrados = telefonos.filter((telefono) =>
    coincideAlguno(
      [
        telefono.numero,
        telefono.tipo,
        nombrePersona(telefono.usuarioId)
      ],
      busqueda
    )
  );

  const personasFiltradas = personas.filter((persona) =>
    coincideAlguno(
      [persona.nombreCompleto, persona.nombres, persona.apellidos, persona.ciudad],
      busquedaPersonas
    )
  );

  const limpiarFormulario = () => {
    setNumero('');
    setTipo('Celular');
    setUsuarioId('');
    setTelefonoEditandoId(null);
    setBusquedaPersonas('');
  };

  const abrirCrear = () => {
    limpiarFormulario();
    setEsEdicion(false);
    setModalFormulario(true);
  };

  const abrirEditar = (telefono) => {
    setNumero(telefono.numero);
    setTipo(telefono.tipo);
    setUsuarioId(String(telefono.usuarioId));
    setTelefonoEditandoId(telefono.id);
    setEsEdicion(true);
    setModalFormulario(true);
  };

  const cerrarFormulario = () => {
    setModalFormulario(false);
    limpiarFormulario();
  };

  const guardar = async () => {
    if (!numero.trim() || !usuarioId) {
      alert('Escribe el número y selecciona una persona.');
      return;
    }

    const datos = {
      usuarioId: Number(usuarioId),
      numero: numero.trim(),
      tipo: tipo
    };

    setGuardando(true);

    try {
      if (esEdicion) {
        await editarTelefono(datos, telefonoEditandoId, token);
      } else {
        await crearTelefono(datos, token);
      }
      await cargarDatos();
      cerrarFormulario();
    } catch (error) {
      alert(error.message || 'No se pudo guardar el teléfono.');
    } finally {
      setGuardando(false);
    }
  };

  const pedirEliminar = (telefono) => {
    setTelefonoAEliminar(telefono);
    setModalEliminar(true);
  };

  const confirmarEliminar = async () => {
    if (!telefonoAEliminar) return;

    const telefono = telefonoAEliminar;
    setModalEliminar(false);
    setTelefonoAEliminar(null);

    try {
      await eliminarTelefono(telefono.id, token);
      await cargarDatos();
    } catch (error) {
      alert(error.message || 'No se pudo eliminar el teléfono.');
    }
  };

  return (
    <View style={estilos.contenedor}>
      <Text style={estilos.titulo}>Teléfonos</Text>

      <TouchableOpacity style={estilos.botonAgregar} onPress={abrirCrear}>
        <Text style={estilos.textoBotonAgregar}>+ Agregar teléfono</Text>
      </TouchableOpacity>

      <Buscador
        valor={busqueda}
        onChangeText={setBusqueda}
        placeholder="Buscar teléfonos..."
      />

      {cargando ? (
        <ActivityIndicator size="large" color="#208AEF" style={estilos.cargando} />
      ) : (
        <ScrollView contentContainerStyle={estilos.lista}>
          {telefonos.length === 0 ? (
            <Text style={estilos.vacio}>No hay teléfonos registrados.</Text>
          ) : telefonosFiltrados.length === 0 ? (
            <Text style={estilos.vacio}>No hay teléfonos que coincidan con la búsqueda.</Text>
          ) : (
            telefonosFiltrados.map((telefono) => (
              <View key={telefono.id} style={estilos.tarjeta}>
                <Text style={estilos.numero}>{telefono.numero}</Text>
                <Text style={estilos.textoDetalle}>Tipo: {telefono.tipo}</Text>
                <Text style={estilos.textoDetalle}>
                  Pertenece a: {nombrePersona(telefono.usuarioId)}
                </Text>

                <View style={estilos.acciones}>
                  <TouchableOpacity
                    style={[estilos.boton, estilos.botonEditar]}
                    onPress={() => abrirEditar(telefono)}
                  >
                    <Text style={estilos.textoBotonEditar}>Editar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[estilos.boton, estilos.botonPeligro]}
                    onPress={() => pedirEliminar(telefono)}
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
              {esEdicion ? 'Editar teléfono' : 'Agregar teléfono'}
            </Text>

            <ScrollView>
              <TextInput
                style={estilos.campo}
                placeholder="Número de teléfono"
                value={numero}
                onChangeText={setNumero}
                keyboardType="phone-pad"
              />
              <Text style={estilos.ayudaCampo}>{AYUDAS_TELEFONO[tipo]}</Text>

              <Text style={estilos.etiqueta}>Tipo</Text>
              <View style={estilos.filaTipos}>
                {TIPOS.map((opcion) => (
                  <TouchableOpacity
                    key={opcion}
                    style={[
                      estilos.opcionTipo,
                      tipo === opcion && estilos.opcionTipoActiva
                    ]}
                    onPress={() => setTipo(opcion)}
                  >
                    <Text
                      style={[
                        estilos.textoOpcionTipo,
                        tipo === opcion && estilos.textoOpcionTipoActiva
                      ]}
                    >
                      {opcion}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={estilos.etiqueta}>Persona</Text>
              <TouchableOpacity
                style={estilos.selector}
                onPress={() => setModalPersonas(true)}
              >
                <Text style={usuarioId ? estilos.textoSeleccionado : estilos.textoPlaceholder}>
                  {usuarioId ? nombrePersona(usuarioId) : 'Seleccionar persona'}
                </Text>
              </TouchableOpacity>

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
        visible={modalPersonas}
        transparent
        animationType="fade"
        onRequestClose={() => setModalPersonas(false)}
      >
        <View style={estilos.fondoModal}>
          <View style={estilos.contenidoModal}>
            <Text style={estilos.tituloModal}>Seleccionar persona</Text>

            <Buscador
              valor={busquedaPersonas}
              onChangeText={setBusquedaPersonas}
              placeholder="Buscar personas..."
            />

            <ScrollView style={estilos.listaModal}>
              {personas.length === 0 ? (
                <Text style={estilos.vacio}>No hay personas registradas.</Text>
              ) : personasFiltradas.length === 0 ? (
                <Text style={estilos.vacio}>No hay personas que coincidan.</Text>
              ) : (
                personasFiltradas.map((persona) => (
                  <TouchableOpacity
                    key={persona.id}
                    style={estilos.itemSelector}
                    onPress={() => {
                      setUsuarioId(String(persona.id));
                      setModalPersonas(false);
                    }}
                  >
                    <Text style={estilos.textoItemSelector}>
                      {persona.nombreCompleto}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>

            <TouchableOpacity
              style={estilos.botonCancelar}
              onPress={() => setModalPersonas(false)}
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
            <Text style={estilos.tituloModal}>Eliminar teléfono</Text>
            <Text style={estilos.textoConfirmacion}>
              ¿Seguro que quieres eliminar el teléfono {telefonoAEliminar?.numero}?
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
  numero: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f243f',
    marginBottom: 4
  },
  textoDetalle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 2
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
  ayudaCampo: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 17,
    marginTop: -4,
    marginBottom: 10
  },
  etiqueta: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
    marginTop: 4
  },
  filaTipos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12
  },
  opcionTipo: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  opcionTipoActiva: {
    backgroundColor: '#208AEF',
    borderColor: '#208AEF'
  },
  textoOpcionTipo: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '600'
  },
  textoOpcionTipoActiva: {
    color: '#ffffff'
  },
  selector: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 10
  },
  textoSeleccionado: {
    color: '#1f2937',
    fontSize: 14
  },
  textoPlaceholder: {
    color: '#94a3b8',
    fontSize: 14
  },
  listaModal: {
    maxHeight: 320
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

