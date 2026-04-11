import { Image } from 'expo-image';
import { ScrollView, StyleSheet, TouchableOpacity, Text } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Link } from 'expo-router';

export default function HomeScreen() {
  return (
    // This is the home page. Use this to get to places. The login and signup pages are just placeholders for now, but they will eventually be fleshed out with actual functionality.
    <ScrollView contentContainerStyle={styles.container}>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">MOOT</ThemedText>
        <ThemedText type="subtitle">Meet Others Off Traits</ThemedText>
      </ThemedView>

      <ThemedView style={styles.imageContainer}>
        <Image
          source={require('@/assets/images/front-page-cow.jpg')}
          style={styles.image}
          contentFit="cover"
        />
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Welcome to MOOT! Or welcome back!</ThemedText>
        <ThemedText>
          Login in to see what you missed or sign up now!
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Log In</Text>
          <Link href="/login" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonSecondary]}>
          <Text style={styles.buttonText}>Sign Up</Text>
          <Link href="/signup" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        </TouchableOpacity>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 32,
    gap: 16,
  },
  titleContainer: {
    alignItems: 'center',
    gap: 8,
  },
  imageContainer: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  buttonContainer: {
    gap: 12,
    marginTop: 16,
  },
  button: {
    backgroundColor: '#A1CEDC',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: '#1D3D47',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});
