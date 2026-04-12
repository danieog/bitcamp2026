import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView } from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
const steps = [
    "Intro",
    "Basic Info",
    "ID Verification",
    "Onboarding Questions",
    "Favorites",
    "Start Match Process",
];

export default function OnboardingScreen() {
    const [step, setStep] = useState(0); // used for keeping order of onboarding steps
    const [name, setName] = useState(""); // user's display name, passed into quiz flow
    const [username, setUsername] = useState(""); // unique login handle
    const [password, setPassword] = useState(""); // account password
    const [dateText, setDateText] = useState(""); // used to get the date

    const [location, setLocation] = useState(""); // set the location
    const [hobby, setHobby] = useState("");
    const [likes, setLikes] = useState("");
    const [dislikes, setDislikes] = useState("");

    // dropdown visibility states
    const [showLocationDropdown, setShowLocationDropdown] = useState(false);
    const [showHobbiesDropdown, setShowHobbiesDropdown] = useState(false);

    // hobbies (did this seperate lol) only one active at a time to simplify logic, could be extended to multiple if desired
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
    const [favMovie, setFavMovie] = useState("");
    const [favMusic, setFavMusic] = useState("");
    const [favShow, setFavShow] = useState("");
    const [favBook, setFavBook] = useState("");
    const [favFood, setFavFood] = useState("");

    // step formulation functions
    const next = () => setStep((s) => Math.min(s + 1, steps.length - 1));
    const back = () => setStep((s) => Math.max(s - 1, 0));

    // dropdown options
    const locations = ["New York", "Los Angeles", "Chicago", "Houston", "Washington D.C.", "Detroit", "Atlanta"];
    const hobbies = ["Music", "Sports", "Travel", "Cooking", "Reading", "Gaming", "Fitness"];
    const fav_movies = ["Inception", "The Dark Knight", "Interstellar", "The Matrix", "Pulp Fiction", "Forrest Gump"];
    const fav_music = ["Rock", "Pop", "Hip-hop", "Jazz", "Classical", "Electronic", "Country"];
    const fav_shows = ["Breaking Bad", "Game of Thrones", "Stranger Things", "The Office", "Friends", "The Crown"];
    const fav_books = ["To Kill a Mockingbird", "1984", "The Great Gatsby", "Harry Potter", "The Lord of the Rings", "Pride and Prejudice"];
    const fav_foods = ["Pizza", "Sushi", "Burgers", "Pasta", "Salad", "Tacos", "Ice Cream"];

    // age calculation function - returns null if invalid date, otherwise returns age in years
    const getAge = () => {
        if (dateText.length !== 10) return null;
        const [mm, dd, yyyy] = dateText.split("-").map(Number);
        const birth = new Date(yyyy, mm - 1, dd);
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }

        return age;
    };

    const renderStep = () => {
        switch (step) {
            case 0:
                return (
                    <View style={styles.card}>
                        <Text style={styles.title}>Welcome to MOOT</Text>
                        <Text style={styles.text}>This is your journey to becoming part of our community. We need you to set up some basic information before our match making service though!</Text>
                    </View>
                );

            case 1:
                return (
                    <View style={styles.card}>
                        <Text style={styles.title}>Basic Info</Text>
                        <TextInput
                            placeholder="Display Name"
                            style={styles.input}
                            value={name}
                            onChangeText={setName}
                            autoCapitalize="words"
                        />
                        <TextInput
                            placeholder="Username (used to log in)"
                            style={styles.input}
                            value={username}
                            onChangeText={setUsername}
                            autoCapitalize="none"
                            autoCorrect={false}
                        />
                        <TextInput
                            placeholder="Password"
                            style={styles.input}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                        />
                        <TextInput placeholder="Gender" style={styles.input} />
                        <TextInput
                            placeholder="Date of Birth (MM-DD-YYYY)"
                            style={styles.input}
                            value={dateText}
                            onChangeText={(text) => {
                                const cleaned = text.replace(/[^0-9]/g, "");
                                let formatted = cleaned;
                                if (cleaned.length > 2) {
                                    formatted = cleaned.slice(0, 2) + "-" + cleaned.slice(2);
                                }
                                if (cleaned.length > 4) {
                                    formatted = cleaned.slice(0, 2) + "-" + cleaned.slice(2, 4) + "-" + cleaned.slice(4, 8);
                                }
                                setDateText(formatted);
                            }}
                            keyboardType="numeric"
                            maxLength={10}
                        />
                        {dateText.length === 10 && (() => {
                            const [mm, dd, yyyy] = dateText.split("-").map(Number);
                            const birth = new Date(yyyy, mm - 1, dd);
                            const today = new Date();
                            let age = today.getFullYear() - birth.getFullYear();
                            const monthDiff = today.getMonth() - birth.getMonth();
                            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
                                age--;
                            }
                            if (age < 18) {
                                return (
                                    <Text style={{ marginBottom: 10, fontSize: 14, color: "red", fontWeight: "600" }}>
                                        You must be at least 18 years old to use MOOT.
                                    </Text>
                                );
                            }
                            if (age >= 18 && age < 150) {
                                return (
                                    <Text style={{ marginBottom: 10, fontSize: 16, fontWeight: "600" }}>
                                        You are {age} years old
                                    </Text>
                                );
                            }
                            return null;
                        })()}

                        <TouchableOpacity
                            onPress={() => setShowLocationDropdown(!showLocationDropdown)}
                            style={styles.input}
                        >
                            <Text style={{ color: location ? "#000" : "#999" }}>
                                {location || "Select Location"}
                            </Text>
                        </TouchableOpacity>

                        {showLocationDropdown && (
                            <View style={styles.dropdown}>
                                {locations.map((loc) => (
                                    <TouchableOpacity
                                        key={loc}
                                        onPress={() => {
                                            setLocation(loc);
                                            setShowLocationDropdown(false);
                                        }}
                                        style={[
                                            styles.dropdownItem,
                                            location === loc && { backgroundColor: "#e0e0e0" },
                                        ]}
                                    >
                                        <Text>{loc}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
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
                        <TextInput
                            placeholder="Likes (comma-separated, three max): "
                            style={styles.input}
                            value={likes}
                            onChangeText={(text) => {
                                const items = text.split(",");
                                if (items.length <= 3) {
                                    setLikes(text);
                                }
                            }}
                        />
                        <TextInput
                            placeholder="Dislikes (comma-separated, three max): "
                            style={styles.input}
                            value={dislikes}
                            onChangeText={(text) => {
                                const items = text.split(",");
                                if (items.length <= 3) {
                                    setDislikes(text);
                                }
                            }}
                        />
                        <TouchableOpacity
                            onPress={() => setShowHobbiesDropdown(!showHobbiesDropdown)}
                            style={styles.input}
                        >
                            <Text style={{ color: hobby ? "#000" : "#999" }}>
                                {hobby || "Select Hobby"}
                            </Text>
                        </TouchableOpacity>

                        {showHobbiesDropdown && (
                            <View style={styles.dropdown}>
                                {hobbies.map((hb) => (
                                    <TouchableOpacity
                                        key={hb}
                                        onPress={() => {
                                            setHobby(hb);
                                            setShowHobbiesDropdown(false);
                                        }}
                                        style={[
                                            styles.dropdownItem,
                                            hobby === hb && { backgroundColor: "#e0e0e0" },
                                        ]}
                                    >
                                        <Text>{hb}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                );

            case 4:
                return (
                    <View style={styles.card}>
                        <Text style={styles.title}>Favorites</Text>

                        {/* Movies Dropdown */}
                        <TouchableOpacity
                            onPress={() => setActiveDropdown(activeDropdown === "movie" ? null : "movie")}
                            style={styles.input}
                        >
                            <Text style={{ color: favMovie ? "#000" : "#999" }}>
                                {favMovie || "Select Favorite Movie"}
                            </Text>
                        </TouchableOpacity>
                        {activeDropdown === "movie" && (
                            <View style={styles.dropdown}>
                                {fav_movies.map((fav) => (
                                    <TouchableOpacity
                                        key={fav}
                                        onPress={() => { setFavMovie(fav); setActiveDropdown(null); }}
                                        style={[styles.dropdownItem, favMovie === fav && { backgroundColor: "#e0e0e0" }]}
                                    >
                                        <Text>{fav}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {/* Music Dropdown */}
                        <TouchableOpacity
                            onPress={() => setActiveDropdown(activeDropdown === "music" ? null : "music")}
                            style={styles.input}
                        >
                            <Text style={{ color: favMusic ? "#000" : "#999" }}>
                                {favMusic || "Select Favorite Music Genre"}
                            </Text>
                        </TouchableOpacity>
                        {activeDropdown === "music" && (
                            <View style={styles.dropdown}>
                                {fav_music.map((fav) => (
                                    <TouchableOpacity
                                        key={fav}
                                        onPress={() => { setFavMusic(fav); setActiveDropdown(null); }}
                                        style={[styles.dropdownItem, favMusic === fav && { backgroundColor: "#e0e0e0" }]}
                                    >
                                        <Text>{fav}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {/* TV Shows Dropdown */}
                        <TouchableOpacity
                            onPress={() => setActiveDropdown(activeDropdown === "show" ? null : "show")}
                            style={styles.input}
                        >
                            <Text style={{ color: favShow ? "#000" : "#999" }}>
                                {favShow || "Select Favorite TV Show"}
                            </Text>
                        </TouchableOpacity>
                        {activeDropdown === "show" && (
                            <View style={styles.dropdown}>
                                {fav_shows.map((fav) => (
                                    <TouchableOpacity
                                        key={fav}
                                        onPress={() => { setFavShow(fav); setActiveDropdown(null); }}
                                        style={[styles.dropdownItem, favShow === fav && { backgroundColor: "#e0e0e0" }]}
                                    >
                                        <Text>{fav}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {/* Books Dropdown */}
                        <TouchableOpacity
                            onPress={() => setActiveDropdown(activeDropdown === "book" ? null : "book")}
                            style={styles.input}
                        >
                            <Text style={{ color: favBook ? "#000" : "#999" }}>
                                {favBook || "Select Favorite Book"}
                            </Text>
                        </TouchableOpacity>
                        {activeDropdown === "book" && (
                            <View style={styles.dropdown}>
                                {fav_books.map((fav) => (
                                    <TouchableOpacity
                                        key={fav}
                                        onPress={() => { setFavBook(fav); setActiveDropdown(null); }}
                                        style={[styles.dropdownItem, favBook === fav && { backgroundColor: "#e0e0e0" }]}
                                    >
                                        <Text>{fav}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}

                        {/* Foods Dropdown */}
                        <TouchableOpacity
                            onPress={() => setActiveDropdown(activeDropdown === "food" ? null : "food")}
                            style={styles.input}
                        >
                            <Text style={{ color: favFood ? "#000" : "#999" }}>
                                {favFood || "Select Favorite Food"}
                            </Text>
                        </TouchableOpacity>
                        {activeDropdown === "food" && (
                            <View style={styles.dropdown}>
                                {fav_foods.map((fav) => (
                                    <TouchableOpacity
                                        key={fav}
                                        onPress={() => { setFavFood(fav); setActiveDropdown(null); }}
                                        style={[styles.dropdownItem, favFood === fav && { backgroundColor: "#e0e0e0" }]}
                                    >
                                        <Text>{fav}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                );

            case 5:
                return (
        <View style={styles.card}>
            <Text style={styles.title}> Start Match Process</Text>
            <Text style={styles.text}> You are all set! Click the button below to start the match making process and find your MOOT.</Text>
            <TouchableOpacity
                style={styles.button}
                onPress={() => router.push({ pathname: "/quiz-stuff/bigfivesum", params: { name, username, password } })}
            >
                <Text style={{ color: "white" }}>Take Personality Quiz</Text>
            </TouchableOpacity>
        </View>
    );

            default:
                return null;
        }
    };

    return (
        <View style={styles.wrapper}>
            <Image source={require('../../assets/images/clouds.gif')} style={styles.cloudsImage} contentFit="cover" />
            <Image source={require('../../assets/images/farm.png')} style={styles.backgroundImage} contentFit="contain"/>
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.stepText}>Step {step + 1} / {steps.length}</Text>
                {renderStep()}

                <View style={styles.nav}>
                    {step > 0 && (
                        <TouchableOpacity onPress={back} style={styles.buttonSecondary}>
                            <Text>Back</Text>
                        </TouchableOpacity>
                    )}

                    {step < steps.length - 1 && (() => {
                        const age = getAge();
                        const isInvalidAge = step === 1 && (!name.trim() || !username.trim() || !password || age === null || age < 18);
                        return (
                            <TouchableOpacity
                                onPress={next}
                                disabled={isInvalidAge}
                                style={[
                                    styles.button,
                                    isInvalidAge && { opacity: 0.4 },
                                ]}
                            >
                                <Text style={{ color: "white" }}>Next</Text>
                            </TouchableOpacity>
                        );
                    })()}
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
        padding: 20,
        zIndex: 1,
        alignItems: "center",
        justifyContent: "center",
    },
    backgroundImage: {
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: -100,
        width: '100%',
        height: '60%',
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
        zIndex: 0,
    },
    stepText: {
        textAlign: "center",
        marginBottom: 10,
        fontWeight: "600",
        color: '#1D3D47',
        fontFamily: 'Poppins_600SemiBold',
    },
    card: {
        padding: 20,
        borderRadius: 16,
        backgroundColor: "#fff",
        marginBottom: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    title: {
        fontSize: 20,
        fontWeight: "700",
        marginBottom: 10,
        fontFamily: 'Poppins_600SemiBold',
        color: '#1D3D47',
    },
    text: {
        marginBottom: 10,
        color: '#444',
    },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 12,
        padding: 10,
        marginBottom: 10,
        backgroundColor: '#fff',
    },
    nav: {
        flexDirection: "row",
        justifyContent: "space-between",
    },
    button: {
        backgroundColor: '#A1CEDC',
        padding: 12,
        borderRadius: 40,
        minWidth: 100,
        alignItems: "center",
    },
    buttonSecondary: {
        padding: 12,
        borderRadius: 40,
        borderWidth: 2,
        borderColor: '#1D3D47',
        minWidth: 100,
        alignItems: "center",
    },
    dropdown: {
        borderWidth: 1,
        borderColor: "#ccc",
        borderRadius: 8,
        marginBottom: 10,
        backgroundColor: "#fff",
    },
    dropdownItem: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: "#eee",
    },
});