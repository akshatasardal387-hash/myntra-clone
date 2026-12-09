
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

// Save logged-in user data
export const saveUserData = async (
  _id: string,
  name: string,
  email: string
) => {
  if (Platform.OS === "web") {
    localStorage.setItem("userid", _id);
    localStorage.setItem("userName", name);
    localStorage.setItem("userEmail", email);
    return;
  }

  await SecureStore.setItemAsync("userid", _id);
  await SecureStore.setItemAsync("userName", name);
  await SecureStore.setItemAsync("userEmail", email);
};

// Get logged-in user data
export const getUserData = async () => {
  if (Platform.OS === "web") {
    return {
      _id: localStorage.getItem("userid"),
      name: localStorage.getItem("userName"),
      email: localStorage.getItem("userEmail"),
    };
  }

  const _id = await SecureStore.getItemAsync("userid");
  const name = await SecureStore.getItemAsync("userName");
  const email = await SecureStore.getItemAsync("userEmail");

  return { _id, name, email };
};

// Generate and save unique guest session ID
export const getGuestSessionId = async (): Promise<string> => {
  if (Platform.OS === "web") {
    let sessionId = localStorage.getItem("guestSessionId");

    if (!sessionId) {
      sessionId = `guest-${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 10)}`;

      localStorage.setItem("guestSessionId", sessionId);
    }

    return sessionId;
  }

  let sessionId = await SecureStore.getItemAsync("guestSessionId");

  if (!sessionId) {
    sessionId = `guest-${Date.now()}-${Math.random()
      .toString(36)
      .substring(2, 10)}`;

    await SecureStore.setItemAsync("guestSessionId", sessionId);
  }

  return sessionId;
};

// Clear logged-in user data
// Guest session ID is intentionally preserved
export const clearUserData = async () => {
  if (Platform.OS === "web") {
    localStorage.removeItem("userid");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    return;
  }

  await SecureStore.deleteItemAsync("userid");
  await SecureStore.deleteItemAsync("userName");
  await SecureStore.deleteItemAsync("userEmail");
};
