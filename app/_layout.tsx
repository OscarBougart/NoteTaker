import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#1A1A1A' },
          headerTintColor: '#F5C518',
          headerTitleStyle: { color: '#FFFFFF', fontWeight: '600' },
          contentStyle: { backgroundColor: '#121212' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" options={{ title: 'My Notes' }} />
        <Stack.Screen name="note" options={{ title: 'Note' }} />
      </Stack>
    </>
  );
}
