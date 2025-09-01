import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// SegmentedControlTab の import は不要になったので削除

export default function ComputerScreen() {
  const router = useRouter();

  const [level, setLevel] = useState(10);
  const [playerColor, setPlayerColor] = useState('white'); // 'white' または 'black' を直接保存

  const handleStartGame = () => {
    console.log('対局開始:', { level, playerColor });
    router.push({
      pathname: '/game/computer',
      params: { level, playerColor, position: 'startpos' }
    });
  };

  const handleAddPosition = () => {
    console.log('新規局面エディタに遷移します');
    router.push('/editor/position-editor');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        
        <Text style={styles.title}>コンピュータと練習</Text>

        {/* レベル選択 */}
        <View style={styles.optionGroup}>
          <Text style={styles.label}>レベル選択</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={level}
              onValueChange={(itemValue) => setLevel(itemValue)}
            >
              {Array.from({ length: 20 }, (_, i) => i + 1).map((l) => (
                <Picker.Item key={l} label={`レベル ${l}`} value={l} />
              ))}
            </Picker>
          </View>
        </View>

        {/* 手番選択 (シンプルなボタンに変更) */}
        <View style={styles.optionGroup}>
          <Text style={styles.label}>手番選択</Text>
          <View style={styles.colorSelectorContainer}>
            <TouchableOpacity
              style={[styles.colorButton, playerColor === 'white' && styles.colorButtonSelected]}
              onPress={() => setPlayerColor('white')}
            >
              <Text style={[styles.colorButtonText, playerColor === 'white' && styles.colorButtonTextSelected]}>
                先手 (白番)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.colorButton, playerColor === 'black' && styles.colorButtonSelected]}
              onPress={() => setPlayerColor('black')}
            >
              <Text style={[styles.colorButtonText, playerColor === 'black' && styles.colorButtonTextSelected]}>
                後手 (黒番)
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        
        {/* 開始局面 */}
        <View style={styles.optionGroup}>
          <Text style={styles.label}>開始局面</Text>
           <TouchableOpacity style={styles.positionButton} onPress={() => Alert.alert("初期局面が選択されています")}>
              <Text style={styles.positionButtonText}>初期局面</Text>
           </TouchableOpacity>
           <TouchableOpacity style={styles.positionButton} onPress={handleAddPosition}>
              <Text style={styles.positionButtonText}>+ 新規局面を追加</Text>
           </TouchableOpacity>
        </View>

        {/* 対局開始ボタン */}
        <TouchableOpacity style={styles.startButton} onPress={handleStartGame}>
          <Text style={styles.startButtonText}>対局開始</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

// スタイル定義
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f4f4',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#333',
  },
  optionGroup: {
    marginBottom: 25,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    color: '#555',
    marginBottom: 10,
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    overflow: 'hidden',
  },
  // ▼▼▼ 以下を手番選択のために追加・修正 ▼▼▼
  colorSelectorContainer: {
    flexDirection: 'row', // ボタンを横並びにする
    justifyContent: 'space-between',
  },
  colorButton: {
    flex: 1, // 横幅を均等に分ける
    padding: 15,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#007AFF',
    backgroundColor: '#fff',
    alignItems: 'center',
    marginHorizontal: 5, // ボタン間の余白
  },
  colorButtonSelected: {
    backgroundColor: '#007AFF', // 選択されているボタンの背景色
  },
  colorButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  colorButtonTextSelected: {
    color: '#fff', // 選択されているボタンの文字色
  },
  // ▲▲▲ ここまで ▲▲▲
  positionButton: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
    marginBottom: 10,
  },
  positionButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  startButton: {
    backgroundColor: '#007AFF',
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});