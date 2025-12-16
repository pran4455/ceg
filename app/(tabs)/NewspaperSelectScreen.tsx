import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Button, StyleSheet, Alert, ImageBackground } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

const newspapers = [
  'New York Times', 'The Guardian', 'Washington Post', 'Wall Street Journal', 'BBC News',
  'Al Jazeera', 'The Times', 'The Telegraph', 'Le Monde', 'El País',
  'The Hindu', 'The Globe and Mail', 'Sydney Morning Herald', 'Japan Times', 'La Repubblica',
  'Der Spiegel', 'South China Morning Post', 'The Independent', 'Financial Times', 'Daily Mail',
];

const NewspaperSelectScreen = () => {
  const [selectedNewspaper, setSelectedNewspaper] = useState<string | null>(null);
  const router = useRouter();

  const handleSelectNewspaper = (newspaper: string) => {
    setSelectedNewspaper(newspaper);
  };

  const handleNext = async () => {
    if (!selectedNewspaper) {
      Alert.alert('Please select a newspaper');
      return;
    }

    try {
      const userDetailsString = await AsyncStorage.getItem('loggedInUser');
      if (userDetailsString) {
        const userDetails = JSON.parse(userDetailsString);
        const updatedUserDetails = {
          ...userDetails,
          selectedNewspaper,
        };
        await AsyncStorage.setItem(`user_${userDetails.email}`, JSON.stringify(updatedUserDetails));
        await AsyncStorage.setItem('loggedInUser', JSON.stringify(updatedUserDetails)); // Track the logged-in user
        await AsyncStorage.setItem('selectedNewspaper', selectedNewspaper);
        router.push('/(tabs)/MapComponent'); // Redirect to the map
      } else {
        Alert.alert(
          'Not Logged In',
          'You are not logged in, please log in',
          [{ text: 'OK', onPress: () => router.push('/login') }]
        );
      }
    } catch (error) {
      Alert.alert('Error saving newspaper selection');
    }
  };

  return (
    <ImageBackground source={require('../../assets/images/newspaperselectscreen.jpg')} style={styles.background}>
      <View style={styles.container}>
        <Text style={styles.title}>Select a Newspaper</Text>
        <FlatList
          data={newspapers}
          keyExtractor={(item) => item}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.newspaperItem,
                selectedNewspaper === item && styles.selectedItem,
              ]}
              onPress={() => handleSelectNewspaper(item)}
            >
              <Text style={styles.newspaperText}>{item}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ paddingBottom: 100 }} // Adds padding to avoid button overlap
        />
        <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
          <Text style={styles.nextButtonText}>Next</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  newspaperItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderColor: '#ccc',
  },
  selectedItem: {
    backgroundColor: '#d3d3d3',
  },
  newspaperText: {
    fontSize: 16,
  },
  nextButton: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: '#007bff',
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default NewspaperSelectScreen;
