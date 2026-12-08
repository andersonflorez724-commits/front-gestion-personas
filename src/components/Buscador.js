import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, TextInput, View } from 'react-native';

export default function Buscador({
  valor,
  onChangeText,
  placeholder = 'Buscar...'
}) {
  return (
    <View style={estilos.contenedor}>
      <Ionicons name="search-outline" size={18} color="#64748b" />
      <TextInput
        style={estilos.campo}
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        value={valor}
        onChangeText={onChangeText}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 14
  },
  campo: {
    flex: 1,
    paddingVertical: 10,
    color: '#1f2937',
    fontSize: 14
  }
});
