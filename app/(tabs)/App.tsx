import React, { useState } from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

const NewspaperSelectScreen = () => {
  const [selectedNewspaper, setSelectedNewspaper] = useState<string | null>(null);
  const router = useRouter();

  const handleSelectNewspaper = async (newspaper: string) => {
    setSelectedNewspaper(newspaper);
  };

  const handleNext = async () => {
    if (!selectedNewspaper) {
      Alert.alert('Please select a newspaper');
      return;
    }

    try {
      const userDetails = await AsyncStorage.getItem('userDetails');
      if (userDetails) {
        const updatedUserDetails = {
          ...JSON.parse(userDetails),
          selectedNewspaper,
        };
        await AsyncStorage.setItem('userDetails', JSON.stringify(updatedUserDetails));
      }
      router.push('/(tabs)/'); // After selecting the newspaper, go to home
    } catch (error) {
      Alert.alert('Error saving newspaper selection');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select a Newspaper</Text>
      <Button title="New York Times" onPress={() => handleSelectNewspaper('New York Times')} />
      <Button title="The Chicken biriyani" onPress={() => handleSelectNewspaper('The Guardian')} />
      <Button title="Next" onPress={handleNext} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    marginBottom: 20,
  },
});

export default NewspaperSelectScreen;
