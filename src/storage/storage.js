import AsyncStorage from '@react-native-async-storage/async-storage';
const KEY = '@quiz_puzzle_progress_v1';

export async function loadProgress(defaultValue) {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? {...defaultValue, ...JSON.parse(raw)} : defaultValue;
  } catch {
    return defaultValue;
  }
}
export async function saveProgress(progress) {
  await AsyncStorage.setItem(KEY, JSON.stringify(progress));
}