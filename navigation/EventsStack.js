// navigation/EventsStack.js
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import HomeScreen from "../screens/HomeScreen";
import EventDetailScreen from "../screens/EventDetailScreen";

const Stack = createNativeStackNavigator();

export default function EventsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="EventsHome" component={HomeScreen} options={{ title: "Événements" }} />
      <Stack.Screen name="EventDetail" component={EventDetailScreen} options={{ title: "Détails" }} />
    </Stack.Navigator>
  );
}
