import { Image } from 'expo-image';
import { ScrollView, StyleSheet, TouchableOpacity, Text } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
});

export default function LoginScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Log In</ThemedText>
        <ThemedText type="subtitle">Welcome back to MOOT! Let's get you back to the farm!</ThemedText>
      </ThemedView>
    </ScrollView>
  );
}
