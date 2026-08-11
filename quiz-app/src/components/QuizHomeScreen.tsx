import React from 'react';
import { Alert, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useGame } from '@/context/GameContext';
import { QuizLevel } from '@/data/questions';

export function QuizHomeScreen() {
    const router = useRouter();
    const { levels, progress, loading, isUnlocked, completedCount, unlockLevel } = useGame();

    if (loading) {
        return (
            <ThemedView style={styles.centered}>
                <SafeAreaView style={styles.safeArea}>
                    <ThemedText type="subtitle">Loading your progress...</ThemedText>
                </SafeAreaView>
            </ThemedView>
        );
    }

    const openLevel = (level: QuizLevel) => {
        if (isUnlocked(level.id)) {
            router.push({ pathname: '/quiz', params: { levelId: String(level.id) } });
            return;
        }

        Alert.alert('Unlock level', `Spend ${level.unlockCost} coins to play this level?`, [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Unlock',
                onPress: () => {
                    if (unlockLevel(level)) {
                        router.push({ pathname: '/quiz', params: { levelId: String(level.id) } });
                    } else {
                        Alert.alert('Not enough coins', `You need ${level.unlockCost} coins.`);
                    }
                },
            },
        ]);
    };

    return (
        <ThemedView style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.headerRow}>
                    <View>
                        <ThemedText type="small" themeColor="textSecondary">
                            Quiz Puzzle
                        </ThemedText>
                        <ThemedText type="subtitle">Choose a level</ThemedText>
                    </View>
                    <View style={styles.coinChip}>
                        <ThemedText type="smallBold">🪙 {progress.coins}</ThemedText>
                    </View>
                </View>

                <View style={styles.heroCard}>
                    <ThemedText type="title" style={styles.heroTitle}>
                        Solve iconic brand names
                    </ThemedText>
                    <ThemedText themeColor="textSecondary" style={styles.heroText}>
                        Each level unlocks with coins. Watch rewarded ads to earn hints and extra coins.
                    </ThemedText>
                </View>

                <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
                    {levels.map((level) => {
                        const unlocked = isUnlocked(level.id);
                        const completed = completedCount(level.id);
                        const total = level.questions.length;
                        const progressPercent = total ? `${Math.round((completed / total) * 100)}%` : '0%';

                        return (
                            <TouchableOpacity key={level.id} onPress={() => openLevel(level)} style={[styles.levelCard, !unlocked && styles.lockedCard]}>
                                <View style={styles.levelHeader}>
                                    <View style={{ flex: 1 }}>
                                        <ThemedText type="smallBold">{level.name}</ThemedText>
                                        <ThemedText type="small" themeColor="textSecondary">
                                            {completed}/{total} solved
                                        </ThemedText>
                                    </View>
                                    <ThemedText type="smallBold">
                                        {unlocked ? '▶' : `🔒 ${level.unlockCost}`}
                                    </ThemedText>
                                </View>
                                <View style={styles.progressTrack}>
                                    <View style={[styles.progressBar, { width: progressPercent }]} />
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </SafeAreaView>
        </ThemedView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    coinChip: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: '#f6d96a',
    },
    heroCard: {
        padding: 20,
        borderRadius: 24,
        backgroundColor: '#1f1f1f',
        marginBottom: 16,
    },
    heroTitle: {
        color: '#fff',
        fontSize: 30,
        lineHeight: 36,
        marginBottom: 8,
    },
    heroText: {
        color: '#d9d9d9',
        fontSize: 15,
        lineHeight: 22,
    },
    list: {
        paddingBottom: 24,
    },
    levelCard: {
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#ececee',
    },
    lockedCard: {
        opacity: 0.75,
    },
    levelHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    progressTrack: {
        height: 8,
        borderRadius: 999,
        backgroundColor: '#ececee',
        marginTop: 12,
    },
    progressBar: {
        height: 8,
        borderRadius: 999,
        backgroundColor: '#2e6df6',
    },
});
