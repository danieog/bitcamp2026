import React, { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
} from "react-native";
import { Image } from "expo-image";
import { useRouter, useLocalSearchParams } from "expo-router";
import { questions, Question } from "./questions"; // adjust path as needed

export default function BigFiveQuestions() {
    const router = useRouter();
    const { name, username, password } = useLocalSearchParams<{ name: string; username: string; password: string }>();
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answers, setAnswers] = useState<{ [key: number]: number }>({});
    const [scores, setScores] = useState({
        openness: 0,
        conscientiousness: 0,
        extraversion: 0,
        agreeableness: 0,
        neuroticism: 0,
    });

    const traitColors: { [key: string]: { bg: string; title: string } } = {
        openness:          { bg: "#EEEDFE", title: "#3C3489" },
        conscientiousness: { bg: "#E1F5EE", title: "#085041" },
        extraversion:      { bg: "#FAEEDA", title: "#633806" },
        agreeableness:     { bg: "#FAECE7", title: "#712B13" },
        neuroticism:       { bg: "#E6F1FB", title: "#0C447C" },
    };

    const question = questions[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    const colors = traitColors[question.trait];
    const selectedRating = answers[question.id];

    const traitLabels: { [key: string]: string } = {
        openness: "Openness",
        conscientiousness: "Conscientiousness",
        extraversion: "Extraversion",
        agreeableness: "Agreeableness",
        neuroticism: "Neuroticism",
    };

    const handleSelect = (rating: number) => {
        setAnswers((prev) => ({ ...prev, [question.id]: rating }));
    };

    const calculateScoreChange = (q: Question, rating: number) => {
        return q.direction === "positive" ? rating : 6 - rating;
    };

    const handleNext = () => {
    if (selectedRating === undefined) return;

    const scoreValue = calculateScoreChange(question, selectedRating);

    setScores((prev) => {
        return {
            ...prev,
            [question.trait]: prev[question.trait as keyof typeof prev] + scoreValue,
        };
    });

    if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
        // Navigate to results with scores
        router.push({
            pathname: "/(tabs)/quiz-stuff/score",
            params: {
                name: name ?? "",
                username: username ?? "",
                password: password ?? "",
                openness: String(scores.openness + (question.trait === "openness" ? scoreValue : 0)),
                conscientiousness: String(scores.conscientiousness + (question.trait === "conscientiousness" ? scoreValue : 0)),
                extraversion: String(scores.extraversion + (question.trait === "extraversion" ? scoreValue : 0)),
                agreeableness: String(scores.agreeableness + (question.trait === "agreeableness" ? scoreValue : 0)),
                neuroticism: String(scores.neuroticism + (question.trait === "neuroticism" ? scoreValue : 0)),
            },
        });
    }
};

    const handlePrevious = () => {
        if (currentQuestionIndex <= 0) return;

        // Undo the score from the previous question
        const prevQuestion = questions[currentQuestionIndex - 1];
        const prevRating = answers[prevQuestion.id];

        if (prevRating !== undefined) {
            const prevScoreValue = calculateScoreChange(prevQuestion, prevRating);
            setScores((prev) => ({
                ...prev,
                [prevQuestion.trait]:
                    prev[prevQuestion.trait as keyof typeof prev] - prevScoreValue,
            }));
            setAnswers((prev) => {
                const updated = { ...prev };
                delete updated[prevQuestion.id];
                return updated;
            });
        }

        setCurrentQuestionIndex(currentQuestionIndex - 1);
    };

    return (
        <View style={styles.wrapper}>
            <Image source={require('../../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
            <Image source={require('../../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain"/>
            <ScrollView
                contentContainerStyle={styles.container}
                bounces={false}
            >
                <View style={styles.card}>
                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.counter}>
                        Question {currentQuestionIndex + 1} of {questions.length}
                    </Text>
                    <Text style={[styles.traitBadge, { color: colors.title }]}>
                        {traitLabels[question.trait]}
                    </Text>
                </View>

                {/* Progress bar */}
                <View style={styles.progressBg}>
                    <View
                        style={[
                            styles.progressFill,
                            { width: `${progress}%`, backgroundColor: colors.title },
                        ]}
                    />
                </View>

                {/* Question */}
                <Text style={styles.questionText}>{question.text}</Text>

                {/* Rating labels */}
                <View style={styles.ratingLabels}>
                    <Text style={styles.ratingLabelText}>Strongly disagree</Text>
                    <Text style={styles.ratingLabelText}>Strongly agree</Text>
                </View>

                {/* Rating buttons */}
                <View style={styles.ratingRow}>
                    {[1, 2, 3, 4, 5].map((rating) => (
                        <TouchableOpacity
                            key={rating}
                            style={[
                                styles.ratingButton,
                                selectedRating === rating && {
                                    backgroundColor: colors.title,
                                    borderColor: colors.title,
                                },
                            ]}
                            onPress={() => handleSelect(rating)}
                        >
                            <Text
                                style={[
                                    styles.ratingButtonText,
                                    selectedRating === rating && { color: "#fff" },
                                ]}
                            >
                                {rating}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Navigation */}
                <View style={styles.navRow}>
                    <TouchableOpacity
                        style={[
                            styles.navButton,
                            currentQuestionIndex === 0 && { opacity: 0.4 },
                        ]}
                        onPress={handlePrevious}
                        disabled={currentQuestionIndex === 0}
                    >
                        <Text style={styles.navButtonText}>Previous</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.nextButton,
                            selectedRating === undefined && { opacity: 0.4 },
                        ]}
                        onPress={handleNext}
                        disabled={selectedRating === undefined}
                    >
                        <Text style={styles.nextButtonText}>
                            {currentQuestionIndex === questions.length - 1
                                ? "Finish"
                                : "Next"}
                        </Text>
                    </TouchableOpacity>
                </View>
                </View>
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
        justifyContent: "center",
        padding: 20,
        backgroundColor: "transparent",
        zIndex: 1,
    },
    backgroundImage: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: '50%',
        width: '100%',
        height: '50%',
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
        padding: 24,
        shadowColor: "#000",
        shadowOpacity: 0.06,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    counter: {
        fontSize: 13,
        color: "#999",
        fontFamily: 'Poppins_600SemiBold',
    },
    traitBadge: {
        fontSize: 13,
        fontWeight: "500",
    },
    progressBg: {
        height: 4,
        backgroundColor: "#e0e0e0",
        borderRadius: 2,
        marginTop: 10,
        marginBottom: 24,
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        borderRadius: 2,
    },
    questionText: {
        fontSize: 18,
        fontWeight: "500",
        textAlign: "center",
        lineHeight: 26,
        marginBottom: 28,
    },
    ratingLabels: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 8,
    },
    ratingLabelText: {
        fontSize: 11,
        color: "#aaa",
    },
    ratingRow: {
        flexDirection: "row",
        justifyContent: "center",
        gap: 12,
        marginBottom: 28,
    },
    ratingButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: "#ccc",
        justifyContent: "center",
        alignItems: "center",
    },
    ratingButtonText: {
        fontSize: 16,
        color: "#555",
    },
    navRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    navButton: {
        paddingVertical: 12,
        paddingHorizontal: 20,
    },
    navButtonText: {
        fontSize: 14,
        color: '#1D3D47',
        fontWeight: '600',
    },
    nextButton: {
        backgroundColor: '#A1CEDC',
        borderRadius: 40,
        paddingVertical: 12,
        paddingHorizontal: 24,
    },
    nextButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
        fontFamily: 'Poppins_600SemiBold',
    },
});