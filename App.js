import React from 'react';
import {StatusBar} from 'react-native';
import {GameProvider} from './src/context/GameContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return <GameProvider><StatusBar barStyle="dark-content" /><AppNavigator /></GameProvider>;
}