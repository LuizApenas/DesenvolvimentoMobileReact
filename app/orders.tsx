import { AntDesign } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, FlatList, StyleSheet, Switch, Text, TouchableOpacity, View } from "react-native";

// Componentes
import AddOrderModal from "../components/AddOrderModal";
import OrderCard from "../components/OrderCard";
import OrderDetailModal from "../components/OrderDetailModal";

// Serviços e modelos
import {
  CreateOrderData,
  Order,
  OrderItemWithDetails,
  OrderStatus,
  createOrder,
  getAllOrders,
  getOrderWithDetails,
  updateOrderPreparedStatus,
  updateOrderStatus,
} from "../services/orderService";

export default function OrdersScreen() {
  // Estados
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [hideClosedOrders, setHideClosedOrders] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [isDetailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItemWithDetails[]>([]);
  const [isDetailLoading, setDetailLoading] = useState(false);

  // Carregar pedidos quando a tela receber foco
  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [])
  );

  // Filtrar pedidos quando a lista ou o filtro mudar
  useEffect(() => {
    filterOrders();
  }, [orders, hideClosedOrders]);

  // Função para carregar todos os pedidos
  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const loadedOrders = await getAllOrders();
      // Ordenar pedidos por data (mais recentes primeiro)
      loadedOrders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setOrders(loadedOrders);
    } catch (error) {
      console.error("Erro ao carregar pedidos:", error);
      Alert.alert("Erro", "Não foi possível carregar os pedidos.");
    } finally {
      setIsLoading(false);
    }
  };

  // Função para filtrar pedidos conforme configuração
  const filterOrders = () => {
    if (hideClosedOrders) {
      setFilteredOrders(orders.filter(order => order.status !== OrderStatus.CLOSED));
    } else {
      setFilteredOrders(orders);
    }
  };

  // Toggle para ocultar/mostrar pedidos fechados
  const toggleHideClosedOrders = (value: boolean) => {
    setHideClosedOrders(value);
  };

  // Função para abrir o modal de detalhes de um pedido
  const handleOpenOrderDetails = async (orderId: string) => {
    setSelectedOrderId(orderId);
    setDetailLoading(true);
    setDetailModalVisible(true);

    try {
      const { order, items } = await getOrderWithDetails(orderId);
      setSelectedOrder(order);
      setOrderItems(items);
    } catch (error) {
      console.error("Erro ao carregar detalhes do pedido:", error);
      Alert.alert("Erro", "Não foi possível carregar os detalhes do pedido.");
    } finally {
      setDetailLoading(false);
    }
  };

  // Função para fechar o modal de detalhes
  const handleCloseDetailModal = () => {
    setDetailModalVisible(false);
    setSelectedOrderId(null);
    setSelectedOrder(null);
    setOrderItems([]);
  };

  // Função para alternar o status de preparo de um pedido
  const handleTogglePreparedStatus = async (orderId: string, isPrepared: boolean) => {
    try {
      const success = await updateOrderPreparedStatus(orderId, isPrepared);

      if (success) {
        // Atualizar o pedido selecionado no estado
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder({
            ...selectedOrder,
            isPrepared,
            status: isPrepared ? OrderStatus.PREPARED : OrderStatus.PREPARING,
          });
        }

        // Atualizar a lista de pedidos
        const updatedOrders = orders.map((order) => 
          order.id === orderId 
            ? { 
                ...order, 
                isPrepared,
                status: isPrepared ? OrderStatus.PREPARED : OrderStatus.PREPARING,
              } 
            : order
        );
        setOrders(updatedOrders);
      }
    } catch (error) {
      console.error("Erro ao atualizar status do pedido:", error);
      Alert.alert("Erro", "Não foi possível atualizar o status do pedido.");
    }
  };

  // Função para salvar um novo pedido
  const handleSaveOrder = async (orderData: CreateOrderData) => {
    try {
      const result = await createOrder(orderData);

      if (result.success) {
        // Recarregar lista de pedidos
        await loadOrders();
      } else {
        Alert.alert("Erro", "Não foi possível criar o pedido. Tente novamente.");
      }
    } catch (error) {
      console.error("Erro ao criar pedido:", error);
      Alert.alert("Erro", "Ocorreu um erro ao tentar criar o pedido.");
    }
  };

  // Função para fechar um pedido
  const handleCloseOrder = async (orderId: string) => {
    try {
      const success = await updateOrderStatus(orderId, OrderStatus.CLOSED);

      if (success) {
        // Atualizar o pedido selecionado no estado
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder({
            ...selectedOrder,
            status: OrderStatus.CLOSED,
          });
        }

        // Atualizar a lista de pedidos
        const updatedOrders = orders.map((order) => 
          order.id === orderId ? { ...order, status: OrderStatus.CLOSED } : order
        );
        setOrders(updatedOrders);

        Alert.alert("Sucesso", "Pedido fechado com sucesso!");
      } else {
        Alert.alert("Erro", "Não foi possível fechar o pedido.");
      }
    } catch (error) {
      console.error("Erro ao fechar o pedido:", error);
      Alert.alert("Erro", "Ocorreu um erro ao tentar fechar o pedido.");
    }
  };

  // Renderiza um item na lista de pedidos
  const renderOrderItem = ({ item }: { item: Order }) => <OrderCard order={item} onPress={handleOpenOrderDetails} />;

  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#23395D" />
        </View>
      ) : (
        <>
          <View style={styles.filterContainer}>
            <Text style={styles.filterLabel}>Ocultar pedidos fechados</Text>
            <Switch
              trackColor={{ false: "#D3D3D3", true: "#BDE4A8" }}
              thumbColor={hideClosedOrders ? "#27AE60" : "#999"}
              ios_backgroundColor="#D3D3D3"
              onValueChange={toggleHideClosedOrders}
              value={hideClosedOrders}
            />
          </View>

          <FlatList
            data={filteredOrders}
            keyExtractor={(item) => item.id}
            renderItem={renderOrderItem}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>
                  {hideClosedOrders 
                    ? "Nenhum pedido em aberto encontrado" 
                    : "Nenhum pedido encontrado"}
                </Text>
              </View>
            }
          />

          {/* Botão de adicionar no canto inferior direito */}
          <TouchableOpacity style={styles.addButton} onPress={() => setAddModalVisible(true)}>
            <AntDesign name="plus" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Modal para adicionar pedido */}
          <AddOrderModal
            isVisible={isAddModalVisible}
            onClose={() => setAddModalVisible(false)}
            onSave={handleSaveOrder}
          />

          {/* Modal para detalhes do pedido */}
          <OrderDetailModal
            isVisible={isDetailModalVisible}
            onClose={handleCloseDetailModal}
            order={selectedOrder}
            items={orderItems}
            isLoading={isDetailLoading}
            onTogglePrepared={handleTogglePreparedStatus}
            onCloseOrder={handleCloseOrder}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6F8FB",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  filterContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 8,
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  filterLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "#23395D",
  },
  listContent: {
    padding: 16,
    paddingBottom: 80, // Espaço para não cobrir o botão flutuante
  },
  emptyContainer: {
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#555",
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  addButton: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#27AE60",
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
});
