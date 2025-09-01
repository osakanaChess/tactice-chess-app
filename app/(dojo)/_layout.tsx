import { Stack } from 'expo-router';

export default function DojoLayout() {
  return (
    <Stack>
      <Stack.Screen 
        name="index" 
        options={{ title: '道場ホーム' }} 
      />
      <Stack.Screen 
        name="problem" 
        options={{ title: '問題挑戦中' }} 
      />
      <Stack.Screen 
        name="result" 
        options={{ title: '結果' }} 
      />
    </Stack>
  );
}