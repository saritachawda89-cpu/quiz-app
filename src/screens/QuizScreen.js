import React,{useState} from 'react';
import {SafeAreaView,View,Text,TouchableOpacity,StyleSheet,Alert} from 'react-native';
import {useGame} from '../context/GameContext';
import CoinBadge from '../components/CoinBadge';
import {showRewardedAd,showInterstitialAd} from '../services/adService';

export default function QuizScreen({route,navigation}) {
  const {levelId}=route.params;
  const {levels,progress,completeQuestion,addCoins}=useGame();
  const level=levels.find(x=>x.id===levelId);
  const done=progress.completedQuestions[String(levelId)]||[];
  const first=level.questions.findIndex(q=>!done.includes(q.id));
  const [index,setIndex]=useState(first<0?0:first);
  const [selected,setSelected]=useState([]);
  const [msg,setMsg]=useState('');

  const q=level.questions[index];
  if(!q) return <SafeAreaView style={s.center}><Text>No questions yet.</Text></SafeAreaView>;

  const choose=i=>{
    if(selected.length<q.answer.length) setSelected(a=>[...a,i]);
  };

  const check=async()=>{
    const typed=selected.map(i=>q.letters[i]).join('');
    if(typed!==q.answer) return setMsg('Wrong answer');
    const r=completeQuestion(levelId,q.id,q.reward);
    setMsg(`Correct! +${q.reward} coins`);
    if(r.interstitial) await showInterstitialAd();
    const next=level.questions.findIndex(x=>x.id!==q.id && !(progress.completedQuestions[String(levelId)]||[]).includes(x.id));
    setTimeout(()=> {
      if(next<0) navigation.goBack();
      else {setIndex(next);setSelected([]);setMsg('');}
    },800);
  };

  const hint=async()=>{
    if(await showRewardedAd()) {
      completeQuestion(levelId,q.id,q.reward);
      Alert.alert('Hint used','Question solved!');
      navigation.goBack();
    }
  };

  const coinAd=async()=>{
    if(await showRewardedAd()) { addCoins(50); Alert.alert('+50 Coins','Coins added!'); }
  };

  return <SafeAreaView style={s.safe}>
    <View style={s.top}><Text>{index+1} / {level.questions.length}</Text><CoinBadge coins={progress.coins}/></View>
    <View style={s.body}>
      <View style={s.image}><Text>IMAGE: {q.image}</Text></View>
      <View style={s.answer}>{q.answer.split('').map((_,i)=><View key={i} style={s.slot}><Text>{selected[i]!==undefined?q.letters[selected[i]]:''}</Text></View>)}</View>
      <View style={s.letters}>{q.letters.map((l,i)=><TouchableOpacity key={i} style={s.letter} onPress={()=>choose(i)}><Text style={s.lt}>{l}</Text></TouchableOpacity>)}</View>
      <View style={s.actions}>
        <TouchableOpacity style={s.button} onPress={()=>setSelected([])}><Text>Clear</Text></TouchableOpacity>
        <TouchableOpacity style={s.hint} onPress={hint}><Text>💡 Hint / Ad</Text></TouchableOpacity>
        <TouchableOpacity style={s.primary} onPress={check}><Text style={{color:'#fff'}}>Check</Text></TouchableOpacity>
      </View>
      <TouchableOpacity style={s.coinAd} onPress={coinAd}><Text>🎁 Watch Ad for +50 Coins</Text></TouchableOpacity>
      <Text style={s.msg}>{msg}</Text>
    </View>
  </SafeAreaView>;
}
const s=StyleSheet.create({safe:{flex:1,backgroundColor:'#f7f7f7'},top:{padding:16,flexDirection:'row',justifyContent:'space-between'},body:{padding:18,alignItems:'center'},image:{height:200,width:'100%',backgroundColor:'#fff',borderRadius:20,alignItems:'center',justifyContent:'center'},answer:{flexDirection:'row',flexWrap:'wrap',justifyContent:'center',marginVertical:20},slot:{width:30,height:38,borderBottomWidth:2,margin:3,alignItems:'center',justifyContent:'center'},slotText:{fontWeight:'900'},letters:{flexDirection:'row',flexWrap:'wrap',justifyContent:'center'},letter:{width:44,height:44,backgroundColor:'#fff',borderRadius:10,alignItems:'center',justifyContent:'center',margin:4},lt:{fontSize:18,fontWeight:'800'},actions:{flexDirection:'row',marginTop:20},button:{padding:12,backgroundColor:'#ddd',borderRadius:10,margin:3},hint:{padding:12,backgroundColor:'#ffe39a',borderRadius:10,margin:3},primary:{padding:12,backgroundColor:'#222',borderRadius:10,margin:3},coinAd:{marginTop:18,padding:14,backgroundColor:'#fff',borderRadius:12,width:'100%',alignItems:'center'},msg:{marginTop:12,fontWeight:'800'},center:{flex:1,alignItems:'center',justifyContent:'center'}});