import React, { useState } from "react";
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    Alert,
} from "react-native";
import { Image } from "expo-image";
import { useRouter, useLocalSearchParams } from "expo-router";
import { setSession } from "../../userSession";

const API_BASE = "https://entangled-reattach-oak.ngrok-free.dev";

// 4 questions per trait, each scored 1–5 → raw range 4–20
// Map to backend's expected -10 to 10 range
function normalize(raw: number): number {
    return Math.round(((raw - 4) / 16) * 20 - 10);
}

export default function Results() {
    const router = useRouter();
    const params = useLocalSearchParams<{
        name: string;
        username: string;
        password: string;
        openness: string;
        conscientiousness: string;
        extraversion: string;
        agreeableness: string;
        neuroticism: string;
    }>();

    const rawOpenness          = Number(params.openness)          || 0;
    const rawConscientiousness = Number(params.conscientiousness)  || 0;
    const rawExtraversion      = Number(params.extraversion)       || 0;
    const rawAgreeableness     = Number(params.agreeableness)      || 0;
    const rawNeuroticism       = Number(params.neuroticism)        || 0;
    const paramUsername        = typeof params.username === "string" ? params.username : "";
    const paramPassword        = typeof params.password === "string" ? params.password : "";

    // Normalized scores to send to backend
    const openness           = normalize(rawOpenness);
    const conscientiousness  = normalize(rawConscientiousness);
    const extraversion       = normalize(rawExtraversion);
    const agreeableness      = normalize(rawAgreeableness);
    const neuroticism        = normalize(rawNeuroticism);

    const totalScore = rawOpenness + rawConscientiousness + rawExtraversion + rawAgreeableness + rawNeuroticism;

    // Name comes from onboarding; show an input as fallback if missing
    const [name, setName] = useState<string>(
        typeof params.name === "string" ? params.name : ""
    );
    const [saving, setSaving] = useState(false);

    const traits = [
        { letter: "O", name: "Openness",          score: rawOpenness,           bg: "#EEEDFE", color: "#3C3489" },
        { letter: "C", name: "Conscientiousness",  score: rawConscientiousness,  bg: "#E1F5EE", color: "#085041" },
        { letter: "E", name: "Extraversion",       score: rawExtraversion,       bg: "#FAEEDA", color: "#633806" },
        { letter: "A", name: "Agreeableness",      score: rawAgreeableness,      bg: "#FAECE7", color: "#712B13" },
        { letter: "N", name: "Neuroticism",        score: rawNeuroticism,        bg: "#E6F1FB", color: "#0C447C" },
    ];

    const handleSeeMatches = async () => {
        const trimmed = name.trim();
        if (!trimmed) {
            Alert.alert("Enter your name", "We need your name to create your profile.");
            return;
        }
        if (!paramUsername || !paramPassword) {
            Alert.alert("Missing credentials", "Please go back to sign-up and enter a username and password.");
            return;
        }

        setSaving(true);
        try {
            const res = await fetch(`${API_BASE}/users`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
                body: JSON.stringify({
                    name: trimmed,
                    username: paramUsername,
                    password: paramPassword,
                    openness,
                    conscientiousness,
                    extraversion,
                    agreeableness,
                    neuroticism,
                }),
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.detail || `Server error ${res.status}`);
            }

            const user = await res.json();
            setSession(user.id, user.name, user.username ?? paramUsername);
            router.push("/(tabs)/matches");
        } catch (err: any) {
            Alert.alert("Could not save profile", err.message ?? "Check that the backend is running.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <View style={styles.wrapper}>
            <Image source={require('../../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
            <Image source={require('../../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain"/>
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
                        <View key={trait.letter} style={[styles.traitCard, { backgroundColor: trait.bg }]}>
                            <View style={styles.traitLeft}>
                                <Text style={[styles.traitLetter, { color: trait.color }]}>{trait.letter}</Text>
                                <Text style={[styles.traitName, { color: trait.color }]}>{trait.name}</Text>
                            </View>
                            <Text style={[styles.traitScore, { color: trait.color }]}>{trait.score}</Text>
                        </View>
                    ))}

                    <View style={styles.divider} />

                    {/* Name input — pre-filled from onboarding, editable as fallback */}
                    <Text style={styles.sectionLabel}>Your name</Text>
                    <TextInput
                        style={styles.nameInput}
                        value={name}
                        onChangeText={setName}
                        placeholder="Enter your name"
                        placeholderTextColor="#aaa"
                        autoCapitalize="words"
                    />

                    {/* Save + go to matches */}
                    <TouchableOpacity
                        style={[styles.primaryButton, (!name.trim() || saving) && { opacity: 0.6 }]}
                        onPress={handleSeeMatches}
                        disabled={!name.trim() || saving}
                    >
                        {saving
                            ? <ActivityIndicator color="#fff" />
                            : <Text style={styles.primaryButtonText}>See Matches</Text>
                        }
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: { flex: 1, backgroundColor: '#DEE8F7' },
    container: { flexGrow: 1, justifyContent: "center", padding: 20, backgroundColor: "transparent", zIndex: 1 },
    backgroundImage: { position: 'absolute', left: 0, right: 0, top: '50%', width: '100%', height: '50%', opacity: 0.3 },
    cloudsImage: { position: 'absolute', top: 0, left: 0, right: -20, width: '120%', height: '30%', opacity: 0.5, zIndex: 1 },
    card: { backgroundColor: "#fff", borderRadius: 16, padding: 24, shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
    totalSection: { alignItems: "center" },
    totalLabel: { fontSize: 13, color: "#999", marginBottom: 4 },
    totalScore: { fontSize: 48, fontWeight: "500", color: '#1D3D47', fontFamily: 'Poppins_600SemiBold' },
    divider: { height: 1, backgroundColor: "#e0e0e0", marginVertical: 20 },
    sectionLabel: { fontSize: 14, color: "#999", marginBottom: 12 },
    traitCard: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 12, paddingHorizontal: 16, borderRadius: 12, marginBottom: 10 },
    traitLeft: { flexDirection: "row", alignItems: "center", gap: 10 },
    traitLetter: { fontSize: 16, fontWeight: "500", width: 24, textAlign: "center", fontFamily: 'Poppins_600SemiBold' },
    traitName: { fontSize: 14, fontWeight: "500" },
    traitScore: { fontSize: 22, fontWeight: "500", fontFamily: 'Poppins_600SemiBold' },
    nameInput: { borderWidth: 1, borderColor: "#ddd", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, color: "#1a1a1a", marginBottom: 16, backgroundColor: "#fafafa" },
    primaryButton: { backgroundColor: '#A1CEDC', borderRadius: 40, padding: 14, alignItems: "center", marginTop: 4 },
    primaryButtonText: { color: '#fff', fontSize: 15, fontWeight: '600', fontFamily: 'Poppins_600SemiBold' },
});
