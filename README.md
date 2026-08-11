# Quiz Puzzle App

MVP decisions:
- No signup/backend.
- questions.json contains fixed game content.
- AsyncStorage stores user progress.
- +10 coins per unique solved quiz.
- Any level can be unlocked by spending its coin cost.
- Rewarded ad for hint -> auto solve.
- Rewarded ad for coins -> +50 coins.
- Interstitial after every 10 unique completed quizzes.
- No banner ads initially.

Install dependencies:
npm install
npm install @react-native-async-storage/async-storage @react-navigation/native @react-navigation/native-stack react-native-screens react-native-safe-area-context

Then connect react-native-google-mobile-ads and replace src/services/adService.js before production.

Add actual images under src/assets/images. The current quiz screen uses a placeholder label for the image; map the filenames to require(...) when adding assets.
