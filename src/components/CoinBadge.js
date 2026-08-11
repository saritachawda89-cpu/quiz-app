import React from 'react';
import {View,Text,StyleSheet} from 'react-native';
export default function CoinBadge({coins}) {
  return <View style={s.box}><Text>🪙</Text><Text style={s.text}>{coins}</Text></View>;
}
const s=StyleSheet.create({box:{flexDirection:'row',backgroundColor:'#FFF2B8',padding:8,borderRadius:18},text:{fontWeight:'800',marginLeft:4}});