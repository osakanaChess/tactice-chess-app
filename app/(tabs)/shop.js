import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
// ショップページのコンポーネント
export default function ShopScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>ショップ</Text>
        <View style={styles.itemCard}>
          <Text style={styles.itemName}>新しい盤面デザイン</Text>
          <Text style={styles.itemPrice}>500コイン</Text>
        </View>
        <View style={styles.itemCard}>
          <Text style={styles.itemName}>木の駒セット</Text>
          <Text style={styles.itemPrice}>800コイン</Text>
        </View>
        <View style={styles.itemCard}>
          <Text style={styles.itemName}>ヒント機能 (10回分)</Text>
          <Text style={styles.itemPrice}>200コイン</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// スタイル定義
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  itemCard: {
    backgroundColor: '#f9f9f9',
    padding: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#eee',
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemName: {
    fontSize: 18,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007bff',
  },
});