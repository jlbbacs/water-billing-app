import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useRouter } from 'expo-router';
import { CircleAlert as AlertCircle, CircleCheck as CheckCircle, TrendingUp, Users } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useApp } from '../../contex/AppContext';

export default function HomeScreen() {
  const { consumers, syncData } = useApp();
  const router = useRouter();

  const totalConsumers = consumers.length;
  const readConsumers = consumers.filter(c => c.isRead).length;
  const pendingConsumers = totalConsumers - readConsumers;
  const completionRate = totalConsumers > 0 ? Math.round((readConsumers / totalConsumers) * 100) : 0;

  const handleSync = async () => {
    await syncData();
  };

  const navigateToConsumerList = (type: 'pending' | 'completed') => {
    router.push(`/consumer-list?type=${type}`);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Water Billing Overview</Text>
      </View>

      <View style={styles.grid}>
        <Card style={[styles.metricCard, styles.primaryCard]}>
          <Users size={24} color="#FFFFFF" />
          <Text style={styles.metricValue}>{totalConsumers}</Text>
          <Text style={styles.metricLabel}>Total Consumers</Text>
        </Card>

        <Card style={[styles.metricCard, styles.successCard]}>
          <CheckCircle size={24} color="#FFFFFF" />
          <Text style={styles.metricValue}>{readConsumers}</Text>
          <Text style={styles.metricLabel}>Completed</Text>
        </Card>

        <Card style={[styles.metricCard, styles.warningCard]}>
          <AlertCircle size={24} color="#FFFFFF" />
          <Text style={styles.metricValue}>{pendingConsumers}</Text>
          <Text style={styles.metricLabel}>Pending</Text>
        </Card>

        <Card style={[styles.metricCard, styles.infoCard]}>
          <TrendingUp size={24} color="#FFFFFF" />
          <Text style={styles.metricValue}>{completionRate}%</Text>
          <Text style={styles.metricLabel}>Completion Rate</Text>
        </Card>
      </View>

      <Card style={styles.actionCard}>
        <Text style={styles.cardTitle}>Quick Actions</Text>
        
        <TouchableOpacity 
          style={styles.actionItem}
          onPress={() => navigateToConsumerList('pending')}
        >
          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>Pending Readings</Text>
            <Text style={styles.actionSubtitle}>{pendingConsumers} consumers need readings</Text>
          </View>
          <View style={[styles.badge, styles.warningBadge]}>
            <Text style={styles.badgeText}>{pendingConsumers}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionItem}
          onPress={() => navigateToConsumerList('completed')}
        >
          <View style={styles.actionInfo}>
            <Text style={styles.actionTitle}>Completed Readings</Text>
            <Text style={styles.actionSubtitle}>{readConsumers} readings completed</Text>
          </View>
          <View style={[styles.badge, styles.successBadge]}>
            <Text style={styles.badgeText}>{readConsumers}</Text>
          </View>
        </TouchableOpacity>
      </Card>

      <Button
        title="Sync Data"
        onPress={handleSync}
        style={styles.syncButton}
      />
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  metricCard: {
    width: '48%',
    marginHorizontal: '1%',
    marginBottom: 12,
    alignItems: 'center',
    paddingVertical: 20,
  },
  primaryCard: {
    backgroundColor: '#0EA5E9',
  },
  successCard: {
    backgroundColor: '#10B981',
  },
  warningCard: {
    backgroundColor: '#F59E0B',
  },
  infoCard: {
    backgroundColor: '#8B5CF6',
  },
  metricValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 8,
  },
  metricLabel: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 4,
  },
  actionCard: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 16,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  actionInfo: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 2,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 24,
    alignItems: 'center',
  },
  successBadge: {
    backgroundColor: '#10B981',
  },
  warningBadge: {
    backgroundColor: '#F59E0B',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  syncButton: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
});