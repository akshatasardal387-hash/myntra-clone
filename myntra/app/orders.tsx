
import { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import {
  Package,
  ChevronRight,
  MapPin,
  Truck,
  CreditCard,
} from "lucide-react-native";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";

export default function Orders() {
  const router = useRouter();

  const { user } = useAuth();

  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [orders, setOrder] = useState<any[]>([]);

  // Fetch user's orders
  useEffect(() => {
    let isMounted = true;

    const fetchOrders = async () => {
      if (!user?._id) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        const response = await axios.get(
          `https://myntra-clone-z6o1.onrender.com/Order/user/${user._id}`
        );

        if (isMounted) {
          setOrder(response.data);
        }
      } catch (error) {
        console.log("Fetch orders error:", error);

        if (isMounted) {
          setOrder([]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [user?._id]);

  // Expand or hide order details
  const toggleOrderDetails = (orderId: string) => {
    setExpandedOrder(
      expandedOrder === orderId ? null : orderId
    );
  };

  // Loading screen
  if (isLoading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#ff3f6c" />
      </View>
    );
  }

  // User not logged in
  if (!user) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Please Login</Text>
        <TouchableOpacity
          style={styles.shopButton}
          onPress={() => router.push("/login")}
        >
          <Text style={styles.shopButtonText}>LOGIN</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // No orders found
  if (orders.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Package size={55} color="#ff3f6c" />

        <Text style={styles.emptyTitle}>No Orders Found</Text>

        <Text style={styles.emptyText}>
          You have not placed any orders yet.
        </Text>

        <TouchableOpacity
          style={styles.shopButton}
          onPress={() => router.push("/")}
        >
          <Text style={styles.shopButtonText}>CONTINUE SHOPPING</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Orders</Text>
      </View>

      <ScrollView style={styles.content}>
        {orders.map((order: any) => (
          <View key={order._id} style={styles.orderCard}>
            {/* Order Header */}
            <TouchableOpacity
              style={styles.orderHeader}
              onPress={() => toggleOrderDetails(order._id)}
            >
              <View>
                <Text style={styles.orderId}>
                  Order #{order._id}
                </Text>

                <Text style={styles.orderDate}>
                  {order.date
                    ? new Date(order.date).toLocaleDateString()
                    : ""}
                </Text>
              </View>

              <View style={styles.statusContainer}>
                <Package size={16} color="#00b852" />
                <Text style={styles.orderStatus}>
                  {order.status}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Order Items */}
            <View style={styles.itemsContainer}>
              {order.items?.map((item: any, index: number) => (
                <View
                  key={item._id || index}
                  style={styles.orderItem}
                >
                  <Image
                    source={{
                      uri: item.productId?.images?.[0],
                    }}
                    style={styles.itemImage}
                  />

                  <View style={styles.itemInfo}>
                    <Text style={styles.brandName}>
                      {item.productId?.brand}
                    </Text>

                    <Text style={styles.itemName}>
                      {item.productId?.name}
                    </Text>

                    <Text style={styles.itemSize}>
                      Size: {item.size}
                    </Text>

                    <Text style={styles.itemPrice}>
                      ₹{item.price} × {item.quantity}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Expanded Order Details */}
            {expandedOrder === order._id && (
              <View style={styles.orderDetails}>
                {/* Shipping Address */}
                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <MapPin size={20} color="#3e3e3e" />

                    <Text style={styles.detailTitle}>
                      Shipping Address
                    </Text>
                  </View>

                  <Text style={styles.detailText}>
                    {order.shippingAddress}
                  </Text>
                </View>

                {/* Payment Method */}
                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <CreditCard size={20} color="#3e3e3e" />

                    <Text style={styles.detailTitle}>
                      Payment Method
                    </Text>
                  </View>

                  <Text style={styles.detailText}>
                    {order.paymentMethod}
                  </Text>
                </View>

                {/* Tracking Information */}
                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <Truck size={20} color="#3e3e3e" />

                    <Text style={styles.detailTitle}>
                      Tracking Information
                    </Text>
                  </View>

                  {order.tracking ? (
                    <>
                      <View style={styles.trackingInfo}>
                        <Text style={styles.trackingNumber}>
                          Tracking Number: {order.tracking.number}
                        </Text>

                        <Text style={styles.trackingCarrier}>
                          Carrier: {order.tracking.carrier}
                        </Text>

                        <Text style={styles.trackingCarrier}>
                          Current Location: {order.tracking.currentLocation}
                        </Text>
                      </View>

                      <View style={styles.timeline}>
                        {order.tracking.timeline?.map(
                          (event: any, index: number) => (
                            <View
                              key={index}
                              style={styles.timelineEvent}
                            >
                              <View style={styles.timelinePoint} />

                              <View style={styles.timelineContent}>
                                <Text style={styles.timelineStatus}>
                                  {event.status}
                                </Text>

                                <Text style={styles.timelineLocation}>
                                  {event.location}
                                </Text>

                                <Text style={styles.timelineTimestamp}>
                                  {event.timestamp
                                    ? new Date(
                                        event.timestamp
                                      ).toLocaleString()
                                    : ""}
                                </Text>
                              </View>

                              {index !==
                                order.tracking.timeline.length - 1 && (
                                <View style={styles.timelineLine} />
                              )}
                            </View>
                          )
                        )}
                      </View>
                    </>
                  ) : (
                    <Text style={styles.detailText}>
                      Tracking information not available.
                    </Text>
                  )}
                </View>
              </View>
            )}

            {/* Order Footer */}
            <View style={styles.orderFooter}>
              <View style={styles.totalContainer}>
                <Text style={styles.totalLabel}>Order Total</Text>

                <Text style={styles.totalAmount}>
                  ₹{order.total}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.detailsButton}
                onPress={() => toggleOrderDetails(order._id)}
              >
                <Text style={styles.detailsButtonText}>
                  {expandedOrder === order._id
                    ? "Hide Details"
                    : "View Details"}
                </Text>

                <ChevronRight size={20} color="#ff3f6c" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#3e3e3e",
    marginTop: 15,
  },
  emptyText: {
    fontSize: 14,
    color: "#666",
    marginTop: 8,
    textAlign: "center",
  },
  shopButton: {
    backgroundColor: "#ff3f6c",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
  },
  shopButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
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
  orderCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    overflow: "hidden",
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  orderId: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  orderDate: {
    fontSize: 14,
    color: "#666",
    marginTop: 2,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e6f4ea",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  orderStatus: {
    fontSize: 14,
    color: "#00b852",
    marginLeft: 5,
  },
  itemsContainer: {
    padding: 15,
  },
  orderItem: {
    flexDirection: "row",
    marginBottom: 15,
  },
  itemImage: {
    width: 80,
    height: 100,
    borderRadius: 5,
    backgroundColor: "#f5f5f5",
  },
  itemInfo: {
    flex: 1,
    marginLeft: 15,
  },
  brandName: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  itemName: {
    fontSize: 16,
    color: "#3e3e3e",
    marginBottom: 2,
  },
  itemSize: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  orderDetails: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  detailSection: {
    marginBottom: 20,
  },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#3e3e3e",
    marginLeft: 10,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  trackingInfo: {
    marginBottom: 15,
  },
  trackingNumber: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  trackingCarrier: {
    fontSize: 14,
    color: "#666",
    marginBottom: 5,
  },
  timeline: {
    marginTop: 15,
  },
  timelineEvent: {
    flexDirection: "row",
    marginBottom: 20,
    position: "relative",
  },
  timelinePoint: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#ff3f6c",
    marginTop: 5,
  },
  timelineLine: {
    position: "absolute",
    left: 5,
    top: 17,
    width: 2,
    height: "100%",
    backgroundColor: "#f0f0f0",
  },
  timelineContent: {
    marginLeft: 15,
    flex: 1,
  },
  timelineStatus: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#3e3e3e",
    marginBottom: 2,
  },
  timelineLocation: {
    fontSize: 14,
    color: "#666",
    marginBottom: 2,
  },
  timelineTimestamp: {
    fontSize: 12,
    color: "#999",
  },
  orderFooter: {
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 16,
    color: "#666",
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#3e3e3e",
  },
  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  detailsButtonText: {
    fontSize: 16,
    color: "#ff3f6c",
    marginRight: 5,
  },
});
