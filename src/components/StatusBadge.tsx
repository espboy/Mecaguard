import React from 'react';
import {StyleSheet, Text, View} from 'react-native';

type Props = {
  level: 'low' | 'medium' | 'high';
  label?: string;
};

export default function StatusBadge({level, label}: Props) {
  const config = {
    low: {
      text: label || 'Bajo',
      backgroundColor: '#dcfce7',
      textColor: '#166534',
    },
    medium: {
      text: label || 'Medio',
      backgroundColor: '#fef3c7',
      textColor: '#92400e',
    },
    high: {
      text: label || 'Alto',
      backgroundColor: '#fee2e2',
      textColor: '#991b1b',
    },
  };

  const current = config[level];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: current.backgroundColor,
        },
      ]}>
      <Text
        style={[
          styles.text,
          {
            color: current.textColor,
          },
        ]}>
        {current.text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 6,
  },
  text: {
    fontSize: 13,
    fontWeight: '700',
  },
});