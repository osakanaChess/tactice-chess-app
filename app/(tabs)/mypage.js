import { SafeAreaView, StyleSheet, Text, View } from 'react-native';

// マイページのコンポーネント
export default function MyPageScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>マイページ</Text>
        <View style={styles.infoBox}>
          <Text style={styles.label}>ユーザー名:</Text>
          <Text style={styles.value}>Player123</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.label}>レーティング:</Text>
          <Text style={styles.value}>1500</Text>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.label}>対戦成績:</Text>
          <Text style={styles.value}>10勝 5敗 2分</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

// スタイル定義
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f8f8',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  infoBox: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    color: '#555',
  },
  value: {
    fontSize: 18,
    fontWeight: '600',
  },
});