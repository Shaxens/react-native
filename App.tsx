import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { HomeScreen } from "./src/screens/HomeScreen";
import { AddObstacleScreen } from "./src/screens/AddObstacleScreen";

export type RootStackParamList = {
  Home: undefined;
  AddObstacle: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="AddObstacle" component={AddObstacleScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
