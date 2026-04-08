import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function DetailsScreen() {
  // Aquí atrapamos los datos de la tarea
  const params = useLocalSearchParams(); 
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Detalles de la Tarea</Text>

      <View style={styles.card}>
        <Text style={styles.label}>🆔 ID de Tarea:</Text>
        <Text style={styles.value}>{params.id}</Text>

        <Text style={styles.label}>📌 Título:</Text>
        <Text style={styles.value}>{params.title}</Text>

        <Text style={styles.label}>📝 Descripción:</Text>
        {/* Si no hay descripción, mostramos un texto por defecto */}
        <Text style={styles.value}>{params.description || 'Sin descripción'}</Text>

        <Text style={styles.label}>📊 Estado Actual:</Text>
        <Text style={[styles.value, { borderBottomWidth: 0 }]}>
          {/* Ojo: los params viajan como texto (string), por eso comparamos con '1' */}
          {params.completed === '1' ? '✅ Completada' : '⏳ Pendiente'}
        </Text>
      </View>

      {/* Botón para regresar a la lista */}
      <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
        <Text style={styles.backBtnText}>Volver a la lista</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F0F2F5', 
    paddingTop: 60, 
    paddingHorizontal: 20 
  },
  title: { 
    fontSize: 28, 
    fontWeight: '800', 
    color: '#1A1A1A', 
    marginBottom: 25, 
    textAlign: 'center' 
  },
  card: { 
    backgroundColor: '#FFF', 
    padding: 25, 
    borderRadius: 16, 
    elevation: 5, 
    shadowColor: '#000', 
    shadowOpacity: 0.1, 
    shadowRadius: 10 
  },
  label: { 
    fontSize: 14, 
    fontWeight: 'bold', 
    color: '#007AFF', 
    marginTop: 15,
    textTransform: 'uppercase'
  },
  value: { 
    fontSize: 18, 
    color: '#333', 
    marginTop: 5,
    paddingBottom: 10,
    borderBottomWidth: 1, 
    borderBottomColor: '#E9ECEF' 
  },
  backBtn: { 
    backgroundColor: '#333', 
    padding: 15, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginTop: 30 
  },
  backBtnText: { 
    color: '#FFF', 
    fontWeight: 'bold', 
    fontSize: 16 
  }
});