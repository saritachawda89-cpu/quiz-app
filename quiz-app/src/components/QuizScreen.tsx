import React, { useMemo, useState } from 'react';
import { Alert, Image, Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

const localImageMap: Record<string, any> = {
    'instagram.png': require('@/assets/images/instagram.png'),
};

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useGame } from '@/context/GameContext';
import { showInterstitialAd, showRewardedAd } from '@/services/adService';

export function QuizScreen() {
    const router = useRouter();
    const params = useLocalSearchParams<{ levelId?: string }>();
    const levelId = Number(params.levelId ?? 1);

    const { levels, progress, completeQuestion, addCoins } = useGame();
    const level = levels.find((entry) => entry.id === levelId);

    const done = progress.completedQuestions[String(levelId)] || [];
    const firstAvailable = useMemo(() => {
        if (!level) return -1;
        return level.questions.findIndex((question) => !done.includes(question.id));
    }, [done, level]);

    const [index, setIndex] = useState(firstAvailable >= 0 ? firstAvailable : 0);
    const [selected, setSelected] = useState<number[]>([]);
    const [message, setMessage] = useState('');

    if (!level) {
        return (
            <ThemedView style={styles.centered}>
                <SafeAreaView style={styles.safeArea}>
                    <ThemedText type="subtitle">Level not found</ThemedText>
                </SafeAreaView>
            </ThemedView>
        );
    }

    const question = level.questions[index];

    if (!question) {
        return (
            <ThemedView style={styles.centered}>
                <SafeAreaView style={styles.safeArea}>
                    <ThemedText type="subtitle">You completed this level!</ThemedText>
                    <TouchableOpacity style={styles.primaryButton} onPress={() => router.back()}>
                        <ThemedText style={styles.buttonText}>Back to levels</ThemedText>
                    </TouchableOpacity>
                </SafeAreaView>
            </ThemedView>
        );
    }

    const chooseLetter = (letterIndex: number) => {
        if (selected.length < question.answer.length) {
            setSelected((current) => [...current, letterIndex]);
        }
    };

    const clearSelection = () => setSelected([]);

    const checkAnswer = async () => {
        const typed = selected.map((indexValue) => question.letters[indexValue]).join('');

        if (typed !== question.answer) {
            setMessage('Not quite. Try again.');
            return;
        }

        const result = completeQuestion(levelId, question.id, question.reward);
        setMessage(`Correct! +${question.reward} coins`);

        if (result.interstitial) {
            await showInterstitialAd();
        }

        const nextIndex = level.questions.findIndex(
            (candidate) => candidate.id !== question.id && !(progress.completedQuestions[String(levelId)] || []).includes(candidate.id),
        );

        setTimeout(() => {
            if (nextIndex < 0) {
                router.back();
            } else {
                setIndex(nextIndex);
                setSelected([]);
                setMessage('');
            }
        }, 800);
    };

    const useHint = async () => {
        const rewarded = await showRewardedAd();
        if (!rewarded) return;

        completeQuestion(levelId, question.id, question.reward);
        Alert.alert('Hint used', 'The question was solved for you.');
        router.back();
    };

    const watchAdForCoins = async () => {
        const rewarded = await showRewardedAd();
        if (!rewarded) return;

        addCoins(50);
        Alert.alert('+50 Coins', 'Your coins were added.');
    };

    return (
        <ThemedView style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.topRow}>
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <ThemedText style={styles.backButtonText}>← Back</ThemedText>
                    </TouchableOpacity>
                    <ThemedText type="smallBold">{level.name}</ThemedText>
                    <View style={styles.coinChip}>
                        <ThemedText type="smallBold">🪙 {progress.coins}</ThemedText>
                    </View>
                </View>

                <View style={styles.imageCard}>
                    <Image
                        source={localImageMap[question.image] ?? require('@/assets/images/icon.png')}
                        style={styles.questionImage}
                        resizeMode="contain"
                    />
                </View>

                <View style={styles.answerRow}>
                    {question.answer.split('').map((_, slotIndex) => (
                        <View key={slotIndex} style={styles.answerSlot}>
                            <ThemedText type="smallBold">
                                {selected[slotIndex] !== undefined ? question.letters[selected[slotIndex]] : ''}
                            </ThemedText>
                        </View>
                    ))}
                </View>

                <View style={styles.letterGrid}>
                    {question.letters.map((letter, letterIndex) => (
                        <TouchableOpacity key={`${letter}-${letterIndex}`} style={styles.letterTile} onPress={() => chooseLetter(letterIndex)}>
                            <ThemedText type="smallBold">{letter}</ThemedText>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.actionRow}>
                    <TouchableOpacity style={styles.secondaryButton} onPress={clearSelection}>
                        <ThemedText>Clear</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.secondaryButton} onPress={useHint}>
                        <ThemedText>💡 Hint</ThemedText>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.primaryButton} onPress={checkAnswer}>
                        <ThemedText style={styles.buttonText}>Check</ThemedText>
                    </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.adButton} onPress={watchAdForCoins}>
                    <ThemedText type="smallBold">🎁 Watch ad for +50 coins</ThemedText>
                </TouchableOpacity>

                {message ? <ThemedText style={styles.message}>{message}</ThemedText> : null}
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
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
        gap: 8,
    },
    backButton: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: '#1f1f1f',
    },
    backButtonText: {
        color: '#ffffff',
        fontWeight: '700',
    },
    coinChip: {
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 999,
        backgroundColor: '#f6d96a',
    },
    imageCard: {
        padding: 24,
        borderRadius: 24,
        backgroundColor: '#ffffff',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 180,
        marginBottom: 20,
    },
    questionImage: {
        width: '100%',
        height: 180,
        borderRadius: 16,
    },
    answerRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        marginBottom: 20,
    },
    answerSlot: {
        width: 30,
        height: 42,
        borderBottomWidth: 2,
        borderBottomColor: '#1f1f1f',
        marginHorizontal: 4,
        alignItems: 'center',
        justifyContent: 'center',
    },
    letterGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 8,
    },
    letterTile: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        margin: 4,
        backgroundColor: '#ffffff',
        borderWidth: 1,
        borderColor: '#ececee',
    },
    actionRow: {
        flexDirection: 'row',
        marginTop: 20,
        gap: 8,
    },
    secondaryButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 999,
        backgroundColor: '#ececee',
    },
    primaryButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 999,
        backgroundColor: '#2e6df6',
    },
    buttonText: {
        color: '#ffffff',
    },
    adButton: {
        marginTop: 16,
        paddingVertical: 12,
        alignItems: 'center',
        borderRadius: 999,
        backgroundColor: '#fff5c7',
    },
    message: {
        marginTop: 16,
        textAlign: 'center',
        fontWeight: '700',
    },
});
