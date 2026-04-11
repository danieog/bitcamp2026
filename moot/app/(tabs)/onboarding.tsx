import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";

const steps = [
  "Intro",
  "Basic Info",
  "ID Verification",
  "Onboarding Questions",
  "Favorites",
  "Final Questions",
  "Complete",
];

export default function OnboardingScreen() {
  const [step, setStep] = useState(0);

  const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
  const back = () => setStep((s) => Math.max(s - 1, 0));

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <View style={styles.card}>
            <Text style={styles.title}>Welcome</Text>
            <Text style={styles.text}>We will guide you through onboarding.</Text>
          </View>
        );

      case 1:
        return (
          <View style={styles.card}>
            <Text style={styles.title}>Basic Info</Text>
            <TextInput placeholder="Name" style={styles.input} />
            <TextInput placeholder="Age" style={styles.input} keyboardType="numeric" />
            <TextInput placeholder="Location" style={styles.input} />
          </View>
        );

      case 2:
        return (
          <View style={styles.card}>
            <Text style={styles.title}>ID Verification</Text>
            <Text style={styles.text}>Upload a government-issued ID.</Text>
            <TouchableOpacity style={styles.buttonSecondary}>
              <Text>Upload ID</Text>
            </TouchableOpacity>
          </View>
        );

      case 3:
        return (
          <View style={styles.card}>
            <Text style={styles.title}>Onboarding Questions</Text>
            <TextInput placeholder="What are your interests?" style={styles.input} />
            <TextInput placeholder="What are you looking for?" style={styles.input} />
          </View>
        );

      case 4:
        return (
          <View style={styles.card}>
            <Text style={styles.title}>Favorites</Text>
            <TextInput placeholder="Favorite music" style={styles.input} />
            <TextInput placeholder="Favorite activities" style={styles.input} />
          </View>
        );

      case 5:
        return (
          <View style={styles.card}>
            <Text style={styles.title}>Final Questions</Text>
            <TextInput placeholder="Describe yourself" style={styles.input} multiline />
            <TextInput placeholder="Anything else we should know?" style={styles.input} multiline />
          </View>
        );

      case 6:
        return (
          <View style={styles.card}>
            <Text style={styles.title}>Complete</Text>
            <Text style={styles.text}>You're all set.</Text>
            <TouchableOpacity style={styles.button}>
              <Text style={{ color: "white" }}>Finish</Text>
            </TouchableOpacity>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.stepText}>Step {step + 1} / {steps.length}</Text>
      {renderStep()}

      <View style={styles.nav}>
        {step > 0 && (
          <TouchableOpacity onPress={back} style={styles.buttonSecondary}>
            <Text>Back</Text>
          </TouchableOpacity>
        )}

        {step < steps.length - 1 && (
          <TouchableOpacity onPress={next} style={styles.button}>
            <Text style={{ color: "white" }}>Next</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  stepText: {
    textAlign: "center",
    marginBottom: 10,
    fontWeight: "600",
  },
  card: {
    padding: 20,
    borderRadius: 12,
    backgroundColor: "#f5f5f5",
    marginBottom: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 10,
  },
  text: {
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  nav: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  button: {
    backgroundColor: "black",
    padding: 12,
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
  },
  buttonSecondary: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 100,
    alignItems: "center",
  },
});