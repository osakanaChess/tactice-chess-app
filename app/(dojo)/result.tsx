import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

const BlankScreen = () => {
  return (
    <View style={styles.container}>
      <Text>新しいページ</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default BlankScreen;