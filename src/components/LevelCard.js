import React from 'react';
import {TouchableOpacity,View,Text,StyleSheet} from 'react-native';
export default function LevelCard({level,unlocked,completed,onPress}) {
  const total=level.questions.length;
  return <TouchableOpacity onPress={onPress} style={[s.card,!unlocked&&s.locked]}>
    <View style={s.row}><View><Text style={s.title}>{level.name}</Text><Text>{completed} / {total} Quizzes</Text></View>
    <Text>{unlocked?'▶':`🔒 ${level.unlockCost} 🪙`}</Text></View>
    <View style={s.track}><View style={[s.fill,{width:`${total?completed/total*100:0}%`}]} /></View>
  </TouchableOpacity>;
}
const s=StyleSheet.create({card:{backgroundColor:'#fff',padding:16,borderRadius:18,marginBottom:12},locked:{opacity:.65},row:{flexDirection:'row',justifyContent:'space-between'},title:{fontSize:18,fontWeight:'800'},track:{height:7,backgroundColor:'#ddd',marginTop:12,borderRadius:5},fill:{height:7,backgroundColor:'#222',borderRadius:5}});