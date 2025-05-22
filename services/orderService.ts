import AsyncStorage from "@react-native-async-storage/async-storage";
import { MenuItem, getAllMenuItems } from "./menuService";

// Keys para armazenamento no AsyncStorage
const ORDERS_STORAGE_KEY = "orders";
const ORDER_ITEMS_STORAGE_KEY = "orderItems";

// Tipos de status do pedido
export enum OrderStatus {
  PENDING = "pendente",
  PREPARING = "preparando",
  PREPARED = "preparado",
  CLOSED = "fechado"
}

// Estrutura do pedido
export interface Order {
  id: string;
  table: string;
  customerName: string;
  totalPrice: number;
  isPrepared: boolean;
  status: OrderStatus;
  createdAt: string; // ISO string
  details: string;
}

// Estrutura dos itens do pedido
export interface OrderItem {
  id: string;
  orderId: string;
  itemId: string;
  quantity: number;
}

// Interface expandida para incluir detalhes do item do menu
export interface OrderItemWithDetails extends OrderItem {
  menuItem?: MenuItem;
}

// Interface para criação de um novo pedido
export interface CreateOrderData {
  table: string;
  customerName: string;
  items: { itemId: string; quantity: number }[];
  details: string;
}

/**
 * Gera um ID único
 * @returns {string} ID único baseado em timestamp e número aleatório
 */
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

/**
 * Recupera todos os pedidos do AsyncStorage
 * @returns {Promise<Order[]>} Promise com array de pedidos ou array vazio
 */
export const getAllOrders = async (): Promise<Order[]> => {
  try {
    const ordersJson = await AsyncStorage.getItem(ORDERS_STORAGE_KEY);
    return ordersJson ? JSON.parse(ordersJson) : [];
  } catch (error) {
    console.error("Erro ao buscar pedidos do AsyncStorage:", error);
    return [];
  }
};

/**
 * Recupera todos os itens de pedidos do AsyncStorage
 * @returns {Promise<OrderItem[]>} Promise com array de itens de pedidos ou array vazio
 */
export const getAllOrderItems = async (): Promise<OrderItem[]> => {
  try {
    const orderItemsJson = await AsyncStorage.getItem(ORDER_ITEMS_STORAGE_KEY);
    return orderItemsJson ? JSON.parse(orderItemsJson) : [];
  } catch (error) {
    console.error("Erro ao buscar itens de pedidos do AsyncStorage:", error);
    return [];
  }
};

/**
 * Busca um pedido pelo ID
 * @param {string} orderId - ID do pedido
 * @returns {Promise<Order | null>} Promise com o pedido ou null se não encontrado
 */
export const getOrderById = async (orderId: string): Promise<Order | null> => {
  try {
    const orders = await getAllOrders();
    const order = orders.find((o) => o.id === orderId);
    return order || null;
  } catch (error) {
    console.error(`Erro ao buscar pedido com ID "${orderId}":`, error);
    return null;
  }
};

/**
 * Busca itens de um pedido específico
 * @param {string} orderId - ID do pedido
 * @returns {Promise<OrderItem[]>} Promise com array de itens do pedido
 */
export const getOrderItemsByOrderId = async (orderId: string): Promise<OrderItem[]> => {
  try {
    const orderItems = await getAllOrderItems();
    return orderItems.filter((item) => item.orderId === orderId);
  } catch (error) {
    console.error(`Erro ao buscar itens do pedido com ID "${orderId}":`, error);
    return [];
  }
};

/**
 * Busca os detalhes completos de um pedido incluindo itens
 * @param {string} orderId - ID do pedido
 * @returns {Promise<{order: Order | null, items: OrderItemWithDetails[]}>} Promise com pedido e seus itens com detalhes
 */
export const getOrderWithDetails = async (
  orderId: string
): Promise<{ order: Order | null; items: OrderItemWithDetails[] }> => {
  try {
    const order = await getOrderById(orderId);
    const orderItems = await getOrderItemsByOrderId(orderId);
    const menuItems = await getAllMenuItems();

    // Adiciona os detalhes do item do menu para cada item do pedido
    const itemsWithDetails: OrderItemWithDetails[] = orderItems.map((item) => {
      const menuItem = menuItems.find((m) => m.id === item.itemId);
      return {
        ...item,
        menuItem,
      };
    });

    return {
      order,
      items: itemsWithDetails,
    };
  } catch (error) {
    console.error(`Erro ao buscar detalhes completos do pedido com ID "${orderId}":`, error);
    return { order: null, items: [] };
  }
};

/**
 * Cria um novo pedido
 * @param {CreateOrderData} orderData - Dados do pedido
 * @returns {Promise<{ success: boolean, orderId?: string }>} Promise com resultado da operação
 */
export const createOrder = async (orderData: CreateOrderData): Promise<{ success: boolean; orderId?: string }> => {
  try {
    // Busca todos os itens do menu para calcular o valor total
    const menuItems = await getAllMenuItems();

    // Calcula o valor total do pedido
    let totalPrice = 0;
    for (const item of orderData.items) {
      const menuItem = menuItems.find((m) => m.id === item.itemId);
      if (menuItem) {
        totalPrice += menuItem.price * item.quantity;
      }
    }

    // Gera um ID único para o pedido
    const orderId = generateId();

    // Cria o objeto do novo pedido
    const newOrder: Order = {
      id: orderId,
      table: orderData.table,
      customerName: orderData.customerName,
      totalPrice,
      isPrepared: false,
      status: OrderStatus.PENDING,
      createdAt: new Date().toISOString(),
      details: orderData.details || "",
    };

    // Salva o pedido
    const orders = await getAllOrders();
    const updatedOrders = [...orders, newOrder];
    await AsyncStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));

    // Cria e salva os itens do pedido
    const orderItems = await getAllOrderItems();
    const newOrderItems: OrderItem[] = orderData.items.map((item) => ({
      id: generateId(),
      orderId,
      itemId: item.itemId,
      quantity: item.quantity,
    }));

    const updatedOrderItems = [...orderItems, ...newOrderItems];
    await AsyncStorage.setItem(ORDER_ITEMS_STORAGE_KEY, JSON.stringify(updatedOrderItems));

    console.log("Pedido criado com sucesso:", orderId);
    return { success: true, orderId };
  } catch (error) {
    console.error("Erro ao criar pedido:", error);
    return { success: false };
  }
};

/**
 * Atualiza o status de um pedido
 * @param {string} orderId - ID do pedido
 * @param {OrderStatus} status - Novo status do pedido
 * @returns {Promise<boolean>} Promise com resultado da operação
 */
export const updateOrderStatus = async (orderId: string, status: OrderStatus): Promise<boolean> => {
  try {
    const orders = await getAllOrders();
    const orderIndex = orders.findIndex((o) => o.id === orderId);

    if (orderIndex === -1) {
      console.warn(`Pedido com ID "${orderId}" não encontrado para atualização.`);
      return false;
    }

    // Se o status for PREPARED, atualiza também o isPrepared
    const isPrepared = status === OrderStatus.PREPARED;

    // Atualiza o status do pedido
    orders[orderIndex] = {
      ...orders[orderIndex],
      status,
      isPrepared,
    };

    await AsyncStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    console.log(`Status do pedido ${orderId} atualizado para: ${status}`);
    return true;
  } catch (error) {
    console.error(`Erro ao atualizar status do pedido ${orderId}:`, error);
    return false;
  }
};

/**
 * Atualiza o status de preparo de um pedido
 * @param {string} orderId - ID do pedido
 * @param {boolean} isPrepared - Novo status de preparo
 * @returns {Promise<boolean>} Promise com resultado da operação
 */
export const updateOrderPreparedStatus = async (orderId: string, isPrepared: boolean): Promise<boolean> => {
  try {
    const orders = await getAllOrders();
    const orderIndex = orders.findIndex((o) => o.id === orderId);

    if (orderIndex === -1) {
      console.warn(`Pedido com ID "${orderId}" não encontrado para atualização.`);
      return false;
    }

    // Define o status com base no isPrepared
    const status = isPrepared ? OrderStatus.PREPARED : OrderStatus.PREPARING;

    // Atualiza o status de preparo
    orders[orderIndex] = {
      ...orders[orderIndex],
      isPrepared,
      status,
    };

    await AsyncStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    console.log(`Status de preparo do pedido ${orderId} atualizado para: ${isPrepared}`);
    return true;
  } catch (error) {
    console.error(`Erro ao atualizar status de preparo do pedido ${orderId}:`, error);
    return false;
  }
};

/**
 * Remove um pedido e seus itens
 * @param {string} orderId - ID do pedido
 * @returns {Promise<boolean>} Promise com resultado da operação
 */
export const removeOrder = async (orderId: string): Promise<boolean> => {
  try {
    // Remove o pedido
    const orders = await getAllOrders();
    const updatedOrders = orders.filter((o) => o.id !== orderId);

    if (orders.length === updatedOrders.length) {
      console.warn(`Pedido com ID "${orderId}" não encontrado para remoção.`);
      return false;
    }

    await AsyncStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));

    // Remove os itens do pedido
    const orderItems = await getAllOrderItems();
    const updatedOrderItems = orderItems.filter((item) => item.orderId !== orderId);
    await AsyncStorage.setItem(ORDER_ITEMS_STORAGE_KEY, JSON.stringify(updatedOrderItems));

    console.log("Pedido removido com sucesso:", orderId);
    return true;
  } catch (error) {
    console.error(`Erro ao remover pedido ${orderId}:`, error);
    return false;
  }
};
