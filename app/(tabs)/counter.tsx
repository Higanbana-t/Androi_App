import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useColorScheme } from '@/hooks/use-color-scheme';
import React, { useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';

interface HistoryItem {
  id: string;
  count: number;
  timestamp: Date;
  action: 'increment' | 'decrement' | 'custom';
}

export default function CounterScreen() {
  const [count, setCount] = useState(0);
  const [step, setStep] = useState(1);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [maxCount, setMaxCount] = useState(0);
  const [totalClicks, setTotalClicks] = useState(0);
  const colorScheme = useColorScheme();

  useEffect(() => {
    if (count > maxCount) {
      setMaxCount(count);
    }
  }, [count, maxCount]);

  const addToHistory = (action: 'increment' | 'decrement' | 'custom', newCount: number) => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      count: newCount,
      timestamp: new Date(),
      action,
    };
    setHistory(prev => [newItem, ...prev].slice(0, 10)); // Keep last 10 items
  };

  const handleIncrement = () => {
    const newCount = count + step;
    setCount(newCount);
    setTotalClicks(prev => prev + 1);
    addToHistory('increment', newCount);
  };

  const handleDecrement = () => {
    const newCount = count - step;
    setCount(newCount);
    setTotalClicks(prev => prev + 1);
    addToHistory('decrement', newCount);
  };

  const handleCustomIncrement = () => {
    // For mobile platforms with prompt support
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      Alert.prompt(
        'Tăng tùy chỉnh',
        'Nhập số bạn muốn tăng:',
        [
          { text: 'Hủy', style: 'cancel' },
          {
            text: 'OK',
            onPress: (value?: string) => {
              const num = parseInt(value || '0');
              if (!isNaN(num) && num > 0) {
                const newCount = count + num;
                setCount(newCount);
                setTotalClicks(prev => prev + 1);
                addToHistory('custom', newCount);
              }
            },
          },
        ],
        'plain-text',
        '',
        'numeric'
      );
    } else {
      // Fallback for web
      const newCount = count + 10;
      setCount(newCount);
      setTotalClicks(prev => prev + 1);
      addToHistory('custom', newCount);
      Alert.alert('Tăng tùy chỉnh', `Đã tăng thêm 10 (tính năng nhập số chỉ có trên mobile)`);
    }
  };

  const handleReset = () => {
    Alert.alert(
      'Đặt lại counter',
      'Bạn có chắc muốn đặt lại về 0?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Đặt lại',
          style: 'destructive',
          onPress: () => {
            setCount(0);
            setHistory([]);
            setTotalClicks(0);
            setMaxCount(0);
          },
        },
      ]
    );
  };

  const changeStep = () => {
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      Alert.prompt(
        'Thay đổi bước nhảy',
        `Bước nhảy hiện tại: ${step}`,
        [
          { text: 'Hủy', style: 'cancel' },
          {
            text: 'OK',
            onPress: (value?: string) => {
              const num = parseInt(value || '1');
              if (!isNaN(num) && num > 0) {
                setStep(num);
              }
            },
          },
        ],
        'plain-text',
        step.toString(),
        'numeric'
      );
    } else {
      // Fallback for web
      const steps = [1, 2, 5, 10, 20, 50, 100];
      const currentIndex = steps.indexOf(step);
      const nextIndex = (currentIndex + 1) % steps.length;
      setStep(steps[nextIndex]);
      Alert.alert('Đổi bước nhảy', `Bước nhảy mới: ${steps[nextIndex]}`);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'increment': return '⬆️';
      case 'decrement': return '⬇️';
      case 'custom': return '⚡';
      default: return '•';
    }
  };

  return (
    <ScrollView style={{ flex: 1 }}>
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.title}>
          🔢 Đếm Số Lần Nhấn Nút
        </ThemedText>

        {/* Main Counter Display */}
        <ThemedView style={[
          styles.countContainer,
          { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f0f0f0' }
        ]}>
          <ThemedText style={styles.countLabel}>Giá trị hiện tại:</ThemedText>
          <ThemedText type="title" style={styles.countText}>
            {count}
          </ThemedText>
          <ThemedText style={styles.stepInfo}>Bước nhảy: {step}</ThemedText>
        </ThemedView>

        {/* Control Buttons */}
        <ThemedView style={styles.controlsContainer}>
          <ThemedView style={styles.mainButtonsRow}>
            <TouchableOpacity
              style={[
                styles.controlButton,
                styles.decrementButton,
                { backgroundColor: colorScheme === 'dark' ? '#ff453a' : '#ff3b30' },
              ]}
              onPress={handleDecrement}
              activeOpacity={0.7}
            >
              <ThemedText style={styles.controlButtonText}>➖ -{step}</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.mainButton,
                { backgroundColor: colorScheme === 'dark' ? '#4a90e2' : '#007AFF' },
              ]}
              onPress={handleIncrement}
              activeOpacity={0.7}
            >
              <ThemedText style={styles.mainButtonText}>👆 Nhấn tôi</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.controlButton,
                styles.incrementButton,
                { backgroundColor: colorScheme === 'dark' ? '#34c759' : '#28a745' },
              ]}
              onPress={handleIncrement}
              activeOpacity={0.7}
            >
              <ThemedText style={styles.controlButtonText}>➕ +{step}</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <ThemedView style={styles.secondaryButtonsRow}>
            <TouchableOpacity
              style={[
                styles.secondaryButton,
                { backgroundColor: colorScheme === 'dark' ? '#8e44ad' : '#9b59b6' },
              ]}
              onPress={handleCustomIncrement}
              activeOpacity={0.7}
            >
              <ThemedText style={styles.secondaryButtonText}>⚡ Tăng tùy chỉnh</ThemedText>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.secondaryButton,
                { backgroundColor: colorScheme === 'dark' ? '#f39c12' : '#e67e22' },
              ]}
              onPress={changeStep}
              activeOpacity={0.7}
            >
              <ThemedText style={styles.secondaryButtonText}>⚙️ Đổi bước nhảy</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          {count !== 0 && (
            <TouchableOpacity
              style={[
                styles.resetButton,
                { borderColor: colorScheme === 'dark' ? '#ff453a' : '#ff3b30' }
              ]}
              onPress={handleReset}
              activeOpacity={0.7}
            >
              <ThemedText style={[styles.resetButtonText, { color: colorScheme === 'dark' ? '#ff453a' : '#ff3b30' }]}>
                🔄 Đặt lại tất cả
              </ThemedText>
            </TouchableOpacity>
          )}
        </ThemedView>

        {/* Statistics */}
        <ThemedView style={styles.statsSection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            📊 Thống kê:
          </ThemedText>
          <ThemedView style={styles.statsGrid}>
            <ThemedView style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f9f9f9' }]}>
              <ThemedText style={styles.statValue}>{totalClicks}</ThemedText>
              <ThemedText style={styles.statLabel}>Tổng số lần nhấn</ThemedText>
            </ThemedView>
            <ThemedView style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f9f9f9' }]}>
              <ThemedText style={styles.statValue}>{maxCount}</ThemedText>
              <ThemedText style={styles.statLabel}>Giá trị cao nhất</ThemedText>
            </ThemedView>
            <ThemedView style={[styles.statCard, { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f9f9f9' }]}>
              <ThemedText style={styles.statValue}>{count < 0 ? Math.abs(count) : count}</ThemedText>
              <ThemedText style={styles.statLabel}>Giá trị tuyệt đối</ThemedText>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        {/* History */}
        {history.length > 0 && (
          <ThemedView style={styles.historySection}>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              📜 Lịch sử ({history.length}):
            </ThemedText>
            <ThemedView style={styles.historyList}>
              {history.map((item) => (
                <ThemedView
                  key={item.id}
                  style={[
                    styles.historyItem,
                    { backgroundColor: colorScheme === 'dark' ? '#2a2a2a' : '#f9f9f9' }
                  ]}
                >
                  <ThemedText style={styles.historyIcon}>{getActionIcon(item.action)}</ThemedText>
                  <ThemedView style={styles.historyContent}>
                    <ThemedText style={styles.historyCount}>Giá trị: {item.count}</ThemedText>
                    <ThemedText style={styles.historyTime}>{formatTime(item.timestamp)}</ThemedText>
                  </ThemedView>
                </ThemedView>
              ))}
            </ThemedView>
          </ThemedView>
        )}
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
    marginBottom: 30,
    textAlign: 'center',
  },
  countContainer: {
    padding: 30,
    marginBottom: 30,
    borderRadius: 15,
    alignItems: 'center',
  },
  countLabel: {
    fontSize: 16,
    opacity: 0.7,
    marginBottom: 10,
  },
  countText: {
    fontSize: 56,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  stepInfo: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 10,
  },
  controlsContainer: {
    marginBottom: 30,
    gap: 15,
  },
  mainButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  controlButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  decrementButton: {},
  incrementButton: {},
  controlButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  mainButton: {
    flex: 2,
    paddingVertical: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  mainButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 12,
    minWidth: 200,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resetButton: {
    marginTop: 10,
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  statsSection: {
    marginBottom: 25,
  },
  sectionTitle: {
    marginBottom: 15,
    fontSize: 18,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: 100,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.7,
    textAlign: 'center',
  },
  historySection: {
    marginBottom: 20,
  },
  historyList: {
    gap: 10,
  },
  historyItem: {
    flexDirection: 'row',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    gap: 15,
  },
  historyIcon: {
    fontSize: 24,
  },
  historyContent: {
    flex: 1,
  },
  historyCount: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  historyTime: {
    fontSize: 12,
    opacity: 0.6,
  },
});
