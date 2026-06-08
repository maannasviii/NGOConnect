import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import api from '../services/api';


const CATEGORIES = ['Environment', 'Social', 'Cleanliness', 'Awareness', 'Donation'];

export default function NGOCreateEventScreen({ navigation }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    shortDescription: '',
    category: 'Environment',
    date: '',
    time: '',
    locationName: '',
    capacity: '',
  });
  const [loading, setLoading] = useState(false);
  const [imageUri, setImageUri] = useState(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleCreate = async () => {
    if (!formData.title || !formData.description || !formData.date || !formData.category) {
      return Alert.alert('Missing Fields', 'Please fill in all required fields (Title, Description, Category, Date).');
    }

    setLoading(true);
    try {
      let lat = 12.9779;
      let lng = 77.5952;
      
      let locationFound = false;

      // First try to geocode the location name they typed
      if (formData.locationName) {
        try {
          const geocode = await Location.geocodeAsync(formData.locationName);
          if (geocode.length > 0) {
            lat = geocode[0].latitude;
            lng = geocode[0].longitude;
            locationFound = true;
          }
        } catch (e) {
          console.log('Geocoding failed, falling back to GPS');
        }
      }

      // If geocoding failed, fallback to GPS
      if (!locationFound) {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          lat = loc.coords.latitude;
          lng = loc.coords.longitude;
        }
      }
      
      // Slightly jitter coords so multiple events don't perfectly overlap
      lat += (Math.random() * 0.002 - 0.001);
      lng += (Math.random() * 0.002 - 0.001);

      const payload = {
        title: formData.title,
        description: formData.description,
        shortDescription: formData.shortDescription,
        category: formData.category,
        date: new Date(formData.date).toISOString(),
        time: formData.time,
        location: { 
          name: formData.locationName,
          coordinates: { lat, lng }
        },
        capacity: Number(formData.capacity) || 50,
      };

      if (imageUri) {
        const formDataPayload = new FormData();
        Object.keys(payload).forEach(key => {
          if (key === 'location') {
            formDataPayload.append(key, JSON.stringify(payload[key]));
          } else {
            formDataPayload.append(key, payload[key]);
          }
        });
        
        const filename = imageUri.split('/').pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : `image`;
        formDataPayload.append('image', { uri: imageUri, name: filename, type });

        await api.post('/ngo/events', formDataPayload, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/ngo/events', payload);
      }
      Alert.alert('Success', 'Event created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Failed to create event. Please make sure Date is YYYY-MM-DD format.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.headerTitle}>Create New Event</Text>
        <Text style={styles.headerSub}>Fill in the details to publish a new event for volunteers.</Text>

        <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.previewImage} />
          ) : (
            <Text style={styles.imagePickerText}>+ Add Event Cover Image</Text>
          )}
        </TouchableOpacity>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Event Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Beach Cleanup Drive"
            value={formData.title}
            onChangeText={(t) => setFormData({ ...formData, title: t })}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Short Description</Text>
          <TextInput
            style={styles.input}
            placeholder="Brief summary of the event"
            value={formData.shortDescription}
            onChangeText={(t) => setFormData({ ...formData, shortDescription: t })}
            maxLength={150}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Full Description *</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Detailed description..."
            value={formData.description}
            onChangeText={(t) => setFormData({ ...formData, description: t })}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Category *</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
            {CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[styles.catBtn, formData.category === cat && styles.catBtnActive]}
                onPress={() => setFormData({ ...formData, category: cat })}
              >
                <Text style={[styles.catBtnText, formData.category === cat && styles.catBtnTextActive]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <View style={styles.formRow}>
          <View style={[styles.formGroup, { flex: 1 }]}>
            <Text style={styles.label}>Date (YYYY-MM-DD) *</Text>
            <TextInput
              style={styles.input}
              placeholder="2026-06-15"
              value={formData.date}
              onChangeText={(t) => setFormData({ ...formData, date: t })}
            />
          </View>
          <View style={{ width: 12 }} />
          <View style={[styles.formGroup, { flex: 1 }]}>
            <Text style={styles.label}>Time</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 10:00 AM"
              value={formData.time}
              onChangeText={(t) => setFormData({ ...formData, time: t })}
            />
          </View>
        </View>

        <View style={styles.formRow}>
          <View style={[styles.formGroup, { flex: 2 }]}>
            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Central Park"
              value={formData.locationName}
              onChangeText={(t) => setFormData({ ...formData, locationName: t })}
            />
          </View>
          <View style={{ width: 12 }} />
          <View style={[styles.formGroup, { flex: 1 }]}>
            <Text style={styles.label}>Capacity</Text>
            <TextInput
              style={styles.input}
              placeholder="50"
              keyboardType="number-pad"
              value={formData.capacity}
              onChangeText={(t) => setFormData({ ...formData, capacity: t })}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
          onPress={handleCreate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>Publish Event</Text>
          )}
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAF8' },
  scroll: { padding: 24 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#2C3333', marginBottom: 4 },
  headerSub: { fontSize: 14, color: '#7A8C8A', marginBottom: 24 },
  formGroup: { marginBottom: 16 },
  formRow: { flexDirection: 'row' },
  label: { fontSize: 13, fontWeight: '600', color: '#2C3333', marginBottom: 8 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EDEC', borderRadius: 12, padding: 14, fontSize: 14, color: '#2C3333' },
  textArea: { minHeight: 100 },
  imagePicker: { height: 160, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EDEC', borderStyle: 'dashed', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 20, overflow: 'hidden' },
  imagePickerText: { color: '#7A8C8A', fontWeight: '600' },
  previewImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  categoryRow: { gap: 8 },
  catBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E8EDEC' },
  catBtnActive: { backgroundColor: '#97B3AE', borderColor: '#97B3AE' },
  catBtnText: { fontSize: 13, color: '#7A8C8A', fontWeight: '500' },
  catBtnTextActive: { color: '#FFFFFF', fontWeight: '600' },
  submitBtn: { backgroundColor: '#97B3AE', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 16 },
  submitBtnDisabled: { opacity: 0.7 },
  submitBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
