import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const APP_VERSION = '1.0.0';

const FEATURES = [
  { icon: 'albums',        label: 'Groupes de flashcards' },
  { icon: 'mic',           label: 'Questions audio enregistrées' },
  { icon: 'list',          label: 'Réponses multiples par carte' },
  { icon: 'checkmark-circle', label: 'Marquage de la bonne réponse' },
  { icon: 'play-circle',   label: 'Mode lecture automatique' },
  { icon: 'server',        label: 'Stockage local SQLite + fichiers audio' },
];

const STACK = [
  { icon: 'logo-react',  label: 'React Native + Expo' },
  { icon: 'folder',      label: 'Expo Router' },
  { icon: 'mic-outline', label: 'Expo AV' },
  { icon: 'save',        label: 'Expo SQLite' },
  { icon: 'document',    label: 'Expo FileSystem' },
];

export default function AboutScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      {/* <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#6C63FF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>À propos</Text>
      </View> */}

      <ScrollView contentContainerStyle={styles.content}>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.appIcon}>
            <Ionicons name="albums" size={48} color="#fff" />
          </View>
          <Text style={styles.appName}>Audio Flashcards</Text>
          <Text style={styles.appVersion}>Version {APP_VERSION}</Text>
          <Text style={styles.appTagline}>
            Apprenez avec vos propres enregistrements audio
          </Text>
        </View>

        {/* Fonctionnalités */}
        <Section title="Fonctionnalités">
          {FEATURES.map((f) => (
            <Row key={f.label} icon={f.icon} label={f.label} color="#6C63FF" />
          ))}
        </Section>

        {/* Stack technique */}
        <Section title="Stack technique">
          {STACK.map((s) => (
            <Row key={s.label} icon={s.icon} label={s.label} color="#1D9E75" />
          ))}
        </Section>

        {/* Stockage */}
        <Section title="Stockage local">
          <View style={styles.storageBox}>
            <StorageLine
              icon="server"
              label="Base de données"
              value="SQLite (flashcards.db)"
            />
            <StorageLine
              icon="folder"
              label="Fichiers audio"
              value="DocumentDirectory/audio/"
            />
            <StorageLine
              icon="mic"
              label="Format audio"
              value=".m4a — AAC 44.1kHz"
            />
          </View>
        </Section>

        {/* Confidentialité */}
        <Section title="Confidentialité">
          <View style={styles.privacyBox}>
            <Ionicons name="lock-closed" size={20} color="#1D9E75" />
            <Text style={styles.privacyText}>
              Toutes vos données restent sur votre appareil.{'\n'}
              Aucune donnée n&apos;est envoyée vers un serveur externe.
            </Text>
          </View>
        </Section>

        {/* Permissions */}
        <Section title="Permissions requises">
          <Row
            icon="mic"
            label="Microphone — enregistrement des questions et réponses"
            color="#F59E0B"
          />
        </Section>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Fait avec ❤️ par Azim SAÏBOU
          </Text>
          <Text style={styles.footerText}>par la grace de Dieu</Text>
          <Text style={styles.footerText}>{new Date().getFullYear()}</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// ── Sous-composants ───────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.sectionCard}>{children}</View>
    </View>
  );
}

function Row({ icon, label, color }: { icon: string; label: string; color: string }) {
  return (
    <View style={styles.row}>
      <View style={[styles.rowIcon, { backgroundColor: color + '18' }]}>
        <Ionicons name={icon as any} size={16} color={color} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
    </View>
  );
}

function StorageLine({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.storageLine}>
      <Ionicons name={icon as any} size={14} color="#888780" />
      <Text style={styles.storageLabel}>{label}</Text>
      <Text style={styles.storageValue}>{value}</Text>
    </View>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8F7FF' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontWeight: '600', color: '#1a1a2e' },

  content: { padding: 20, gap: 24, paddingBottom: 48 },

  // Hero
  hero: { alignItems: 'center', gap: 8, paddingVertical: 12 },
  appIcon: {
    width: 96, height: 96, borderRadius: 24,
    backgroundColor: '#6C63FF',
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#6C63FF',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  appName:    { fontSize: 26, fontWeight: '800', color: '#1a1a2e', marginTop: 4 },
  appVersion: { fontSize: 13, color: '#888780', fontWeight: '500' },
  appTagline: {
    fontSize: 14, color: '#888780', textAlign: 'center',
    maxWidth: 260, lineHeight: 20, marginTop: 4,
  },

  // Sections
  section:     { gap: 8 },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#888780', textTransform: 'uppercase', letterSpacing: 0.8, paddingLeft: 4 },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  // Rows
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  rowIcon: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  rowLabel: { flex: 1, fontSize: 14, color: '#1a1a2e' },

  // Storage
  storageBox: { padding: 12, gap: 12 },
  storageLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  storageLabel: { flex: 1, fontSize: 13, color: '#888780' },
  storageValue: { fontSize: 13, fontWeight: '500', color: '#1a1a2e' },

  // Privacy
  privacyBox: {
    flexDirection: 'row', alignItems: 'flex-start',
    gap: 12, padding: 12,
  },
  privacyText: { flex: 1, fontSize: 14, color: '#1a1a2e', lineHeight: 20 },

  // Footer
  footer: { alignItems: 'center', paddingTop: 8 },
  footerText: { fontSize: 13, color: '#B4B2A9' },
});