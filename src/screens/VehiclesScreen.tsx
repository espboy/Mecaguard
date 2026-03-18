import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function VehiclesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Mis vehículos</Text>
      <Text style={styles.text}>
        Aquí después agregaremos registrar, editar y seleccionar vehículos.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 12,
  },
  text: {
    fontSize: 15,
    color: '#475569',
  },
});