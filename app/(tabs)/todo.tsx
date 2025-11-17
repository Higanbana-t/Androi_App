import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useState } from 'react';
import { Alert, FlatList, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
}

type FilterType = 'all' | 'active' | 'completed';

export default function TodoScreen() {
  const [inputText, setInputText] = useState('');
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const colorScheme = useColorScheme();

  const addTodo = (priority: 'low' | 'medium' | 'high' = 'medium') => {
    if (!inputText.trim()) {
      setError('Vui lòng nhập nội dung công việc');
      return;
    }

    const newTodo: TodoItem = {
      id: Date.now().toString(),
      text: inputText.trim(),
      completed: false,
      priority,
      createdAt: new Date(),
    };

    setTodos([...todos, newTodo]);
    setInputText('');
    setError('');
  };

  const toggleComplete = (id: string) => {
    setTodos(todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const deleteTodo = (id: string) => {
    const todoToDelete = todos.find(todo => todo.id === id);
    
    Alert.alert(
      'Xóa công việc',
      `Bạn có chắc muốn xóa "${todoToDelete?.text}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => setTodos(todos.filter(todo => todo.id !== id)),
        },
      ]
    );
  };

  const startEdit = (todo: TodoItem) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const saveEdit = () => {
    if (!editText.trim()) {
      setError('Nội dung không được để trống');
      return;
    }
    
    setTodos(todos.map(todo =>
      todo.id === editingId ? { ...todo, text: editText.trim() } : todo
    ));
    setEditingId(null);
    setEditText('');
    setError('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
    setError('');
  };

  const clearCompleted = () => {
    const completedCount = todos.filter(todo => todo.completed).length;
    if (completedCount === 0) return;

    Alert.alert(
      'Xóa công việc đã hoàn thành',
      `Bạn có chắc muốn xóa ${completedCount} công việc đã hoàn thành?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => setTodos(todos.filter(todo => !todo.completed)),
        },
      ]
    );
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return '#ff3b30';
      case 'medium': return '#ff9500';
      case 'low': return '#34c759';
      default: return '#999';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high': return '🔴 Cao';
      case 'medium': return '🟠 Trung bình';
      case 'low': return '🟢 Thấp';
      default: return '';
    }
  };

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed;
    if (filter === 'completed') return todo.completed;
    return true;
  });

  const stats = {
    total: todos.length,
    active: todos.filter(t => !t.completed).length,
    completed: todos.filter(t => t.completed).length,
    high: todos.filter(t => t.priority === 'high' && !t.completed).length,
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Danh Sách Công Việc
      </ThemedText>

      <ThemedView style={styles.inputContainer}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: colorScheme === 'dark' ? '#333' : '#f5f5f5',
              color: colorScheme === 'dark' ? '#fff' : '#000',
              borderColor: error ? '#ff3b30' : colorScheme === 'dark' ? '#555' : '#ddd',
            },
          ]}
          placeholder="Nhập công việc cần làm…"
          placeholderTextColor={colorScheme === 'dark' ? '#888' : '#999'}
          value={inputText}
          onChangeText={(text) => {
            setInputText(text);
            if (error) setError('');
          }}
          onSubmitEditing={() => addTodo()}
        />

        <TouchableOpacity
          style={[
            styles.addButton,
            { backgroundColor: colorScheme === 'dark' ? '#4a90e2' : '#007AFF' },
          ]}
          onPress={() => addTodo()}
          activeOpacity={0.7}
        >
          <ThemedText style={styles.addButtonText}>+ Thêm việc</ThemedText>
        </TouchableOpacity>
      </ThemedView>

      {error ? (
        <ThemedView style={styles.errorContainer}>
          <ThemedText style={styles.errorText}>⚠️ {error}</ThemedText>
        </ThemedView>
      ) : null}

      <ThemedView style={styles.listContainer}>
        <ThemedText type="subtitle" style={styles.listTitle}>
          Công việc ({todos.length})
        </ThemedText>

        {todos.length === 0 ? (
          <ThemedView style={styles.emptyContainer}>
            <ThemedText style={styles.emptyText}>
              📝 Chưa có công việc nào
            </ThemedText>
            <ThemedText style={styles.emptySubtext}>
              Thêm công việc đầu tiên của bạn!
            </ThemedText>
          </ThemedView>
        ) : (
          <FlatList
            data={todos}
            keyExtractor={(item) => item.id}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                style={[
                  styles.todoItem,
                  {
                    backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f9f9f9',
                    borderColor: colorScheme === 'dark' ? '#444' : '#e0e0e0',
                  },
                ]}
                onPress={() => deleteTodo(item.id)}
                activeOpacity={0.7}
              >
                <ThemedView style={styles.todoContent}>
                  <ThemedText style={styles.todoNumber}>{index + 1}.</ThemedText>
                  <ThemedText style={styles.todoText}>{item.text}</ThemedText>
                </ThemedView>
                <ThemedText style={styles.deleteIcon}>🗑️</ThemedText>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}
      </ThemedView>

      {todos.length > 0 ? (
        <ThemedText style={styles.hintText}>
          💡 Nhấn vào công việc để xóa
        </ThemedText>
      ) : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  title: {
    marginBottom: 25,
    textAlign: 'center',
  },
  inputContainer: {
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
  },
  addButton: {
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 0, 0, 0.1)',
  },
  errorText: {
    color: '#ff3b30',
    fontSize: 14,
    textAlign: 'center',
  },
  listContainer: {
    flex: 1,
    marginTop: 25,
  },
  listTitle: {
    marginBottom: 15,
  },
  listContent: {
    gap: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
    gap: 10,
  },
  emptyText: {
    fontSize: 20,
    opacity: 0.7,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.5,
  },
  todoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
  },
  todoContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  todoNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    opacity: 0.5,
  },
  todoText: {
    fontSize: 16,
    flex: 1,
  },
  deleteIcon: {
    fontSize: 20,
    marginLeft: 10,
  },
  hintText: {
    textAlign: 'center',
    fontSize: 12,
    opacity: 0.6,
    marginTop: 10,
    marginBottom: 10,
  },
});
