import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text, FlatList, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import {useRouter} from "expo-router";

export default function HomeScreen() {
  const router = useRouter();
  const [tasks, setTasks] = useState<any[]>([]);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [editingId, setEditingId] = useState(null); 

  //const API_URL = 'http://172.16.99.197:3000/tasks';
  const API_URL = 'http://192.168.100.20:3000/tasks';

  const getTasks = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error("Error de conexión:", error);
    }
  };

  const saveTask = async () => {
    if(!newTaskTitle.trim()) return alert("El título no puede estar vacío");
    
    try {
      if (editingId !== null) {
        // MODO EDICIÓN
        const taskToEdit = tasks.find((t: any) => t.id === editingId);
        const currentCompleted = taskToEdit ? taskToEdit.completed : 0; // Evita el error de "undefined"

        await fetch(`${API_URL}/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            title: newTaskTitle, 
            description: newDescription, 
            completed: currentCompleted 
          })
        });
        setEditingId(null); // Salimos del modo edición
      } else {
        // MODO CREAR
        await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: newTaskTitle, description: newDescription, completed: 0 })
        });
      }

      setNewTaskTitle('');
      setNewDescription('');
      getTasks();
    } catch(error){
      console.error("Error al guardar tarea:", error);
    }
  };

  // Prepara los inputs con los datos de la tarea seleccionada
  const startEditing = (task: any) => {
    setNewTaskTitle(task.title);
    setNewDescription(task.description);
    setEditingId(task.id);
  };

  // Limpia los inputs si el usuario se arrepiente de editar
  const cancelEditing = () => {
    setNewTaskTitle('');
    setNewDescription('');
    setEditingId(null);
  };

  const deleteTasks = async (id: number) => {
    try {
      alert("¿Confirma que desea eliminar esta tarea? Esta acción no se puede deshacer.");
      const response = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if(response.ok) getTasks(); 
    } catch (error) {
      console.error("Error al eliminar la tarea:", error);
    }
  };

  const toggleComplete = async (task: any) => {
    try {
      const newStatus = task.completed === 1 ? 0 : 1; 
      const response = await fetch(`${API_URL}/${task.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: task.title, description: task.description, completed: newStatus }),
      });
      if (response.ok) getTasks(); 
    } catch (error) {
      console.error("Error al actualizar estado:", error);
    }
  };

  const showDetails = (item: any) => {
    router.push({
      pathname: '/details' as any,
      params: {
        id: item.id,
        title: item.title,
        description: item.description,
        completed: item.completed
      }
    });
  };

  useEffect(() => {
    getTasks();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Administrador de Tareas</Text>

      <View style={styles.inputContainer}>
        <TextInput 
          style={styles.input}
          placeholder={editingId ? 'Editando título' : 'Título de la tarea'}
          placeholderTextColor={editingId ? "#28a745" : "#999"}
          value={newTaskTitle}
          onChangeText={setNewTaskTitle}
        />
        <TextInput 
          style={styles.input}
          placeholder={editingId ? "Editando descripción" : "Descripción"}
          placeholderTextColor={editingId ? "#28a745" : "#999"}
          value={newDescription}
          onChangeText={setNewDescription}
        />
        
        {/* Renderizado condicional de botones */}
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity 
            style={[styles.addBtn, { flex: 1, backgroundColor: editingId ? '#28a745' : '#007AFF' }]} 
            onPress={saveTask}
          >
            <Text style={{color: 'white', fontWeight: 'bold', textAlign: 'center'}}>
              {editingId ? 'GUARDAR CAMBIOS' : 'AGREGAR TAREA'}
            </Text>
          </TouchableOpacity>

          {editingId !== null && (
            <TouchableOpacity 
              style={[styles.addBtn, { flex: 1, backgroundColor: '#6c757d' }]} 
              onPress={cancelEditing}
            >
              <Text style={{color: 'white', fontWeight: 'bold', textAlign: 'center'}}>CANCELAR</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item: any) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={[styles.taskCard, item.completed == 1 && styles.taskCompleted]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <TouchableOpacity onPress={() => toggleComplete(item)} style={styles.checkbox}>
                <Text>{item.completed === 1 ? '✅' : '⬜'}</Text>
              </TouchableOpacity>
              <Text style={[styles.taskTitle,item.completed === 1 && styles.textDone]}>{item.title}</Text>
            </View>
            
            <Text style={[styles.taskTitle,item.completed === 1 && styles.textDone, {fontSize: 14, fontWeight: 'normal', marginBottom: 10}]}>
              {item.description}
            </Text>
            
            <View style={styles.viewButtons}>
              <TouchableOpacity style={[styles.button, { backgroundColor: 'green' }]} onPress={() => showDetails(item)}>
                <Text style={styles.buttonText}>Ver</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.button, { backgroundColor: '#FFC107' }]} onPress={() => startEditing(item)}>
                <Text style={styles.buttonText}>Editar</Text>
              </TouchableOpacity>
                    
              <TouchableOpacity style={[styles.button, { backgroundColor: '#F44336' }]} onPress={() => deleteTasks(item.id)}>
                <Text style={styles.buttonText}>Borrar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2F5', paddingTop: 60, paddingHorizontal: 20 },
  title: { fontSize: 32, fontWeight: '800', color: '#1A1A1A', marginBottom: 25, textAlign: 'center', letterSpacing: -1 },
  inputContainer: { backgroundColor: '#FFF', padding: 20, borderRadius: 15, marginBottom: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 5 },
  input: { backgroundColor: '#F8F9FA', borderRadius: 10, padding: 12, fontSize: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E9ECEF' },
  addBtn: { backgroundColor: '#007AFF', padding: 15, borderRadius: 12, justifyContent: 'center', marginTop: 5 },
  taskCard: { backgroundColor: '#FFF', padding: 18, borderRadius: 16, marginBottom: 15, borderLeftWidth: 5, borderLeftColor: '#007AFF', elevation: 3 },
  taskCompleted: { borderLeftColor: '#4CD964', opacity: 0.8 },
  taskTitle: { fontSize: 18, fontWeight: '700', color: '#333', marginBottom: 4 },
  textDone: { textDecorationLine: 'line-through', color: '#ADB5BD' },
  viewButtons: { flexDirection: 'row', gap: 10 },
  button: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  checkbox: { fontSize: 22, marginRight: 10 }
});