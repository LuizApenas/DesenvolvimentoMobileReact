import { FontAwesome } from '@expo/vector-icons';
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Order, OrderStatus } from "../services/orderService";

// Tipos válidos para os ícones do FontAwesome
type FontAwesomeIcon = "check-circle" | "clock-o" | "hourglass-half";

interface OrderCardProps {
  order: Order;
  onPress: (orderId: string) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, onPress }) => {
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
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Obter cor e texto do status
  const getStatusInfo = () => {
    if (order.status === OrderStatus.CLOSED) {
      return {
        color: "#E74C3C",
        text: "Fechado",
        icon: "check-circle" as FontAwesomeIcon
      };
    } else if (order.isPrepared || order.status === OrderStatus.PREPARED) {
      return {
        color: "#27AE60",
        text: "Preparado",
        icon: "clock-o" as FontAwesomeIcon
      };
    } else {
      return {
        color: "#E67E22",
        text: order.status || "Pendente",
        icon: "hourglass-half" as FontAwesomeIcon
      };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <TouchableOpacity 
      style={[
        styles.container, 
        order.status === OrderStatus.CLOSED && styles.closedOrderContainer
      ]} 
      onPress={() => onPress(order.id)} 
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.tableContainer}>
          <Text style={styles.tableLabel}>Mesa</Text>
          <Text style={styles.tableNumber}>{order.table}</Text>
        </View>
        <View style={styles.statusContainer}>
          <FontAwesome name={statusInfo.icon} size={14} color={statusInfo.color} style={styles.statusIcon} />
          <Text style={[styles.statusText, { color: statusInfo.color }]}>
            {statusInfo.text}
          </Text>
        </View>
      </View>

      <View style={styles.customerInfo}>
        <Text style={styles.customerName}>{order.customerName}</Text>
        <Text style={styles.orderDate}>{formatDate(order.createdAt)}</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.totalLabel}>Total:</Text>
        <Text style={styles.totalValue}>{formatCurrency(order.totalPrice)}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    marginBottom: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  closedOrderContainer: {
    opacity: 0.85,
    borderLeftWidth: 4,
    borderLeftColor: "#E74C3C",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  tableContainer: {
    flexDirection: "column",
  },
  tableLabel: {
    fontSize: 12,
    color: "#777",
    fontFamily: "Inter_400Regular",
    marginBottom: 2,
  },
  tableNumber: {
    fontSize: 18,
    color: "#23395D",
    fontFamily: "Inter_700Bold",
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#F8F8F8",
    borderRadius: 12,
  },
  statusIcon: {
    marginRight: 5,
  },
  statusText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
    color: "#555",
  },
  customerInfo: {
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    paddingBottom: 10,
    marginBottom: 10,
  },
  customerName: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#23395D",
    marginBottom: 5,
  },
  orderDate: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: "#777",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#555",
  },
  totalValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#27AE60",
  },
});

export default OrderCard;
