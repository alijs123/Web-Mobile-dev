import React, { useEffect, useState } from 'react';
import { SafeAreaView, Text, FlatList, View, ActivityIndicator, Platform } from 'react-native';

const API_BASE =
  Platform.OS === 'android'
    ? 'http://10.0.2.2:4000'   // Android emulator -> host machine
    : 'http://localhost:4000'; // iOS simulator (Mac) -> host machine

export default function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/events`)
      .then(r => r.json())
      .then(setEvents)
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaView>
      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: '600' }}>EventHub (Mobile)</Text>
        {loading ? (
          <View style={{ marginTop: 12 }}>
            <ActivityIndicator />
            <Text>Loading…</Text>
          </View>
        ) : (
          <FlatList
            style={{ marginTop: 8 }}
            data={events}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <View style={{ paddingVertical: 8 }}>
                <Text style={{ fontWeight: '500' }}>{item.name}</Text>
                <Text>{new Date(item.starts_at).toLocaleString()} @ {item.venue || 'TBD'}</Text>
              </View>
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
