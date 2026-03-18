import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'ConnectScanner'>;

export default function ConnectScannerScreen({ route, navigation }: Props) {
  const { mode } = route.params;

  const handleContinueDemo = () => {
    if (mode === 'quick') {
      navigation.navigate('QuickDiagnosisScan');
      return;
    }

    navigation.navigate('UsedCarRiskScan');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Conectar escáner</Text>
      <Text style={styles.text}>
        Aquí después conectaremos el ELM327 por Bluetooth.
      </Text>
      <Text style={styles.text}>
        Por ahora puedes continuar en modo demo para avanzar con el flujo.
      </Text>

      <TouchableOpacity style={styles.button} onPress={handleContinueDemo}>
        <Text style={styles.buttonText}>Continuar en modo demo</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
    padding: 20,
    justifyContent: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 16,
  },
  text: {
    fontSize: 15,
    color: '#475569',
    marginBottom: 10,
    lineHeight: 22,
  },
  button: {
    marginTop: 24,
    backgroundColor: '#059669',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});