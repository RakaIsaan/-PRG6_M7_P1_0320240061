import React, { useState, useEffect, useMemo, useRef, useContext } from "react";
import {Button,
  View, Text, SafeAreaView, StyleSheet,
  TouchableOpacity, ScrollView, Alert, TextInput, ActivityIndicator
} from 'react-native';
import {CameraView, useCameraPermissions} from 'expo-camera';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';

export default function HomeScreen() {
  const navigation = useNavigation();
  const [permissions, requestPermission] = useCameraPermissions();
  const [scannedData, setScannedData] = useState(null);
  const [isScanning, setIsScanning] = useState(true);
  const [isCheckedIn, setIsCheckedIn] = useState(false);

  const BASE_URL = "http://192.168.46.95:8080/api/presensi";
// Tunggu permission selesai load
if (!permissions) {
  return (
    <View style={styles.container}>
      <Text style={styles.infoText}>Loading camera...</Text>
    </View>
  );
}

// Kalau belum diizinkan
if (!permissions.granted) {
  return (
    <View style={styles.container}>
      <Text style={styles.infoText}>
        We need permission to access camera
      </Text>

      <TouchableOpacity
        style={styles.buttonRequest}
        onPress={requestPermission}
      >
        <Text style={styles.buttonText}>
          Grant Permission
        </Text>
      </TouchableOpacity>
    </View>
  );
}
    
  const handleBarCodeScanned = ({ type, data }) => {
    if (!isScanning) return;
    setIsScanning(false);
    try {
      const qrData = JSON.parse(data);
      setScannedData(qrData);
      Alert.alert(
        "QR Code Terdeteksi",
        `Mata Kuliah: ${qrData.kodeMk}\nPertemuan: ${qrData.pertemuanKe}\nRuangan: 
        ${qrData.ruangan}\n\nLanjutkan Presensi (Check-In)?`,
        [
          {
            text: "Batal",
            onPress:() => {
              setIsScanning(true);
              setScannedData(null);
            },
            style: "cancel"
          },
          {
            text: "ya, Check-In",
            onPress: () => handleSubmitPresensi(qrData)
          },
        ]
      );
    } catch (error) {
      Alert.alert("QR Tidak Valid", "Pastikan Anda memindai QR Code Presensi Dosen.");
      setIsScanning(true);
    }
  };

  const handleSubmitPresensi = async (qrData) => {
    const payload ={
      kodeMk: qrData.kodeMk,
      nimMhs: "0320240061",
      pertemuanKe: qrData.pertemuanKe,
      date: new Date().toISOString().split('T')[0],
      status: "Present",
      ruangan: qrData.ruangan
    }
    try {
      const response = await fetch(BASE_URL, {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (response.ok){
        setIsCheckedIn(true);
        Alert.alert("Berhasil!", "Presensi sukses dicatat ke Database", [
          { text : "Lihat Riwayat", onPress:() => navigation.navigate('History') }
        ]);
      } else {
        Alert.alert("Gagal!", result.message || "Terjadi kesalahan di Server.");
      }
    } catch (error) {
      Alert.alert("Error!", "Pastikan IP Laptop benar dan API berjalan.");
      console.error(error);
    } finally {
      setIsScanning(true);
      setScannedData(null);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={isScanning ? handleBarCodeScanned : undefined}
        barCodeScannerSettings={{
          barCodeTypes:["qr"]
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.unfocusedContainer} /></View>
          <View style={styles.focusedContainer}>
            <View style={styles.borderCornerTopLeft}/>
            <View style={styles.borderCornerTopRight}/>
            <View style={styles.borderCornerBottomLeft}/>
            <View style={styles.borderCornerBottomRight}/>
        </View>
        <View style={styles.unfocusedContainer}>
          <Text style={styles.scanText}>Arahkan Kamera ke QR Code Dosen</Text>
          {!isScanning&&(
            <Button title="Scan Lagi" onPress={() => setIsScanning(true)} color="#ffc107"/>
            )}
        </View>
      </CameraView>
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },

  infoText: {
    color: 'white',
    textAlign: 'center',
    margin: 30,
    fontSize: 16,
  },

  buttonRequest: {
    backgroundColor: '#0056b3',
    padding: 15,
    borderRadius: 10,
    alignSelf: 'center',
  },

  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },

  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)', // Latar gelap transparan
  },

  unfocusedContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  focusedContainer: {
    width: 250, // Ukuran kotak pemandu
    height: 250,
    alignSelf: 'center',
    backgroundColor: 'transparent',
    position: 'relative',
  },

  scanText: {
    color: 'white',
    fontSize: 16,
    marginTop: 20,
    fontWeight: 'bold',
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 10,
    borderRadius: 5,
  },

  // Membuat Sudut Kotak Biru
  borderCornerTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderTopWidth: 5,
    borderLeftWidth: 5,
    borderColor: '#007bff',
  },

  borderCornerTopRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    borderTopWidth: 5,
    borderRightWidth: 5,
    borderColor: '#007bff',
  },

  borderCornerBottomLeft: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 5,
    borderLeftWidth: 5,
    borderColor: '#007bff',
  },

  borderCornerBottomRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderBottomWidth: 5,
    borderRightWidth: 5,
    borderColor: '#007bff',
  },
});