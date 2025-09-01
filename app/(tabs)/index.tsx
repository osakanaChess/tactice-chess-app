import { useRouter } from 'expo-router'; //もっと書く必要のあるものがあるんじゃないか？byどんたさん
import React from 'react';
import { ImageBackground, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// ↓↓↓ この行のファイル名をあなたの画像ファイルに合わせて変更してください ↓↓↓
const backgroundImage = require('../../assets/images/app_back_main.png'); 

export default function App() {
  const router = useRouter(); 
  return (
    <ImageBackground source={backgroundImage} style={styles.backgroundImage}>
      <View style={styles.container}>
        <TouchableOpacity style={styles.button} onPress={() => router.push('/dojohome')}>
          <Text style={styles.buttonText}>訓練場</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={() => router.push('/computer')}>
          <Text style={styles.buttonText}>コンピュータと対戦</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.button} onPress={() => router.push('/mypage')}>
          <Text style={styles.buttonText}>マイページ</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.button} onPress={() => router.push('/shop')}>
          <Text style={styles.buttonText}>ショップ</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end', // コンテンツ（ボタンのコンテナ）を画面下部に配置
  },
  container: {
    flex: 0.6, // 画面の下側60%をボタン領域として使用
    justifyContent: 'center', // ボタンを垂直方向の中央に配置
    alignItems: 'center', // ボタンを水平方向の中央に配置
    paddingBottom: 50, // 全体の下側に少し余白を持たせる
  },
  button: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)', // 少し濃いめの半透明の黒
    paddingVertical: 15, // ボタンの上下の余白
    borderRadius: 8, // ボタンの角を少し丸くする
    marginVertical: 10, // 各ボタンの間の垂直方向の余白
    width: '80%', // ボタンの幅を画面の80%に設定
    alignItems: 'center', // ボタン内のテキストを中央揃えにする
    borderWidth: 1, // ボタンに枠線を追加
    borderColor: 'rgba(255, 255, 255, 0.7)', // 少し透明な白の枠線
  },
  buttonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold', // 文字を太字にする
  },
});