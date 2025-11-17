import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import * as Clipboard from 'expo-clipboard';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';

export default function TextDisplayScreen() {
  const [text, setText] = useState('');
  const colorScheme = useColorScheme();

  // Calculate statistics
  const charCount = text.length;
  const charCountNoSpaces = text.replace(/\s/g, '').length;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lineCount = text ? text.split('\n').length : 0;
  const paragraphCount = text.trim() ? text.split(/\n\s*\n/).filter(p => p.trim()).length : 0;

  const handleClear = () => {
    if (text) {
      Alert.alert(
        'Xóa nội dung',
        'Bạn có chắc muốn xóa toàn bộ nội dung?',
        [
          { text: 'Hủy', style: 'cancel' },
          { text: 'Xóa', style: 'destructive', onPress: () => setText('') },
        ]
      );
    }
  };

  const handleCopy = async () => {
    if (text) {
      await Clipboard.setStringAsync(text);
      Alert.alert('✅ Thành công', 'Đã sao chép vào clipboard!');
    }
  };

  const handleUpperCase = () => {
    setText(text.toUpperCase());
  };

  const handleLowerCase = () => {
    setText(text.toLowerCase());
  };

  const handleCapitalize = () => {
    setText(
      text.split(' ').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
      ).join(' ')
    );
  };

  return (
    <ScrollView style={{ flex: 1 }}>
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.title}>
          📝 Hiển Thị Nội Dung Nhập
        </ThemedText>

        <ThemedView style={styles.inputSection}>
          <ThemedView style={styles.inputHeader}>
            <ThemedText type="subtitle" style={styles.inputLabel}>
              Nhập văn bản:
            </ThemedText>
            <TouchableOpacity onPress={handleClear} disabled={!text}>
              <ThemedText style={[styles.clearText, !text && styles.disabledText]}>
                🗑️ Xóa
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colorScheme === 'dark' ? '#333' : '#f5f5f5',
                color: colorScheme === 'dark' ? '#fff' : '#000',
                borderColor: colorScheme === 'dark' ? '#555' : '#ddd',
              },
            ]}
            placeholder="Nhập nội dung… (hỗ trợ nhiều dòng)"
            placeholderTextColor={colorScheme === 'dark' ? '#888' : '#999'}
            value={text}
            onChangeText={setText}
            multiline
          />
        </ThemedView>

        {/* Statistics Section */}
        <ThemedView style={styles.statsContainer}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            📊 Thống kê:
          </ThemedText>
          <ThemedView style={styles.statsGrid}>
            <ThemedView style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f0f0f0' }]}>
              <ThemedText style={styles.statValue}>{charCount}</ThemedText>
              <ThemedText style={styles.statLabel}>Ký tự</ThemedText>
            </ThemedView>
            <ThemedView style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f0f0f0' }]}>
              <ThemedText style={styles.statValue}>{charCountNoSpaces}</ThemedText>
              <ThemedText style={styles.statLabel}>Không khoảng trắng</ThemedText>
            </ThemedView>
            <ThemedView style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f0f0f0' }]}>
              <ThemedText style={styles.statValue}>{wordCount}</ThemedText>
              <ThemedText style={styles.statLabel}>Từ</ThemedText>
            </ThemedView>
            <ThemedView style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f0f0f0' }]}>
              <ThemedText style={styles.statValue}>{lineCount}</ThemedText>
              <ThemedText style={styles.statLabel}>Dòng</ThemedText>
            </ThemedView>
            <ThemedView style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f0f0f0' }]}>
              <ThemedText style={styles.statValue}>{paragraphCount}</ThemedText>
              <ThemedText style={styles.statLabel}>Đoạn văn</ThemedText>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        {/* Text Transformation Section */}
        {text ? (
          <ThemedView style={styles.actionsContainer}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              ⚙️ Chuyển đổi:
            </ThemedText>
            <ThemedView style={styles.actionButtons}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colorScheme === 'dark' ? '#4a90e2' : '#007AFF' }]}
                onPress={handleUpperCase}
              >
                <ThemedText style={styles.actionButtonText}>CHỮ HOA</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colorScheme === 'dark' ? '#4a90e2' : '#007AFF' }]}
                onPress={handleLowerCase}
              >
                <ThemedText style={styles.actionButtonText}>chữ thường</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colorScheme === 'dark' ? '#4a90e2' : '#007AFF' }]}
                onPress={handleCapitalize}
              >
                <ThemedText style={styles.actionButtonText}>Viết Hoa Đầu</ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colorScheme === 'dark' ? '#34c759' : '#28a745' }]}
                onPress={handleCopy}
              >
                <ThemedText style={styles.actionButtonText}>📋 Sao chép</ThemedText>
              </TouchableOpacity>
            </ThemedView>
          </ThemedView>
        ) : null}

        {/* Display Section */}
        <ThemedView style={styles.displayContainer}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            👀 Xem trước:
          </ThemedText>
          <ThemedView style={[
            styles.displayBox,
            { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f9f9f9' }
          ]}>
            {text ? (
              <ThemedText style={styles.displayText}>{text}</ThemedText>
            ) : (
              <ThemedText style={styles.emptyText}>Chưa có nội dung</ThemedText>
            )}
          </ThemedView>
        </ThemedView>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 30,
  },
  title: {
    marginBottom: 25,
    textAlign: 'center',
  },
  inputSection: {
    marginBottom: 20,
  },
  inputHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 16,
  },
  clearText: {
    color: '#ff3b30',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledText: {
    opacity: 0.3,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  statsContainer: {
    marginBottom: 20,
  },
  sectionTitle: {
    marginBottom: 12,
    fontSize: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: 100,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.7,
    textAlign: 'center',
  },
  actionsContainer: {
    marginBottom: 20,
  },
  actionButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  actionButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    flex: 1,
    minWidth: 100,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  displayContainer: {
    marginBottom: 20,
  },
  displayBox: {
    padding: 20,
    borderRadius: 10,
    minHeight: 100,
  },
  displayText: {
    fontSize: 16,
    lineHeight: 24,
  },
  emptyText: {
    fontSize: 16,
    opacity: 0.5,
    fontStyle: 'italic',
    textAlign: 'center',
  },
});
