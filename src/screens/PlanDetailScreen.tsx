import React from 'react';
import {SafeAreaView, ScrollView, StyleSheet, Text, View} from 'react-native';

type RouteParams = {
  title: string;
  lines: string[];
};

export default function PlanDetailScreen({route}: any) {
  const params: RouteParams = route.params;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>{params.title}</Text>
        <View style={styles.card}>
          {params.lines.map((l, i) => (
            <Text key={i} style={styles.line}>
              • {l}
            </Text>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: '#f8fafc'},
  container: {padding: 20, paddingBottom: 30},
  title: {fontSize: 20, fontWeight: '900', color: '#0f172a', marginBottom: 12},
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  line: {marginTop: 10, fontSize: 13, color: '#334155', lineHeight: 18},
});