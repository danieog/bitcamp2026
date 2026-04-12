import { useRouter, useLocalSearchParams } from "expo-router";
import React from "react";
import { Text, View, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { Image } from "expo-image";


export default function BigFiveSummary() {
    const router = useRouter();
    const { name, username, password } = useLocalSearchParams<{ name: string; username: string; password: string }>();
    const renderIntro = () => (
        <View style={styles.card}>
            <Text style={styles.title}>The Big Five Personality Traits</Text>

            <Text style={styles.introText}>
                This questionnaire measures your personality across five key dimensions.
                Read about each trait below, then start the questionnaire.
            </Text>

            {/* Openness */}
            <View style={[styles.traitCard, { backgroundColor: "#EEEDFE" }]}>
                <Text style={[styles.traitLetter, { color: "#3C3489" }]}>O</Text>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.traitName, { color: "#3C3489" }]}>Openness</Text>
                    <Text style={[styles.traitDescription, { color: "#534AB7" }]}>
                        You love exploring new ideas, creativity, and adventures—or maybe you prefer sticking to routines and familiar things. Both are great!
                    </Text>
                </View>
            </View>

            {/* Conscientiousness */}
            <View style={[styles.traitCard, { backgroundColor: "#E1F5EE" }]}>
                <Text style={[styles.traitLetter, { color: "#085041" }]}>C</Text>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.traitName, { color: "#085041" }]}>Conscientiousness</Text>
                    <Text style={[styles.traitDescription, { color: "#0F6E56" }]}>
                        You’re super organized and reliable, always planning ahead—or you’re more go-with-the-flow and spontaneous. Either way, you’ve got your own style!
                    </Text>
                </View>
            </View>

            {/* Extraversion */}
            <View style={[styles.traitCard, { backgroundColor: "#FAEEDA" }]}>
                <Text style={[styles.traitLetter, { color: "#633806" }]}>E</Text>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.traitName, { color: "#633806" }]}>Extraversion</Text>
                    <Text style={[styles.traitDescription, { color: "#854F0B" }]}>
                        You thrive around people, love chatting, and get energized socially—or you recharge solo, enjoying quieter, low-key moments. Totally valid either way!
                    </Text>
                </View>
            </View>

            {/* Agreeableness */}
            <View style={[styles.traitCard, { backgroundColor: "#FAECE7" }]}>
                <Text style={[styles.traitLetter, { color: "#712B13" }]}>A</Text>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.traitName, { color: "#712B13" }]}>Agreeableness</Text>
                    <Text style={[styles.traitDescription, { color: "#993C1D" }]}>
                        You’re kind, empathetic, and great at keeping the peace—or you’re more competitive and direct. Both approaches have their strengths!
                    </Text>
                </View>
            </View>

            {/* Neuroticism */}
            <View style={[styles.traitCard, { backgroundColor: "#E6F1FB" }]}>
                <Text style={[styles.traitLetter, { color: "#0C447C" }]}>N</Text>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.traitName, { color: "#0C447C" }]}>Neuroticism</Text>
                    <Text style={[styles.traitDescription, { color: "#185FA5" }]}>
                        You feel emotions deeply and worry sometimes—or you’re naturally chill and bounce back quickly. Life’s ups and downs affect everyone differently!
                    </Text>
                </View>
            </View>

            <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.push({ pathname: "/(tabs)/quiz-stuff/questionnaire", params: { name, username, password } })}>
                    <Text style={styles.primaryButtonText}>Start Questionnaire</Text>
            </TouchableOpacity>
        </View>
    );
    return (
        <View style={styles.wrapper}>
            <Image source={require('../../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
            <Image source={require('../../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain"/>
            <ScrollView contentContainerStyle={styles.container}>
                {renderIntro()}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        flex: 1,
        backgroundColor: '#DEE8F7',
        
    },
    container: {
        flexGrow: 1,
        padding: 16,
        zIndex: 1,
        justifyContent: 'center',
    },
    backgroundImage: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: '60%',
        bottom: 0,
        width: '100%',
        height: '45%',
        opacity: 0.3,
    },
    cloudsImage: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: -20,
        width: '120%',
        height: '30%',
        opacity: 0.5,
        zIndex: 1,
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 16,
        padding: 16,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    title: {
        fontSize: 20,
        fontWeight: "600",
        marginBottom: 12,
        fontFamily: 'Poppins_600SemiBold',
        color: '#1D3D47',
    },
    introText: {
        fontSize: 14,
        color: "#666",
        textAlign: "center",
        marginBottom: 16,
        lineHeight: 20,
    },
    traitCard: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        padding: 12,
        borderRadius: 12,
        marginBottom: 8,
    },
    traitLetter: {
        fontSize: 18,
        fontWeight: "500",
        width: 28,
        textAlign: "center",
        marginTop: 2,
        fontFamily: 'Poppins_600SemiBold',
    },
    traitName: {
        fontSize: 15,
        fontWeight: "500",
        marginBottom: 4,
        fontFamily: 'Poppins_600SemiBold',
    },
    traitDescription: {
        fontSize: 13,
        lineHeight: 18,
    },
    primaryButton: {
        backgroundColor: '#A1CEDC',
        borderRadius: 40,
        padding: 14,
        alignItems: "center",
        marginTop: 12,
    },
    primaryButtonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
        fontFamily: 'Poppins_600SemiBold',
    },
});