import { Card } from '@/components/Card';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Calendar, Hash, MapPin } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useApp } from '../contex/AppContext';

export default function ConsumerListScreen() {
  const { type } = useLocalSearchParams();
  const { consumers } = useApp();
  const router = useRouter();

  const filteredConsumers = consumers.filter(consumer => 
    type === 'pending' ? !consumer.isRead : consumer.isRead
  );

  const title = type === 'pending' ? 'Pending Readings' : 'Completed Readings';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>
          {filteredConsumers.length} consumer{filteredConsumers.length !== 1 ? 's' : ''}
        </Text>
      </View>

      <ScrollView style={styles.content}>
        {filteredConsumers.map(consumer => (
          <Card key={consumer.id} style={styles.consumerCard}>
            <View style={styles.consumerHeader}>
              <Text style={styles.consumerName}>{consumer.name}</Text>
              <View style={[
                styles.statusBadge,
                consumer.isRead ? styles.readBadge : styles.unreadBadge
              ]}>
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
                  Last: {consumer.lastReading} m³
                  {consumer.currentReading && (
                    ` → Current: ${consumer.currentReading} m³`
                  )}
                </Text>
              </View>
              
              {consumer.readingDate && (
                <View style={styles.detailRow}>
                  <Calendar size={16} color="#64748B" />
                  <Text style={styles.detailText}>
                    Read on: {consumer.readingDate}
                  </Text>
                </View>
              )}
            </View>
          </Card>
        ))}

        {filteredConsumers.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              No {type === 'pending' ? 'pending' : 'completed'} readings found
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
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
  backButton: {
    marginBottom: 16,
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
  content: {
    flex: 1,
    paddingHorizontal: 16,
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
    flex: 1,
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
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
    color: '#64748B',
    marginLeft: 8,
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748B',
    textAlign: 'center',
  },
});