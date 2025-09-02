import React, { useEffect, useState } from 'react';
import { SafeAreaView, Text, FlatList, View } from 'react-native';

export default function App() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetch('http://127.0.0.1:4000/api/events')
      .then(r => r.json()).then(setEvents)
      .catch(() => {});
  }, []);

  return (
    <SafeAreaView>
      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: '600' }}>EventHub (Mobile)</Text>
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={{ paddingVertical: 8 }}>
              <Text style={{ fontWeight: '500' }}>{item.name}</Text>
              <Text>{new Date(item.starts_at).toLocaleString()}</Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}
