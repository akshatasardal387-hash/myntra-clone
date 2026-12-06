
import { useAuth } from "@/context/AuthContext";
import axios from "axios";
import { useRouter } from "expo-router";
import { CreditCard, MapPin, Truck } from "lucide-react-native";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

export default function Checkout() {
  const [loading, setLoading] = useState(false);

  const [fullName, setFullName] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("India");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "">("");

  const router = useRouter();
  const { user } = useAuth();

  const handlePlaceOrder = async () => {
    setMessage("");
    setMessageType("");

    if (!user) {
      router.push("/login");
      return;
    }

    if (
      !fullName.trim() ||
      !addressLine1.trim() ||
      !city.trim() ||
      !state.trim() ||
      !postalCode.trim()
    ) {
      setMessage("Please fill all required address fields.");
      setMessageType("error");
      return;
    }

    const shippingAddress = [
      fullName,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
    ]
      .filter((value) => value.trim())
      .join(", ");

    try {
      setLoading(true);

      const response = await axios.post(
       `https://myntra-clone-z6o1.onrender.com/Order/create/${user._id}`,
        {
          shippingAddress,
          paymentMethod: "Cash on Delivery",
        }
      );

      setMessage(
        response.data.message || "Order placed successfully!"
      );
      setMessageType("success");

    } catch (error) {
      console.log("Place order error:", error);

      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.message || error.message
        : "Something went wrong";

      setMessage(errorMessage);
      setMessageType("error");

    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Checkout</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Shipping Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <MapPin size={24} color="#ff3f6c" />
            <Text style={styles.sectionTitle}>Shipping Address</Text>
          </View>

          <View style={styles.form}>
            <TextInput
              style={styles.input}
              placeholder="Full Name"
              value={fullName}
              onChangeText={setFullName}
            />

            <TextInput
              style={styles.input}
              placeholder="Address Line 1"
              value={addressLine1}
              onChangeText={setAddressLine1}
            />

            <TextInput
              style={styles.input}
              placeholder="Address Line 2 (Optional)"
              value={addressLine2}
              onChangeText={setAddressLine2}
            />

            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="City"
                value={city}
                onChangeText={setCity}
              />

              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="State"
                value={state}
                onChangeText={setState}
              />
            </View>

            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Postal Code"
                value={postalCode}
                onChangeText={setPostalCode}
                keyboardType="numeric"
              />

              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="Country"
                value={country}
                onChangeText={setCountry}
              />
            </View>
          </View>
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <CreditCard size={24} color="#ff3f6c" />
            <Text style={styles.sectionTitle}>Payment Method</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.paymentText}>
              Cash on Delivery (COD)
            </Text>

            <Text style={styles.note}>
              Pay when your order is delivered.
            </Text>
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Truck size={24} color="#ff3f6c" />
            <Text style={styles.sectionTitle}>Order Summary</Text>
          </View>

          <View style={styles.summary}>
            <Text style={styles.note}>
              Your order total will be calculated from your bag items by the backend.
            </Text>

            <View style={[styles.summaryRow, styles.total]}>
              <Text style={styles.totalLabel}>Total</Text>

              <Text style={styles.totalValue}>
                Calculated at order placement
              </Text>
            </View>
          </View>
        </View>

        {message !== "" && (
          <View
            style={[
              styles.messageBox,
              messageType === "success"
                ? styles.successMessage
                : styles.errorMessage,
            ]}
          >
            <Text style={styles.messageText}>{message}</Text>

            {messageType === "success" && (
              <TouchableOpacity
                onPress={() => router.push("/orders")}
                style={styles.ordersButton}
              >
                <Text style={styles.ordersButtonText}>
                  VIEW MY ORDERS
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.placeOrderButton,
            loading && styles.disabledButton,
          ]}
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.placeOrderButtonText}>
              PLACE ORDER
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    padding: 15,
    paddingTop: 50,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  content: {
    flex: 1,
    padding: 15,
  },
  section: {
    marginBottom: 20,
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3e3e3e",
    marginLeft: 10,
  },
  form: {
    gap: 10,
  },
  input: {
    backgroundColor: "#f5f5f5",
    padding: 15,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: 10,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  halfInput: {
    width: "48%",
  },
  summary: {
    gap: 10,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
  },
  note: {
    fontSize: 14,
    color: "#666",
    lineHeight: 21,
  },
  paymentText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#3e3e3e",
  },
  total: {
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    marginTop: 10,
    paddingTop: 10,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  totalValue: {
    fontSize: 14,
    color: "#ff3f6c",
  },
  messageBox: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  successMessage: {
    backgroundColor: "#e8f5e9",
  },
  errorMessage: {
    backgroundColor: "#ffebee",
  },
  messageText: {
    fontSize: 15,
    color: "#333",
  },
  ordersButton: {
    marginTop: 12,
    backgroundColor: "#ff3f6c",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  ordersButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  footer: {
    padding: 15,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  placeOrderButton: {
    backgroundColor: "#ff3f6c",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  disabledButton: {
    opacity: 0.6,
  },
  placeOrderButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
});
