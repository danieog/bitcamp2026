import { Tabs } from 'expo-router';

const HIDDEN = { href: null as any, headerShown: false, tabBarStyle: { display: 'none' as const } };

export default function TabsLayout() {
    return (
        <Tabs screenOptions={{ headerShown: false }}>
            <Tabs.Screen name="index"      options={{ title: "Home" }} />
            <Tabs.Screen name="matches"    options={{ title: "Matches", headerShown: false }} />
            <Tabs.Screen name="friends"    options={{ title: "Friends", headerShown: false }} />
            <Tabs.Screen name="quiz-stuff" options={HIDDEN} />
            <Tabs.Screen name="login"      options={HIDDEN} />
            <Tabs.Screen name="onboarding" options={HIDDEN} />
            <Tabs.Screen name="chat"       options={{ title: "Chat", headerShown: false }} />
        </Tabs>
    );
}