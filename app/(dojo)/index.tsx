import { Link } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function DojoHomeScreen() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* 1段目: 問題を解くボタン */}
      <Link href={"/(dojo)/problem"}  asChild>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonTitle}>問題を解く</Text>
          <Text style={styles.buttonSubtitle}>あなたのレベルに合った問題に挑戦</Text>
        </TouchableOpacity>
      </Link>

      {/* 2段目: 復習リストから解くボタン */}
      <TouchableOpacity 
        style={styles.button} 
        onPress={() => alert('復習機能は準備中です')}
      >
        <Text style={styles.buttonTitle}>復習リストから解く</Text>
        <Text style={styles.buttonSubtitle}>ブックマークした問題に再挑戦</Text>
      </TouchableOpacity>

      {/* 3段目: 統計ボードの枠 */}
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>現在の成績</Text>
        <View style={styles.statsContent}>
          <Text style={styles.placeholderText}>
            （ここにレーティングの推移グラフや統計が表示されます）
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a192f', // 深い紺色の背景
  },
  contentContainer: {
    padding: 20,
    alignItems: 'center',
  },
  button: {
    width: '100%',
    backgroundColor: 'rgba(100, 255, 218, 0.1)', // 半透明の青緑
    borderWidth: 2,
    borderColor: '#64ffda', // 明るい青緑の枠線
    borderRadius: 10,
    paddingVertical: 20,
    paddingHorizontal: 15,
    marginBottom: 20,
    alignItems: 'center',
  },
  buttonTitle: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
  },
  buttonSubtitle: {
    color: '#ccd6f6', // やや薄い白
    fontSize: 14,
    marginTop: 5,
  },
  statsContainer: {
    width: '100%',
    backgroundColor: 'rgba(100, 255, 218, 0.05)',
    borderWidth: 1,
    borderColor: '#64ffda',
    borderRadius: 10,
    padding: 15,
    marginTop: 20,
  },
  statsTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  statsContent: {
    height: 200, // グラフなどを表示するための高さを確保
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 5,
  },
  placeholderText: {
    color: '#8892b0', // グレーがかった白
    fontSize: 16,
  },
});