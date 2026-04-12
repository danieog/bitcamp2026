import { Image } from 'expo-image';
import { ScrollView, StyleSheet, TouchableOpacity, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Link } from 'expo-router';

export default function HomeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.titleContainer}>
        <ThemedText type="title">MOOT</ThemedText>
        <ThemedText type="subtitle">Meet Others Off Traits</ThemedText>
      </View>

      <View style={styles.imageContainer}>
        <Image
          source={require('../../assets/images/moot_logo.png')}
          style={styles.image}
          contentFit="cover"
        />
      </View>

      <View style={styles.stepContainer}>
        <ThemedText type="subtitle">Welcome to MOOT! Or welcome back!</ThemedText>
        <ThemedText>
          Login in or sign up if you are a new user!
        </ThemedText>
      </View>
<<<<<<< HEAD
=======
      
      <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
      <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain"/>

>>>>>>> 41d7035 (added clouds)
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Log In</Text>
          <Link href="/login" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.buttonSecondary]}>
          <Text style={styles.buttonText}>Sign Up</Text>
          <Link href="/(tabs)/signup" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#DEE8F7',
    flexGrow: 1,
    padding: 32,
    gap: 16,
    alignItems:'center',
    justifyContent: 'center'
  },
  titleContainer: {
    alignItems: 'center',
    fontFamily: 'Poppins_600SemiBold',
    gap: 8,
<<<<<<< HEAD
=======

  },backgroundImage: {
    position: 'absolute',
    bottom: -70,
    width: '100%',
    height: '60%',
    opacity: 0.3,
>>>>>>> 41d7035 (added clouds)
  },
  cloudsImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: -20,
    width: '120%',
    height: '30%',
    opacity: 0.5,
    zIndex: -1,
  },


  imageContainer: {
    width: '100%',
    height: 250,
    borderRadius: 12,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center'
  },
  image: {
    width: '70%',
    height: '70%',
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
    borderRadius: 40,
    width: 100,
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: '#1D3D47',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
    fontFamily: 'Poppins_600SemiBold',

  },
});
