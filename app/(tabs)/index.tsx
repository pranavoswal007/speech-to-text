import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, Alert, View, ScrollView } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { ExpoSpeechRecognitionModule, useSpeechRecognitionEvent } from "expo-speech-recognition";

import { Image } from 'expo-image';
import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

export default function HomeScreen() {
  const [recognizing, setRecognizing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [selectedLang, setSelectedLang] = useState('en-IN');

  const languages = [
    { label: 'English', code: 'en-IN' },
    { label: 'Hindi', code: 'hi-IN' },
    { label: 'Marathi', code: 'mr-IN' },
    { label: 'Telugu', code: 'te-IN' },
  ];

  // Voice Event Listeners
  useSpeechRecognitionEvent("result", (event) => {
    setTranscript(event.results[0]?.transcript);
  });

  useSpeechRecognitionEvent("end", () => setRecognizing(false));

  useSpeechRecognitionEvent("error", (event) => {
    setRecognizing(false);
    Alert.alert("Speech Error", event.message);
  });

  const startListening = async () => {
    const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    if (!result.granted) {
      Alert.alert("Permission Required", "Please allow microphone access.");
      return;
    }

    setTranscript('');
    setRecognizing(true);
    ExpoSpeechRecognitionModule.start({
      lang: selectedLang,
      interimResults: true,
      continuous: false,
    });
  };

  const copyToClipboard = async () => {
    if (transcript) {
      await Clipboard.setStringAsync(transcript);
      Alert.alert("Success", "Text copied to clipboard!");
    }
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.reactLogo}
        />
      }>
      
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Voice Converter</ThemedText>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">1. Select Language</ThemedText>
        <View style={styles.langList}>
          {languages.map((lang) => (
            <TouchableOpacity 
              key={lang.code} 
              style={[styles.langBadge, selectedLang === lang.code && styles.activeBadge]}
              onPress={() => setSelectedLang(lang.code)}
            >
              <ThemedText style={[styles.langText, selectedLang === lang.code && styles.activeText]}>
                {lang.label}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">2. Speak</ThemedText>
        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.micBtn, recognizing && styles.micActive]}
          onPress={recognizing ? () => ExpoSpeechRecognitionModule.stop() : startListening}
        >
          <ThemedText style={styles.micText}>
            {recognizing ? 'Stop Listening' : 'Start Speaking'}
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.resultBox}>
        <ScrollView style={styles.scrollArea}>
          <ThemedText style={styles.transcriptText}>
            {transcript || "Your converted text will appear here..."}
          </ThemedText>
        </ScrollView>
        
        {transcript.length > 0 && (
          <TouchableOpacity style={styles.copyBtn} onPress={copyToClipboard}>
            <ThemedText type="defaultSemiBold" style={{ color: '#007AFF' }}>Copy Result</ThemedText>
          </TouchableOpacity>
        )}
      </ThemedView>

    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  stepContainer: {
    gap: 12,
    marginBottom: 20,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  langList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  langBadge: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  activeBadge: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  langText: {
    fontSize: 14,
  },
  activeText: {
    color: '#FFF',
  },
  micBtn: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  micActive: {
    backgroundColor: '#EF4444',
  },
  micText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  resultBox: {
    minHeight: 150,
    borderRadius: 12,
    backgroundColor: 'rgba(150, 150, 150, 0.1)',
    overflow: 'hidden',
  },
  scrollArea: {
    padding: 15,
    maxHeight: 200,
  },
  transcriptText: {
    fontSize: 18,
    lineHeight: 24,
    textAlign: 'center',
  },
  copyBtn: {
    padding: 12,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(150, 150, 150, 0.2)',
  }
});
