import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator } from "react-native";
import { StatusBar } from "expo-status-bar";
import { LineChart } from "react-native-chart-kit";
import { Dimensions } from "react-native";

const screenWidth = Dimensions.get("window").width;

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Qui usiamo il tuo sito Altervista per leggere i dati
    fetch("https://meteobarbaiana.altervista.org/datalog.csv")
      .then((res) => res.text())
      .then((text) => {
        const rows = text.trim().split("\n").slice(1, 50); // ultimi 50 record
        const parsed = rows.map((row) => {
          const cols = row.split(",");
          return {
            time: cols[0],
            temp: parseFloat(cols[2]),
            humidity: parseFloat(cols[3]),
            wind_dir: parseInt(cols[4]),
            wind_speed: parseFloat(cols[5]),
            wind_gust: parseFloat(cols[6]),
            rain_total: parseFloat(cols[7]),
            rain_delta: parseFloat(cols[8]),
            bmp_temp: parseFloat(cols[9]),
            bmp_pressure: parseFloat(cols[10]),
          };
        });
        setData(parsed.reverse()); // invertiamo per ordine cronologico
        setLoading(false);
      })
      .catch((err) => console.error(err));
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0077cc" />
        <Text>Caricamento dati...</Text>
      </View>
    );
  }

  const chartConfig = {
    backgroundColor: "#ffffff",
    backgroundGradientFrom: "#ffffff",
    backgroundGradientTo: "#f0f0f0",
    decimalPlaces: 1,
    color: (opacity = 1) => `rgba(0, 119, 204, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: { borderRadius: 16 },
    propsForDots: { r: "2", strokeWidth: "1", stroke: "#0077cc" },
  };

  const makeChart = (label, key, color) => (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>{label}</Text>
      <LineChart
        data={{
          labels: data.map((d) => d.time.split("_")[1]).slice(-6),
          datasets: [{ data: data.map((d) => d[key]).slice(-6), color: () => color }],
        }}
        width={screenWidth - 40}
        height={220}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
      />
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      <StatusBar style="auto" />
      <Text style={styles.title}>📊 Meteo Barbaiana</Text>
      <Text style={styles.subtitle}>Ultimo aggiornamento: {data[0].time}</Text>

      {/* Ultimi dati */}
      <View style={styles.card}>
        <Text style={styles.cardText}>🌡️ Temperatura: {data[0].temp} °C</Text>
        <Text style={styles.cardText}>💧 Umidità: {data[0].humidity} %</Text>
        <Text style={styles.cardText}>🌬️ Vento: {data[0].wind_speed} km/h (raffica {data[0].wind_gust} km/h)</Text>
        <Text style={styles.cardText}>🧭 Direzione: {data[0].wind_dir}°</Text>
        <Text style={styles.cardText}>🌧️ Pioggia oggi: {data[0].rain_delta} mm (totale {data[0].rain_total} mm)</Text>
        <Text style={styles.cardText}>⏱️ Pressione: {data[0].bmp_pressure} hPa</Text>
      </View>

      {/* Grafici */}
      {makeChart("Temperatura (°C)", "temp", "red")}
      {makeChart("Umidità (%)", "humidity", "blue")}
      {makeChart("Pressione (hPa)", "bmp_pressure", "green")}
      {makeChart("Vento (km/h)", "wind_speed", "orange")}
      {makeChart("Pioggia (mm)", "rain_total", "purple")}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 5 },
  subtitle: { fontSize: 14, textAlign: "center", marginBottom: 15, color: "#555" },
  card: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  cardText: { fontSize: 16, marginBottom: 5 },
  chartContainer: { marginBottom: 25 },
  chartTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10, textAlign: "center" },
  chart: { borderRadius: 10 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
