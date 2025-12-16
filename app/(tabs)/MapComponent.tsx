import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, Alert, Button } from 'react-native';
import MapView, { Marker, UrlTile, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import axios from 'axios';

const MapComponent = () => {
  const router = useRouter();
  const [selectedNewspaper, setSelectedNewspaper] = useState<string | null>(null);
  const [currentLocation, setCurrentLocation] = useState({
    latitude: 37.7749,
    longitude: -122.4194,
    latitudeDelta: 0.0922,
    longitudeDelta: 0.0421,
  });
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [destinationMarker, setDestinationMarker] = useState({
    latitude: 37.7749, // Default marker position (San Francisco)
    longitude: -122.4194,
  });
  const [routeCoordinates, setRouteCoordinates] = useState([]); // State to store route coordinates

  const GOOGLE_MAPS_API_KEY = 'AlzaSy0lLn1BdWeiRwMkezGCJCygxGZTuHqu0je'; // Replace with your actual Google Maps API Key

  useEffect(() => {
    const getLocation = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to use this feature.');
        setLoadingLocation(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      });
      setDestinationMarker({
        latitude: location.coords.latitude + 0.01, // Just an offset from the current location
        longitude: location.coords.longitude + 0.01,
      });
      setLoadingLocation(false);
    };

    const fetchNewspaper = async () => {
      const newspaper = await AsyncStorage.getItem('selectedNewspaper');
      if (newspaper) {
        setSelectedNewspaper(newspaper);
      }
    };

    getLocation();
    fetchNewspaper();
  }, []);

  const fetchRoute = async (origin: { latitude: number, longitude: number }, destination: { latitude: number, longitude: number }) => {
    try {
        const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&key=${GOOGLE_MAPS_API_KEY}`;
        
        console.log("Fetching route from URL:", url); // Log the request URL

        const response = await axios.get(url);

        if (response.data.routes.length) {
            const points = decodePolyline(response.data.routes[0].overview_polyline.points);
            setRouteCoordinates(points);
        } else {
            Alert.alert('Error', 'No routes found.');
        }
    } catch (error) {
        Alert.alert('Error', 'Failed to get directions.');
        console.error('Error fetching directions:', error); // Log the error
    }
};

  // Polyline decoder function to convert encoded polyline to coordinates
  const decodePolyline = (t: string) => {
    let points = [];
    let index = 0, len = t.length;
    let lat = 0, lng = 0;

    while (index < len) {
      let b, shift = 0, result = 0;
      do {
        b = t.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlat = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lat += dlat;

      shift = 0;
      result = 0;
      do {
        b = t.charCodeAt(index++) - 63;
        result |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20);
      let dlng = ((result & 1) ? ~(result >> 1) : (result >> 1));
      lng += dlng;

      points.push({
        latitude: lat / 1e5,
        longitude: lng / 1e5
      });
    }
    return points;
  };

  const handleDestinationMarkerDragEnd = (e: any) => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setDestinationMarker({ latitude, longitude });

    // Fetch route between the current location and the new destination
    fetchRoute(currentLocation, { latitude, longitude });
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('loggedInUser');
      Alert.alert('Logout', 'You have logged out');
      router.push('/login'); // Redirect to the login page
    } catch (error) {
      Alert.alert('Error', 'Failed to log out.');
    }
  };

  if (loadingLocation) {
    return (
      <View style={styles.container}>
        <Text>Loading Map...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={currentLocation}
        showsUserLocation={true}
        followsUserLocation={true}
      >
        <UrlTile
          urlTemplate="http://c.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          flipY={false}
        />

        {/* Origin Marker (Current Location) */}
        <Marker
          coordinate={currentLocation}
          draggable
          title="Origin"
          description="Your current location"
        />

        {/* Destination Marker */}
        <Marker
          coordinate={destinationMarker}
          draggable
          onDragEnd={handleDestinationMarkerDragEnd}
          title="Destination"
          description="Drag to set destination"
        />

        {/* Route Polyline */}
        {routeCoordinates.length > 0 && (
          <Polyline
            coordinates={routeCoordinates}
            strokeWidth={5}
            strokeColor="blue"
          />
        )}
      </MapView>

      {/* Selected Newspaper Text */}
      <View style={styles.newspaperSelectedContainer}>
        <Text style={styles.newspaperText}>Selected Newspaper: {selectedNewspaper || "Not selected"}</Text>
      </View>

      {/* Logout Button */}
      <View style={styles.logoutButtonContainer}>
        <Button title="Logout" onPress={handleLogout} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject, // Ensures map covers the whole screen
  },
  newspaperSelectedContainer: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  newspaperText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  logoutButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    padding: 10,
    borderRadius: 5,
  },
});

export default MapComponent;
