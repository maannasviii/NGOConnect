import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';
import leaderboardService from '../services/leaderboardService';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 64;

const StatCard = ({ icon, label, value, color, gradient }) => (
  <LinearGradient colors={gradient} style={styles.statCard}>
    <Text style={styles.statIcon}>{icon}</Text>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </LinearGradient>
);

const SimpleBarChart = ({ data, label, color = '#97B3AE', valuePrefix = '', valueSuffix = '' }) => {
  if (!data || data.length === 0) return null;
  const maxVal = Math.max(...data.map((d) => d.value || d.count || d.amount || 0), 1);

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>{label}</Text>
      <View style={styles.chart}>
        {data.slice(-6).map((item, i) => {
          const val = item.value || item.count || item.amount || 0;
          const barH = Math.max((val / maxVal) * 100, 4);
          return (
            <View key={i} style={styles.barCol}>
              <Text style={styles.barValue}>
                {valuePrefix}{val}{valueSuffix}
              </Text>
              <View style={[styles.barTrack]}>
                <View style={[styles.barFill, { height: `${barH}%`, backgroundColor: color }]} />
              </View>
              <Text style={styles.barLabel} numberOfLines={1}>
                {item.month || item.name || item.category || '—'}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const ImpactScore = ({ score }) => {
  const level = score < 50 ? 'Seedling 🌱' : score < 200 ? 'Sprout 🌿' : score < 500 ? 'Tree 🌳' : 'Forest 🏔️';
  const progress = Math.min((score / 500) * 100, 100);

  return (
    <View style={styles.scoreCard}>
      <Text style={styles.scoreTitle}>Impact Score</Text>
      <View style={styles.scoreRow}>
        <Text style={styles.scoreValue}>{score}</Text>
        <Text style={styles.scoreLevel}>{level}</Text>
      </View>
      <View style={styles.scoreTrack}>
        <View style={[styles.scoreFill, { width: `${progress}%` }]} />
      </View>
      <Text style={styles.scoreHint}>Score = (hours × 10) + (events × 5) + (donations × 0.5)</Text>
    </View>
  );
};

export default function ImpactDashboardScreen() {
  const { user } = useAuth();
  const [impact, setImpact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchImpact = async () => {
    try {
      const res = await leaderboardService.getImpactDashboard();
      setImpact(res.data.impact);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchImpact(); }, []);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#97B3AE" style={{ marginTop: 40 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchImpact(); }} tintColor="#97B3AE" />}
      >
        {/* Hero */}
        <LinearGradient colors={['#2C3333', '#2E4057']} style={styles.hero}>
          <Text style={styles.heroGreeting}>Your Impact, {user?.fullName?.split(' ')[0]} 🌍</Text>
          <Text style={styles.heroSub}>Every action creates a ripple</Text>
        </LinearGradient>

        {/* Impact Score */}
        {impact && <ImpactScore score={impact.impactScore} />}

        {/* Stats row */}
        {impact && (
          <View style={styles.statsRow}>
            <StatCard icon="⏱" label="Hours" value={impact.totalHoursVolunteered} color="#97B3AE" gradient={['#D2E0D3', '#C8E6C9']} />
            <StatCard icon="🎪" label="Events" value={impact.totalEventsAttended} color="#F48FB1" gradient={['#F8BBD0', '#FCE4EC']} />
            <StatCard icon="🏅" label="Badges" value={impact.badgeCount} color="#CE93D8" gradient={['#E1BEE7', '#F3E5F5']} />
          </View>
        )}

        {/* Donations */}
        {impact && (
          <View style={styles.donationCard}>
            <Text style={styles.donationIcon}>💝</Text>
            <View>
              <Text style={styles.donationLabel}>Total Donated</Text>
              <Text style={styles.donationValue}>
                ₹{(impact.totalDonated || 0).toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
        )}

        {/* Charts */}
        {impact?.monthlyEvents?.length > 0 && (
          <SimpleBarChart
            data={impact.monthlyEvents.map((d) => ({ ...d, value: d.count }))}
            label="📅 Monthly Events Attended"
            color="#97B3AE"
          />
        )}

        {impact?.monthlyDonations?.length > 0 && (
          <SimpleBarChart
            data={impact.monthlyDonations.map((d) => ({ ...d, value: d.amount }))}
            label="💝 Monthly Donations (₹)"
            color="#F48FB1"
            valuePrefix="₹"
          />
        )}

        {impact?.categoryDistribution?.length > 0 && (
          <SimpleBarChart
            data={impact.categoryDistribution.map((d) => ({ ...d, value: d.count }))}
            label="🌈 Cause Breakdown"
            color="#CE93D8"
          />
        )}

        {/* Empty state */}
        {impact && impact.totalEventsAttended === 0 && impact.totalDonated === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🌱</Text>
            <Text style={styles.emptyTitle}>Your journey starts here</Text>
            <Text style={styles.emptySub}>Attend events and donate to see your impact grow!</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  scroll: { paddingBottom: 40 },
  hero: { paddingHorizontal: 20, paddingVertical: 28 },
  heroGreeting: { fontSize: 24, fontWeight: '800', color: '#FFFFFF', marginBottom: 4 },
  heroSub: { fontSize: 14, color: 'rgba(255,255,255,0.75)' },
  scoreCard: { margin: 16, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 6 },
  scoreTitle: { fontSize: 13, color: '#7A8C8A', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
  scoreRow: { flexDirection: 'row', alignItems: 'baseline', gap: 12, marginBottom: 12 },
  scoreValue: { fontSize: 40, fontWeight: '800', color: '#2C3333' },
  scoreLevel: { fontSize: 18, color: '#97B3AE', fontWeight: '600' },
  scoreTrack: { height: 8, backgroundColor: '#E8EDEC', borderRadius: 4, overflow: 'hidden' },
  scoreFill: { height: '100%', backgroundColor: '#97B3AE', borderRadius: 4 },
  scoreHint: { fontSize: 11, color: '#B0BEC5', marginTop: 8 },
  statsRow: { flexDirection: 'row', marginHorizontal: 16, gap: 10, marginBottom: 12 },
  statCard: { flex: 1, borderRadius: 16, padding: 14, alignItems: 'center' },
  statIcon: { fontSize: 24, marginBottom: 6 },
  statValue: { fontSize: 22, fontWeight: '800', color: '#2C3333' },
  statLabel: { fontSize: 12, color: '#7A8C8A', marginTop: 2 },
  donationCard: { flexDirection: 'row', alignItems: 'center', gap: 14, marginHorizontal: 16, marginBottom: 12, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  donationIcon: { fontSize: 36 },
  donationLabel: { fontSize: 13, color: '#7A8C8A', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  donationValue: { fontSize: 28, fontWeight: '800', color: '#2C3333' },
  chartContainer: { marginHorizontal: 16, marginBottom: 16, backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4 },
  chartTitle: { fontSize: 14, fontWeight: '700', color: '#2C3333', marginBottom: 16 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 120, gap: 8 },
  barCol: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barValue: { fontSize: 10, color: '#7A8C8A', marginBottom: 4, textAlign: 'center' },
  barTrack: { width: '100%', height: 80, justifyContent: 'flex-end', backgroundColor: '#F5F5F3', borderRadius: 4, overflow: 'hidden' },
  barFill: { width: '100%', borderRadius: 4 },
  barLabel: { fontSize: 10, color: '#7A8C8A', marginTop: 4, textAlign: 'center' },
  empty: { marginHorizontal: 16, alignItems: 'center', paddingVertical: 40 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#2C3333', marginBottom: 8 },
  emptySub: { fontSize: 14, color: '#7A8C8A', textAlign: 'center', lineHeight: 20 },
});
