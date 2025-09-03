// mobile/App.js
import React, { useEffect, useState } from "react";
import { SafeAreaView, View, Text, Button, ActivityIndicator, Alert, FlatList, Platform } from "react-native";
import { BarCodeScanner } from "expo-barcode-scanner";

// Backend base URL:
// - Android emulator → 10.0.2.2
// - iOS simulator (Mac) → localhost
// - Real phone → replace with your PC LAN IP (e.g., http://192.168.x.x:4000)
const API_BASE =
  Platform.OS === "android"
    ? "http://10.0.2.2:4000"
    : "http://localhost:4000";

export default function App() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasPermission, setHasPermission] = useState(null);
  const [scanning, setScanning] = useState(false);

  // Load events
  useEffect(() => {
    fetch(`${API_BASE}/api/events`)
      .then((r) => r.json())
      .then(setEvents)
      .catch((e) => {
        console.log("events fetch error:", e?.message || e);
        Alert.alert("Error", "Failed to load events");
      })
      .finally(() => setLoading(false));
  }, []);

  const startScan = async () => {
    setScanning(true);
    const { status } = await BarCodeScanner.requestPermissionsAsync();
    setHasPermission(status === "granted");
  };

  const stopScan = () => setScanning(false);

  const handleScanned = async ({ data }) => {
    try {
      // Accept either raw UUID or JSON {"ticketId":"..."}
      let ticketId = data.trim();
      try {
        const parsed = JSON.parse(data);
        if (parsed && typeof parsed.ticketId === "string") ticketId = parsed.ticketId.trim();
      } catch {}
      if (!ticketId) throw new Error("No ticket id in QR");

      const res = await fetch(`${API_BASE}/api/tickets/${ticketId}/checkin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json?.error || "Check-in failed");

      Alert.alert("Success", `Ticket ${json.id} marked as ${json.status}`);
    } catch (e) {
      Alert.alert("Error", String(e?.message || e));
    } finally {
      // stop scanning after each read; remove this if you want continuous scans
      setScanning(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView>
        <View style={{ padding: 16 }}>
          <Text style={{ fontSize: 24, fontWeight: "600" }}>EventHub (Mobile)</Text>
          <ActivityIndicator style={{ marginTop: 12 }} />
        </View>
      </SafeAreaView>
    );
  }

  if (scanning) {
    if (hasPermission === null) {
      return (
        <SafeAreaView>
          <View style={{ padding: 16 }}>
            <Text>Requesting camera permission…</Text>
          </View>
        </SafeAreaView>
      );
    }
    if (hasPermission === false) {
      return (
        <SafeAreaView>
          <View style={{ padding: 16 }}>
            <Text>No camera access. Please allow permission in settings.</Text>
            <View style={{ height: 12 }} />
            <Button title="Back" onPress={stopScan} />
          </View>
        </SafeAreaView>
      );
    }
    return (
      <SafeAreaView style={{ flex: 1 }}>
        <BarCodeScanner
          onBarCodeScanned={handleScanned}
          style={{ flex: 1 }}
        />
        <View style={{ position: "absolute", bottom: 24, left: 16, right: 16 }}>
          <Button title="Cancel scan" onPress={stopScan} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView>
      <View style={{ padding: 16 }}>
        <Text style={{ fontSize: 24, fontWeight: "600" }}>EventHub (Mobile)</Text>
        <Text style={{ color: "#555", marginTop: 4 }}>API: {API_BASE}</Text>

        <View style={{ marginTop: 12 }}>
          <Button title="Scan Ticket QR" onPress={startScan} />
        </View>

        <Text style={{ marginTop: 16, fontSize: 18, fontWeight: "600" }}>Upcoming Events</Text>
        <FlatList
          style={{ marginTop: 8 }}
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={{ paddingVertical: 8 }}>
              <Text style={{ fontWeight: "500" }}>{item.name}</Text>
              <Text>{new Date(item.starts_at).toLocaleString()} @ {item.venue || "TBD"}</Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
}
