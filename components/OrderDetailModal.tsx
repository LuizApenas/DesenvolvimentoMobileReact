import { FontAwesome, Ionicons } from "@expo/vector-icons";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { Order, OrderItemWithDetails, OrderStatus } from "../services/orderService";

// Tipos válidos para os ícones do FontAwesome
type FontAwesomeIcon = "check-circle" | "clock-o" | "refresh" | "circle-o" | "check";

interface OrderDetailModalProps {
  isVisible: boolean;
  onClose: () => void;
  order: Order | null;
  items: OrderItemWithDetails[];
  isLoading: boolean;
  onTogglePrepared: (orderId: string, isPrepared: boolean) => void;
  onCloseOrder: (orderId: string) => void;
}

const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isVisible,
  onClose,
  order,
  items,
  isLoading,
  onTogglePrepared,
  onCloseOrder,
}) => {
  // Função para formatar o valor em Reais
  const formatCurrency = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  // Função para formatar a data
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Renderiza um item do pedido
  const renderOrderItem = ({ item }: { item: OrderItemWithDetails }) => {
    const menuItem = item.menuItem;
    if (!menuItem) return null;

    const itemTotal = menuItem.price * item.quantity;

    return (
      <View style={styles.orderItemContainer}>
        <View style={styles.orderItemHeader}>
          <Text style={styles.orderItemName}>{menuItem.name}</Text>
          <Text style={styles.orderItemPrice}>{formatCurrency(menuItem.price)}</Text>
        </View>
        <View style={styles.orderItemDetails}>
          <Text style={styles.orderItemQuantity}>Quantidade: {item.quantity}</Text>
          <Text style={styles.orderItemTotal}>Total: {formatCurrency(itemTotal)}</Text>
        </View>
      </View>
    );
  };

  const getOrderStatusColor = (status?: OrderStatus) => {
    if (status === OrderStatus.CLOSED) return "#E74C3C";
    if (status === OrderStatus.PREPARED) return "#27AE60";
    if (status === OrderStatus.PREPARING) return "#F39C12";
    return "#777";
  };

  const getOrderStatusIcon = (status?: OrderStatus): FontAwesomeIcon => {
    if (status === OrderStatus.CLOSED) return "check-circle";
    if (status === OrderStatus.PREPARED) return "clock-o";
    if (status === OrderStatus.PREPARING) return "refresh";
    return "circle-o";
  };

  return (
    <Modal visible={isVisible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[
          styles.modalContainer,
          order?.status === OrderStatus.CLOSED && styles.closedOrderContainer
        ]}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Detalhes do Pedido</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#23395D" />
            </TouchableOpacity>
          </View>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#23395D" />
            </View>
          ) : !order ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>Pedido não encontrado</Text>
            </View>
          ) : (
            <ScrollView style={styles.modalContent}>
              {order.status === OrderStatus.CLOSED && (
                <View style={styles.closedBanner}>
                  <FontAwesome name="check-circle" size={20} color="#FFFFFF" />
                  <Text style={styles.closedBannerText}>Pedido Fechado</Text>
                </View>
              )}
              
              <View style={styles.orderInfoSection}>
                <Text style={styles.sectionTitle}>Informações</Text>
                <View style={styles.orderInfoRow}>
                  <Text style={styles.orderInfoLabel}>Mesa:</Text>
                  <Text style={styles.orderInfoValue}>{order.table}</Text>
                </View>
                <View style={styles.orderInfoRow}>
                  <Text style={styles.orderInfoLabel}>Cliente:</Text>
                  <Text style={styles.orderInfoValue}>{order.customerName}</Text>
                </View>
                <View style={styles.orderInfoRow}>
                  <Text style={styles.orderInfoLabel}>Horário:</Text>
                  <Text style={styles.orderInfoValue}>{formatDate(order.createdAt)}</Text>
                </View>
                <View style={styles.orderInfoRow}>
                  <Text style={styles.orderInfoLabel}>Total:</Text>
                  <Text style={styles.orderInfoValue}>{formatCurrency(order.totalPrice)}</Text>
                </View>
                <View style={styles.orderInfoRow}>
                  <Text style={styles.orderInfoLabel}>Status:</Text>
                  <View style={styles.statusDisplay}>
                    <FontAwesome 
                      name={getOrderStatusIcon(order.status)} 
                      size={14} 
                      color={getOrderStatusColor(order.status)}
                      style={styles.statusIcon} 
                    />
                    <Text style={[
                      styles.orderInfoValue, 
                      { color: getOrderStatusColor(order.status) }
                    ]}>
                      {order.status || (order.isPrepared ? OrderStatus.PREPARED : OrderStatus.PENDING)}
                    </Text>
                  </View>
                </View>
                <View style={styles.orderInfoRow}>
                  <Text style={styles.orderInfoLabel}>Preparado:</Text>
                  <Switch
                    trackColor={{ false: "#D3D3D3", true: "#BDE4A8" }}
                    thumbColor={order.isPrepared ? "#27AE60" : "#999"}
                    ios_backgroundColor="#D3D3D3"
                    onValueChange={(value) => onTogglePrepared(order.id, value)}
                    value={order.isPrepared}
                    disabled={order.status === OrderStatus.CLOSED}
                  />
                </View>
              </View>

              {order.details ? (
                <View style={styles.orderDetailsSection}>
                  <Text style={styles.sectionTitle}>Observações</Text>
                  <Text style={styles.orderDetailsText}>{order.details}</Text>
                </View>
              ) : null}

              <View style={styles.orderItemsSection}>
                <Text style={styles.sectionTitle}>Itens do Pedido</Text>
                <FlatList
                  data={items}
                  keyExtractor={(item) => item.id}
                  renderItem={renderOrderItem}
                  scrollEnabled={false}
                  ListEmptyComponent={<Text style={styles.emptyText}>Nenhum item encontrado</Text>}
                />
              </View>

              {order.status === OrderStatus.PREPARED && (
                <TouchableOpacity 
                  style={styles.closeOrderButton}
                  onPress={() => onCloseOrder(order.id)}
                >
                  <FontAwesome name="check" size={16} color="#FFFFFF" style={styles.buttonIcon} />
                  <Text style={styles.closeOrderButtonText}>Fechar Pedido</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    width: "90%",
    maxHeight: "80%",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
  },
  closeButton: {
    padding: 5,
  },
  modalContent: {
    padding: 16,
  },
  loadingContainer: {
    padding: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  errorContainer: {
    padding: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#E74C3C",
    fontFamily: "Inter_400Regular",
  },
  orderInfoSection: {
    marginBottom: 20,
  },
  orderDetailsSection: {
    marginBottom: 20,
  },
  orderItemsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
    marginBottom: 10,
  },
  orderInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  orderInfoLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#555",
  },
  orderInfoValue: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
  },
  orderDetailsText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#555",
    backgroundColor: "#F9F9F9",
    padding: 10,
    borderRadius: 8,
    minHeight: 60,
  },
  orderItemContainer: {
    backgroundColor: "#F9F9F9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  orderItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  orderItemName: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
    flex: 1,
  },
  orderItemPrice: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
  },
  orderItemDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  orderItemQuantity: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#555",
  },
  orderItemTotal: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: "#27AE60",
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#636E7E",
    paddingVertical: 8,
    textAlign: "center",
  },
  closedOrderContainer: {
    borderLeftWidth: 4,
    borderLeftColor: "#E74C3C",
  },
  closedBanner: {
    backgroundColor: "#E74C3C",
    padding: 12,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
    marginBottom: 16,
  },
  closedBannerText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    marginLeft: 8,
  },
  statusDisplay: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F8F8",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusIcon: {
    marginRight: 6,
  },
  buttonIcon: {
    marginRight: 8,
  },
  closeOrderButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 20,
    marginHorizontal: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
    flexDirection: "row",
  },
  closeOrderButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
});

export default OrderDetailModal;
