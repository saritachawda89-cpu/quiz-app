import React from 'react';
import { Alert, Image, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useGame } from '@/context/GameContext';
import { DEFAULT_LEVEL_THEME, QuizLevel } from '@/data/questions';

const localImageMap: Record<string, any> = {
    'facebook.png': require('@/assets/images/facebook.png'),
    'instagram.png': require('@/assets/images/instagram.png'),
    'tiktok.png': require('@/assets/images/tiktok.png'),
    'discord.png': require('@/assets/images/discord.png'),
    'spotify.png': require('@/assets/images/spotify.png'),
    'youtube.png': require('@/assets/images/youtube.png'),
    'linkedin.png': require('@/assets/images/linkedin.png'),
    'reddit.png': require('@/assets/images/reddit.png'),
    'telegram.png': require('@/assets/images/telegram.png'),
    'x.png': require('@/assets/images/x.png'),
    'icon.png': require('@/assets/images/icon.png'),
};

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
                    <View style={styles.headerBadge}>
                        <ThemedText type="smallBold" style={styles.headerBadgeText}>★</ThemedText>
                        <ThemedText type="title" style={styles.headerBadgeValue}>{progress.completedQuizCount}</ThemedText>
                    </View>

                    <View style={styles.coinChip}>
                        <ThemedText type="smallBold" style={styles.coinText}>💰</ThemedText>
                        <ThemedText type="title" style={styles.coinValue}>{progress.coins}</ThemedText>
                        <ThemedText type="smallBold" style={styles.plusButton}>+</ThemedText>
                    </View>
                </View>

                <View style={styles.heroTitleWrap}>
                    <ThemedText type="title" style={styles.heroTitle}>
                        LEVELS
                    </ThemedText>
                    <ThemedText type="small" style={styles.heroSubtitle}>
                        GUESS THE LOGO
                    </ThemedText>
                </View>

                <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
                    {levels.map((level) => {
                        const unlocked = isUnlocked(level.id);
                        const completed = completedCount(level.id);
                        const total = level.questions.length;
                        const isComplete = total > 0 && completed >= total;
                        const progressWidth = total ? `${Math.min((completed / total) * 100, 100)}%` : '0%';
                        const theme = level.theme ?? DEFAULT_LEVEL_THEME;
                        const imageSource = localImageMap[level.levelImage] ?? localImageMap['icon.png'];

                        return (
                            <TouchableOpacity
                                key={level.id}
                                onPress={() => openLevel(level)}
                                style={[
                                    styles.levelCard,
                                    {
                                        borderColor: theme.glow,
                                        backgroundColor: theme.cardBackground ?? '#1b112c',
                                    },
                                    !unlocked && styles.lockedCard,
                                ]}
                            >
                                <View style={styles.levelHeader}>
                                    <View style={styles.brandGroup}>
                                        <View style={[styles.logoWrap, { backgroundColor: theme.iconBackground }]}>
                                            <Image source={imageSource} style={styles.logoImage} resizeMode="contain" />
                                        </View>

                                        <View style={styles.levelInfo}>
                                            <ThemedText type="smallBold" style={styles.levelNumber}>{level.name}</ThemedText>
                                            {level.subtitle ? (
                                                <ThemedText type="small" themeColor="textSecondary" style={styles.brandSubtitle}>
                                                    {level.subtitle}
                                                </ThemedText>
                                            ) : null}
                                            <ThemedText type="small" themeColor="textSecondary" style={styles.levelStats}>
                                                {completed} / {total} solved · {total} total
                                            </ThemedText>
                                        </View>
                                    </View>

                                    <View style={styles.rightStatus}>
                                        {isComplete ? (
                                            <View style={[styles.statusBadge, styles.completeBadge]}>
                                                <ThemedText type="smallBold" style={styles.statusBadgeText}>✓</ThemedText>
                                            </View>
                                        ) : unlocked ? (
                                            <View style={[styles.statusBadge, styles.lockedBadge]}>
                                                <ThemedText type="smallBold" style={styles.statusBadgeText}>🔓</ThemedText>
                                            </View>
                                        ) : (
                                            <View style={[styles.statusBadge, styles.coinBadge]}>
                                                <ThemedText type="smallBold" style={styles.statusBadgeText}>🔒</ThemedText>
                                                <ThemedText type="smallBold" style={styles.coinBadgeText}>${level.unlockCost}</ThemedText>
                                            </View>
                                        )}
                                    </View>
                                </View>
                                <View style={styles.progressRow}>
                                    <View style={styles.progressTrack}>
                                        <View style={[styles.progressBar, { width: progressWidth as any, backgroundColor: theme.accent }]} />
                                    </View>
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
        backgroundColor: '#120522',
    },
    safeArea: {
        flex: 1,
        paddingHorizontal: 18,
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
    headerBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: '#1e1a31',
        borderWidth: 1,
        borderColor: '#8f6dff',
        minWidth: 120,
    },
    headerBadgeText: {
        color: '#d3a8ff',
        fontSize: 22,
    },
    headerBadgeValue: {
        color: '#ffffff',
        fontSize: 28,
    },
    coinChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: '#1e1a31',
        borderWidth: 1,
        borderColor: '#f6d96a',
        minWidth: 160,
        justifyContent: 'space-between',
    },
    coinText: {
        fontSize: 22,
    },
    coinValue: {
        color: '#fff',
        fontSize: 28,
        flex: 1,
        textAlign: 'center',
    },
    plusButton: {
        color: '#f6d96a',
        fontSize: 28,
    },
    heroTitleWrap: {
        alignItems: 'center',
        marginBottom: 18,
    },
    heroTitle: {
        color: '#ffffff',
        fontSize: 62,
        letterSpacing: 1,
        lineHeight: 64,
        fontWeight: '900',
    },
    heroSubtitle: {
        color: '#d7caef',
        letterSpacing: 1.5,
        textTransform: 'uppercase',
        fontWeight: '700',
        opacity: 0.9,
    },
    list: {
        paddingBottom: 30,
    },
    levelCard: {
        borderRadius: 22,
        paddingHorizontal: 18,
        paddingVertical: 16,
        marginBottom: 14,
        borderWidth: 2,
        shadowColor: '#c86bff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.8,
        shadowRadius: 12,
        elevation: 8,
    },
    lockedCard: {
        opacity: 0.8,
    },
    levelHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    brandGroup: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        gap: 14,
    },
    logoWrap: {
        width: 68,
        height: 68,
        borderRadius: 34,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#ffffff20',
    },
    logoImage: {
        width: 42,
        height: 42,
    },
    levelInfo: {
        flex: 1,
    },
    levelNumber: {
        color: '#ffffff',
        fontSize: 24,
        marginBottom: 2,
    },
    brandName: {
        color: '#ffffff',
        fontSize: 18,
        lineHeight: 22,
    },
    brandSubtitle: {
        marginTop: 2,
        color: '#e7defd',
        opacity: 0.75,
    },
    levelStats: {
        marginTop: 4,
        color: '#f5f1ff',
        opacity: 0.92,
    },
    rightStatus: {
        marginLeft: 12,
    },
    statusBadge: {
        minWidth: 64,
        height: 42,
        borderRadius: 21,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 6,
        paddingHorizontal: 12,
    },
    completeBadge: {
        backgroundColor: '#2bbd84',
    },
    lockedBadge: {
        backgroundColor: '#1d2031',
        borderWidth: 1,
        borderColor: '#8d90b0',
    },
    coinBadge: {
        backgroundColor: '#23263d',
        borderWidth: 1,
        borderColor: '#f6d96a',
    },
    statusBadgeText: {
        color: '#fff',
        fontSize: 18,
    },
    coinBadgeText: {
        color: '#f6d96a',
        fontSize: 16,
    },
    progressRow: {
        marginTop: 14,
        alignItems: 'center',
        gap: 8,
    },
    progressTrack: {
        width: '100%',
        height: 12,
        borderRadius: 999,
        backgroundColor: 'rgba(255,255,255,0.18)',
        overflow: 'hidden',
    },
    progressBar: {
        height: 12,
        borderRadius: 999,
        shadowColor: '#ffffff',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.55,
        shadowRadius: 6,
    },
    progressValue: {
        color: '#ffffff',
        fontSize: 14,
        alignSelf: 'flex-end',
        fontWeight: '700',
    },
    completedLabel: {
        color: '#dffaf0',
        marginTop: 14,
        textAlign: 'center',
        letterSpacing: 1,
    },
});
