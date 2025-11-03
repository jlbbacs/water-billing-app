import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Input } from '@/components/Input';
import { useRouter } from 'expo-router'; // ✅ Added router import
import { DollarSign, Printer, User } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../../contex/AppContext';

export default function SettingsScreen() {
  const { auth, settings, updateSettings, logout } = useApp();
  const [newRate, setNewRate] = useState(settings.ratePerCubicMeter.toString());
  const [profileName, setProfileName] = useState(auth.user?.name || '');
  const [profileEmail, setProfileEmail] = useState(auth.user?.email || '');
  const router = useRouter(); // ✅ Initialize router

  const handleUpdateRate = async () => {
    const rate = parseFloat(newRate);
    if (isNaN(rate) || rate <= 0) {
      Alert.alert('Error', 'Please enter a valid rate');
      return;
    }

    await updateSettings({ ratePerCubicMeter: rate });
    Alert.alert('Success', 'Rate updated successfully');
  };

  const handleConnectPrinter = async () => {
    try {
      await updateSettings({ printerConnected: true, printerAddress: 'MOCK_PRINTER_001' });
      Alert.alert('Success', 'Printer connected successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to connect to printer');
    }
  };

  const handleDisconnectPrinter = async () => {
    await updateSettings({ printerConnected: false, printerAddress: undefined });
    Alert.alert('Success', 'Printer disconnected');
  };

  const handleTestPrint = () => {
    if (!settings.printerConnected) {
      Alert.alert('Error', 'No printer connected');
      return;
    }

    Alert.alert('Test Print', 'Test receipt printed successfully');
  };

  // ✅ Clean and working logout handler
  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await logout();
            router.replace('/login');
          } catch (error) {
            Alert.alert('Error', 'Failed to logout. Please try again.');
          }
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
        <Text style={styles.subtitle}>Manage your account and preferences</Text>
      </View>

      {/* Profile Section */}
      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <User size={20} color="#0EA5E9" />
          <Text style={styles.sectionTitle}>Profile Information</Text>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Name</Text>
          <Input
            value={profileName}
            onChangeText={setProfileName}
            placeholder="Enter your name"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Email</Text>
          <Input
            value={profileEmail}
            onChangeText={setProfileEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <Button
          title="Update Profile"
          onPress={() => Alert.alert('Info', 'Profile update feature coming soon')}
          variant="outline"
        />
      </Card>

      {/* Billing Section */}
      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <DollarSign size={20} color="#0EA5E9" />
          <Text style={styles.sectionTitle}>Billing Rate</Text>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Rate per Cubic Meter (₱)</Text>
          <Input
            value={newRate}
            onChangeText={setNewRate}
            placeholder="Enter rate"
            keyboardType="numeric"
          />
        </View>

        <Button title="Update Rate" onPress={handleUpdateRate} variant="outline" />
      </Card>

      {/* Printer Section */}
      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <Printer size={20} color="#0EA5E9" />
          <Text style={styles.sectionTitle}>Printer Settings</Text>
        </View>

        <View style={styles.printerStatus}>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Status:</Text>
            <View
              style={[
                styles.statusIndicator,
                settings.printerConnected ? styles.connected : styles.disconnected,
              ]}
            >
              <Text style={styles.statusText}>
                {settings.printerConnected ? 'Connected' : 'Disconnected'}
              </Text>
            </View>
          </View>

          {settings.printerConnected && settings.printerAddress && (
            <Text style={styles.printerAddress}>Device: {settings.printerAddress}</Text>
          )}
        </View>

        <View style={styles.printerActions}>
          {!settings.printerConnected ? (
            <Button
              title="Connect Printer"
              onPress={handleConnectPrinter}
              style={styles.printerButton}
            />
          ) : (
            <>
              <Button
                title="Test Print"
                onPress={handleTestPrint}
                variant="outline"
                style={[styles.printerButton, { marginRight: 8 }]}
              />
              <Button
                title="Disconnect"
                onPress={handleDisconnectPrinter}
                variant="secondary"
                style={styles.printerButton}
              />
            </>
          )}
        </View>
      </Card>

      {/* Logout Section */}
      <Card style={styles.section}>
        <Button
          title="Logout"
          onPress={handleLogout}
          variant="secondary"
          style={styles.logoutButton}
        />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F9FF',
  },
  header: {
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
    marginTop: 4,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginLeft: 8,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  printerStatus: {
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 16,
    color: '#374151',
    marginRight: 12,
  },
  statusIndicator: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  connected: {
    backgroundColor: '#10B981',
  },
  disconnected: {
    backgroundColor: '#EF4444',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  printerAddress: {
    fontSize: 14,
    color: '#64748B',
    fontStyle: 'italic',
  },
  printerActions: {
    flexDirection: 'row',
  },
  printerButton: {
    flex: 1,
  },
  logoutButton: {
    backgroundColor: '#EF4444',
  },
});
