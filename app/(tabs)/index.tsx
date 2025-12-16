import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Button, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import MapComponent from './MapComponent'; // Ensure this points to your MapComponent

type LocationType = {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
};

type UserDetails = {
  email: string;
  selectedNewspaper?: string;  // Added field for newspaper selection
};

const HomeScreen = () => {
  const [currentLocation, setCurrentLocation] = useState<LocationType | null>(null);
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [loggedIn, setLoggedIn] = useState<boolean>(false); // New state for logged in status
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        // Check for stored user details
        const storedUserDetails = await AsyncStorage.getItem('userDetails');
        if (!storedUserDetails) {
          router.push('/login');  // Redirect to login if no user is stored
          return;
        }

        const parsedUserDetails = JSON.parse(storedUserDetails);
        setUserDetails(parsedUserDetails);
        setLoggedIn(true); // Set loggedIn to true after verifying user data

        // Redirect to NewspaperSelectScreen if no newspaper is selected
        console.log('Currently before newspaper selection');
        console.log(parsedUserDetails);
        try {
          if (parsedUserDetails && !parsedUserDetails.selectedNewspaper) {
            console.log('Redirecting to NewspaperSelectScreen');
            router.push('/(tabs)/NewspaperSelectScreen');
            console.log('Redirecting to NewspaperSelectScreen2');
            return;
          }
        } catch (error) {
          console.error('Redirection error:', error);
        }

        // Request location permission
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission to access location was denied');
          return;
        }

        // Get the current location
        const location = await Location.getCurrentPositionAsync({});
        setCurrentLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
      } catch (error) {
        if (error instanceof Error) {
          Alert.alert('Error', error.message);
        } else {
          Alert.alert('Error', 'An unknown error occurred');
        }
      }
    })();
  }, [router]);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('userDetails');
    setLoggedIn(false); // Set loggedIn to false upon logout
    router.push('/login');
  };

  if (!currentLocation) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading your location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome, {userDetails?.email}</Text>
      <Button title="Logout" onPress={handleLogout} />
      {/* Pass currentLocation only to MapComponent */}
      <MapComponent currentLocation={currentLocation} />
    </View>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
});

export default HomeScreen;
