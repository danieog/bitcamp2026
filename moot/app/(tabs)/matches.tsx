import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from "react-native";
import { useRouter } from "expo-router";

type Match = {
    id: number;
    name: string;
    age: number;
    gender: string;
    location: string;
    likes: string[];
    dislikes: string[];
    favMovie: string;
    favShow: string;
    favMusic: string;
    favBook: string;
    favFood: string;
    score: number;
};

// Placeholder data — replace with your actual data source
const mockMatches: Match[] = [
    {
        id: 1,
        name: "Sarah Rodriguez",
        age: 24,
        gender: "Female",
        location: "Brussels, BE",
        likes: ["Hiking", "Coffee", "Dogs"],
        dislikes: ["Spiders", "Rain", "Traffic"],
        favMovie: "Inception",
        favShow: "Breaking Bad",
        favMusic: "R&B",
        favBook: "1984",
        favFood: "Sushi",
        score: 82,
    },
    {
        id: 2,
        name: "James Chen",
        age: 26,
        gender: "Male",
        location: "Antwerp, BE",
        likes: ["Gaming", "Cooking", "Travel"],
        dislikes: ["Crowds", "Cold weather", "Loud music"],
        favMovie: "Interstellar",
        favShow: "The Office",
        favMusic: "Jazz",
        favBook: "Dune",
        favFood: "Pizza",
        score: 74,
    },
    {
        id: 3,
        name: "Emma Laurent",
        age: 23,
        gender: "Female",
        location: "Ghent, BE",
        likes: ["Reading", "Yoga", "Art"],
        dislikes: ["Fast food", "Noise", "Smoking"],
        favMovie: "Amélie",
        favShow: "Fleabag",
        favMusic: "Indie",
        favBook: "Normal People",
        favFood: "Thai",
        score: 91,
    },
];

export default function Matches() {
    const router = useRouter();
    const [currentMatchIndex, setCurrentMatchIndex] = useState(0);

    const match = mockMatches[currentMatchIndex];

    if (!match) {
        return (
            <View style={styles.container}>
                <View style={styles.card}>
                    <Text style={styles.emptyText}>No more matches to show!</Text>
                </View>
            </View>
        );
    }

    const initials = match.name
        .split(" ")
        .map((n) => n[0])
        .join("");

    const handlePass = () => {
        if (currentMatchIndex < mockMatches.length - 1) {
            setCurrentMatchIndex(currentMatchIndex + 1);
        } else {
            setCurrentMatchIndex(mockMatches.length);
        }
    };

    const handleMatch = () => {
        router.push({
            pathname: "/(tabs)/chat",
            params: {
                matchId: String(match.id),
                matchName: match.name,
            },
        });
    };

    return (
        <ScrollView contentContainerStyle={styles.container} bounces={false}>
            <View style={styles.card}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{initials}</Text>
                    </View>
                    <View>
                        <Text style={styles.name}>{match.name}</Text>
                        <Text style={styles.info}>
                            {match.age} · {match.gender} · {match.location}
                        </Text>
                    </View>
                </View>

                <View style={styles.divider} />

                {/* Likes */}
                <View style={styles.pillRow}>
                    <Text style={styles.pillLabel}>Likes</Text>
                    <View style={styles.pillContainer}>
                        {match.likes.map((like) => (
                            <View key={like} style={styles.likePill}>
                                <Text style={styles.likePillText}>{like}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Dislikes */}
                <View style={styles.pillRow}>
                    <Text style={styles.pillLabel}>Dislikes</Text>
                    <View style={styles.pillContainer}>
                        {match.dislikes.map((dislike) => (
                            <View key={dislike} style={styles.dislikePill}>
                                <Text style={styles.dislikePillText}>{dislike}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                <View style={styles.divider} />

                {/* Favorites */}
                <Text style={styles.sectionLabel}>Favorites</Text>
                <View style={styles.favGrid}>
                    <View style={styles.favItem}>
                        <Text style={styles.favLabel}>Movie</Text>
                        <Text style={styles.favValue}>{match.favMovie}</Text>
                    </View>
                    <View style={styles.favItem}>
                        <Text style={styles.favLabel}>TV show</Text>
                        <Text style={styles.favValue}>{match.favShow}</Text>
                    </View>
                    <View style={styles.favItem}>
                        <Text style={styles.favLabel}>Music</Text>
                        <Text style={styles.favValue}>{match.favMusic}</Text>
                    </View>
                    <View style={styles.favItem}>
                        <Text style={styles.favLabel}>Book</Text>
                        <Text style={styles.favValue}>{match.favBook}</Text>
                    </View>
                    <View style={[styles.favItem, { width: "100%" }]}>
                        <Text style={styles.favLabel}>Food</Text>
                        <Text style={styles.favValue}>{match.favFood}</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                {/* Score */}
                <View style={styles.scoreRow}>
                    <Text style={styles.scoreLabel}>Compatibility score</Text>
                    <Text style={styles.scoreValue}>{match.score}</Text>
                </View>

                {/* Buttons */}
                <View style={styles.buttonRow}>
                    <TouchableOpacity style={styles.passButton} onPress={handlePass}>
                        <Text style={styles.passButtonText}>Pass</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.matchButton} onPress={handleMatch}>
                        <Text style={styles.matchButtonText}>Match</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Counter */}
            <Text style={styles.counter}>
                {currentMatchIndex + 1} of {mockMatches.length} potential matches
            </Text>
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
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
    },
    avatar: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: "#EEEDFE",
        justifyContent: "center",
        alignItems: "center",
    },
    avatarText: {
        fontSize: 18,
        fontWeight: "500",
        color: "#3C3489",
    },
    name: {
        fontSize: 18,
        fontWeight: "500",
    },
    info: {
        fontSize: 13,
        color: "#999",
        marginTop: 2,
    },
    divider: {
        height: 1,
        backgroundColor: "#e0e0e0",
        marginVertical: 16,
    },
    pillRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 8,
        marginBottom: 10,
    },
    pillLabel: {
        fontSize: 13,
        color: "#999",
        minWidth: 70,
        marginTop: 3,
    },
    pillContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
        flex: 1,
    },
    likePill: {
        backgroundColor: "#EAF3DE",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 100,
    },
    likePillText: {
        fontSize: 12,
        color: "#27500A",
    },
    dislikePill: {
        backgroundColor: "#FCEBEB",
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 100,
    },
    dislikePillText: {
        fontSize: 12,
        color: "#791F1F",
    },
    sectionLabel: {
        fontSize: 13,
        color: "#999",
        marginBottom: 8,
    },
    favGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    favItem: {
        backgroundColor: "#f5f5f5",
        borderRadius: 8,
        padding: 10,
        width: "48%",
    },
    favLabel: {
        fontSize: 11,
        color: "#aaa",
    },
    favValue: {
        fontSize: 13,
        fontWeight: "500",
        marginTop: 2,
    },
    scoreRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    scoreLabel: {
        fontSize: 13,
        color: "#999",
    },
    scoreValue: {
        fontSize: 24,
        fontWeight: "500",
        color: "#534AB7",
    },
    buttonRow: {
        flexDirection: "row",
        gap: 12,
        marginTop: 16,
    },
    passButton: {
        flex: 1,
        padding: 14,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#ccc",
        alignItems: "center",
    },
    passButtonText: {
        fontSize: 15,
        fontWeight: "500",
        color: "#999",
    },
    matchButton: {
        flex: 1,
        padding: 14,
        borderRadius: 8,
        backgroundColor: "#534AB7",
        alignItems: "center",
    },
    matchButtonText: {
        fontSize: 15,
        fontWeight: "500",
        color: "#fff",
    },
    counter: {
        textAlign: "center",
        fontSize: 13,
        color: "#aaa",
        marginTop: 16,
    },
    emptyText: {
        fontSize: 16,
        color: "#999",
        textAlign: "center",
        padding: 40,
    },
});