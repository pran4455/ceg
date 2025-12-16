import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill out both fields');
      return;
    }

    try {
      const userDetailsString = await AsyncStorage.getItem(`user_${email}`);
      if (userDetailsString) {
        const userDetails = JSON.parse(userDetailsString);
        if (userDetails.password === password) {
          await AsyncStorage.setItem('loggedInUser', JSON.stringify(userDetails));

          Alert.alert('Success', 'Login successful');
          router.push('/(tabs)/NewspaperSelectScreen');
        } else {
          Alert.alert('Error', 'Incorrect password');
        }
      } else {
        Alert.alert('Error', 'No account found with that email');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to log in');
    }
  };

  return (
    <ImageBackground source={require('../assets/images/VR.jpg')} style={styles.background}>
      <View style={styles.container}>
        <Text style={styles.title}>Login</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <Button title="Login" onPress={handleLogin} />
        <View style={styles.signupButton}>
          <Button title="Sign up" onPress={() => router.push('/signup')} />
        </View>
      </View>
    </ImageBackground>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  background: {
    flex: 1,
    resizeMode: 'cover',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.8)', // Adding slight transparency for better readability
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  signupButton: {
    marginTop: 20,
  },
});
