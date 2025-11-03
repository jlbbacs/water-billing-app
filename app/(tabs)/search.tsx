import { Calendar, Hash, MapPin } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Input } from '../../components/Input';
import { useApp } from '../../contex/AppContext';
import { Consumer } from '../../types/index';

export default function SearchScreen() {
  const { consumers, settings, updateConsumerReading } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedConsumer, setSelectedConsumer] = useState<Consumer | null>(null);
  const [newReading, setNewReading] = useState('');

  const filteredConsumers = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    return consumers.filter(consumer =>
      consumer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      consumer.meterNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      consumer.address.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [consumers, searchQuery]);

  const handleConsumerSelect = (consumer: Consumer) => {
    setSelectedConsumer(consumer);
    setNewReading('');
  };

  const calculateBill = () => {
    if (!selectedConsumer || !newReading) return null;
    
    const currentReading = parseInt(newReading);
    const lastReading = selectedConsumer.lastReading;
    
    if (currentReading < lastReading) {
      return null;
    }
    
    const usage = currentReading - lastReading;
    const amount = usage * settings.ratePerCubicMeter;
    
    return { usage, amount };
  };

  const handleSaveReading = async () => {
    if (!selectedConsumer || !newReading) {
      Alert.alert('Error', 'Please enter a reading');
      return;
    }

    const currentReading = parseInt(newReading);
    if (currentReading < selectedConsumer.lastReading) {
      Alert.alert('Error', 'Current reading cannot be less than last reading');
      return;
    }

    await updateConsumerReading(selectedConsumer.id, currentReading);
    Alert.alert('Success', 'Reading saved successfully');
    setSelectedConsumer(null);
    setNewReading('');
  };

  const handlePrintBill = () => {
    if (!settings.printerConnected) {
      Alert.alert('Error', 'No printer connected. Please configure in Settings.');
      return;
    }

    const bill = calculateBill();
    if (!bill) {
      Alert.alert('Error', 'Cannot calculate bill');
      return;
    }

    // Mock print functionality - replace with actual printer integration
    Alert.alert(
      'Print Bill',
      `Consumer: ${selectedConsumer?.name}\nUsage: ${bill.usage} m³\nAmount: ₱${bill.amount.toFixed(2)}\n\nBill printed successfully!`,
      [{ text: 'OK' }]
    );
  };

  const bill = calculateBill();

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Consumer Search</Text>
        <Text style={styles.subtitle}>Find and bill consumers</Text>
      </View>

      <View style={styles.searchSection}>
        <Input
          placeholder="Search by name, meter number, or address..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          variant="search"
          style={styles.searchInput}
        />
      </View>

      {searchQuery.trim() && !selectedConsumer && (
        <View style={styles.resultsSection}>
          <Text style={styles.sectionTitle}>
            Search Results ({filteredConsumers.length})
          </Text>
          
          {filteredConsumers.map(consumer => (
            <Card key={consumer.id} style={styles.consumerCard}>
              <View style={styles.consumerHeader}>
                <Text style={styles.consumerName}>{consumer.name}</Text>
                <View style={[styles.statusBadge, consumer.isRead ? styles.readBadge : styles.unreadBadge]}>
                  <Text style={styles.statusText}>
                    {consumer.isRead ? 'Read' : 'Unread'}
                  </Text>
                </View>
              </View>
              
              <View style={styles.consumerDetails}>
                <View style={styles.detailRow}>
                  <MapPin size={16} color="#64748B" />
                  <Text style={styles.detailText}>{consumer.address}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Hash size={16} color="#64748B" />
                  <Text style={styles.detailText}>{consumer.meterNumber}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Calendar size={16} color="#64748B" />
                  <Text style={styles.detailText}>
                    Last: {consumer.lastReading} cubic meters
                  </Text>
                </View>
              </View>
              
              <Button
                title="Select Consumer"
                onPress={() => handleConsumerSelect(consumer)}
                style={styles.selectButton}
              />
            </Card>
          ))}
        </View>
      )}

      {selectedConsumer && (
        <View style={styles.billSection}>
          <Card style={styles.billCard}>
            <Text style={styles.sectionTitle}>Bill Generation</Text>
            
            <View style={styles.consumerInfo}>
              <Text style={styles.consumerName}>{selectedConsumer.name}</Text>
              <Text style={styles.consumerAddress}>{selectedConsumer.address}</Text>
              <Text style={styles.meterNumber}>Meter: {selectedConsumer.meterNumber}</Text>
            </View>

            <View style={styles.readingSection}>
              <Text style={styles.readingLabel}>Last Reading: {selectedConsumer.lastReading} m³</Text>
              
              <Input
                placeholder="Enter current reading"
                value={newReading}
                onChangeText={setNewReading}
                keyboardType="numeric"
                style={styles.readingInput}
              />
              
              {bill && (
                <View style={styles.billCalculation}>
                  <Text style={styles.calculationRow}>
                    Usage: {bill.usage} cubic meters
                  </Text>
                  <Text style={styles.calculationRow}>
                    Rate: ₱{settings.ratePerCubicMeter} per m³
                  </Text>
                  <Text style={styles.totalAmount}>
                    Total Amount: ₱{bill.amount.toFixed(2)}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.actions}>
              <Button
                title="Save Reading"
                onPress={handleSaveReading}
                style={styles.actionButton}
              />
              
              <Button
                title="Print Bill"
                onPress={handlePrintBill}
                variant="outline"
                style={styles.actionButton}
                disabled={!bill || !settings.printerConnected}
              />
            </View>
          </Card>
        </View>
      )}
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
  searchSection: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
  },
  resultsSection: {
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  consumerCard: {
    marginBottom: 12,
  },
  consumerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  consumerName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  readBadge: {
    backgroundColor: '#10B981',
  },
  unreadBadge: {
    backgroundColor: '#F59E0B',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  consumerDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#64748B',
    marginLeft: 8,
  },
  selectButton: {
    marginTop: 8,
  },
  billSection: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  billCard: {
    padding: 20,
  },
  consumerInfo: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  consumerAddress: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  meterNumber: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  readingSection: {
    marginBottom: 20,
  },
  readingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  readingInput: {
    marginBottom: 16,
  },
  billCalculation: {
    backgroundColor: '#F0F9FF',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  calculationRow: {
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 4,
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0EA5E9',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#BAE6FD',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 6,
  },
});