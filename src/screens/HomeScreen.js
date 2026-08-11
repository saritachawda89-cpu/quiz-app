import React from 'react';
import {SafeAreaView,View,Text,ScrollView,Alert,StyleSheet} from 'react-native';
import {useGame} from '../context/GameContext';
import CoinBadge from '../components/CoinBadge';
import LevelCard from '../components/LevelCard';

export default function HomeScreen({navigation}) {
  const {levels,progress,loading,isUnlocked,completedCount,unlockLevel}=useGame();
  if(loading) return <SafeAreaView style={s.center}><Text>Loading...</Text></SafeAreaView>;

  const open=level=>{
    if(isUnlocked(level.id)) return navigation.navigate('Quiz',{levelId:level.id});
    Alert.alert('Unlock level',`Spend ${level.unlockCost} coins?`,[
      {text:'Cancel',style:'cancel'},
      {text:'Unlock',onPress:()=>{
        if(unlockLevel(level)) navigation.navigate('Quiz',{levelId:level.id});
        else Alert.alert('Not enough coins',`You need ${level.unlockCost} coins.`);
      }}
    ]);
  };

  return <SafeAreaView style={s.safe}>
    <View style={s.header}><Text style={s.heading}>Levels</Text><CoinBadge coins={progress.coins}/></View>
    <ScrollView contentContainerStyle={s.content}>
      {levels.map(l=><LevelCard key={l.id} level={l} unlocked={isUnlocked(l.id)} completed={completedCount(l.id)} onPress={()=>open(l)}/>)}
    </ScrollView>
  </SafeAreaView>;
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:'#f6f6f6'},header:{padding:18,flexDirection:'row',justifyContent:'space-between'},heading:{fontSize:23,fontWeight:'900'},content:{padding:18},center:{flex:1,alignItems:'center',justifyContent:'center'}});