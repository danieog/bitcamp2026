import React from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";

export default function Results() {
    const router = useRouter();
    const params = useLocalSearchParams();

    const openness = Number(params.openness) || 0;
    const conscientiousness = Number(params.conscientiousness) || 0;
    const extraversion = Number(params.extraversion) || 0;
    const agreeableness = Number(params.agreeableness) || 0;
    const neuroticism = Number(params.neuroticism) || 0;

    const totalScore =
        openness + conscientiousness + extraversion + agreeableness + neuroticism;

    const traits = [
        {
            letter: "O",
            name: "Openness",
            score: openness,
            bg: "#EEEDFE",
            color: "#3C3489",
        },
        {
            letter: "C",
            name: "Conscientiousness",
            score: conscientiousness,
            bg: "#E1F5EE",
            color: "#085041",
        },
        {
            letter: "E",
            name: "Extraversion",
            score: extraversion,
            bg: "#FAEEDA",
            color: "#633806",
        },
        {
            letter: "A",
            name: "Agreeableness",
            score: agreeableness,
            bg: "#FAECE7",
            color: "#712B13",
        },
        {
            letter: "N",
            name: "Neuroticism",
            score: neuroticism,
            bg: "#E6F1FB",
            color: "#0C447C",
        },
    ];

    return (
        <ScrollView contentContainerStyle={styles.container} bounces={false}>
            <View style={styles.card}>
                {/* Total score */}
                <View style={styles.totalSection}>
                    <Text style={styles.totalLabel}>Your total score</Text>
                    <Text style={styles.totalScore}>{totalScore}</Text>
                </View>

                <View style={styles.divider} />

                <Text style={styles.sectionLabel}>Individual trait scores</Text>

                {/* Trait cards */}
                {traits.map((trait) => (
                    <View
                        key={trait.letter}
                        style={[styles.traitCard, { backgroundColor: trait.bg }]}
                    >
                        <View style={styles.traitLeft}>
                            <Text style={[styles.traitLetter, { color: trait.color }]}>
                                {trait.letter}
                            </Text>
                            <Text style={[styles.traitName, { color: trait.color }]}>
                                {trait.name}
                            </Text>
                        </View>
                        <Text style={[styles.traitScore, { color: trait.color }]}>
                            {trait.score}
                        </Text>
                    </View>
                ))}

                {/* See matches button */}
                <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => router.push("/(tabs)/matches")}
                >
                    <Text style={styles.primaryButtonText}>See Matches</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: "center",
        padding: 20,
        backgroundColor: "#f5f5f5",
    },
    card: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 24,
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    totalSection: {
        alignItems: "center",
    },
    totalLabel: {
        fontSize: 13,
        color: "#999",
        marginBottom: 4,
    },
    totalScore: {
        fontSize: 48,
        fontWeight: "500",
        color: "#534AB7",
    },
    divider: {
        height: 1,
        backgroundColor: "#e0e0e0",
        marginVertical: 20,
    },
    sectionLabel: {
        fontSize: 14,
        color: "#999",
        marginBottom: 12,
    },
    traitCard: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 12,
        paddingHorizontal: 16,
        borderRadius: 8,
        marginBottom: 10,
    },
    traitLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    traitLetter: {
        fontSize: 16,
        fontWeight: "500",
        width: 24,
        textAlign: "center",
    },
    traitName: {
        fontSize: 14,
        fontWeight: "500",
    },
    traitScore: {
        fontSize: 22,
        fontWeight: "500",
    },
    primaryButton: {
        backgroundColor: "#534AB7",
        borderRadius: 8,
        padding: 14,
        alignItems: "center",
        marginTop: 16,
    },
    primaryButtonText: {
        color: "#fff",
        fontSize: 15,
        fontWeight: "500",
    },
});