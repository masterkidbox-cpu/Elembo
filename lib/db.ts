import { UserRole, DeliveryStatus } from '../types';

const STORAGE_KEYS = {
  USERS: 'elembo_db_users',
  ORDERS: 'elembo_db_orders',
  TRUCKS: 'elembo_db_trucks',
  MESSAGES: 'elembo_db_messages',
  NOTIFS: 'elembo_db_notifications'
};

export class FirestoreService {
  private static getCollection<T>(key: string): T[] {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private static saveCollection<T>(key: string, data: T[]) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  static clearAllData() {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
    window.location.reload();
  }

  // --- USERS ---
  static async getUsers() {
    let users = this.getCollection<any>(STORAGE_KEYS.USERS);
    if (users.length === 0) {
      users = [
        { id: 'u-admin', fullName: 'Directeur Logistique', email: 'admin@elembo.com', password: 'password', role: UserRole.ADMIN, status: 'ACTIVE', createdAt: new Date().toISOString() },
        { id: 'u-mgr', fullName: 'Superviseur Kinshasa', email: 'manager@elembo.com', password: 'password', role: UserRole.MANAGER, status: 'ACTIVE', createdAt: new Date().toISOString() },
        { id: 'u-drv', fullName: 'Patrice Lumumba', email: 'driver@elembo.com', password: 'password', role: UserRole.DRIVER, status: 'ACTIVE', createdAt: new Date().toISOString() },
        { id: 'u-client', fullName: 'Jean-Pierre Bemba', email: 'client@elembo.com', password: 'password', role: UserRole.CLIENT, status: 'ACTIVE', createdAt: new Date().toISOString() }
      ];
      this.saveCollection(STORAGE_KEYS.USERS, users);
    }
    return users;
  }

  static async registerUser(userData: any) {
    const users = await this.getUsers();
    const newUser = { 
      ...userData, 
      id: `u-${Date.now()}`, 
      createdAt: new Date().toISOString(), 
      status: 'ACTIVE',
      role: userData.role || UserRole.CLIENT 
    };
    users.push(newUser);
    this.saveCollection(STORAGE_KEYS.USERS, users);
    return newUser;
  }

  // --- ORDERS ---
  static async getOrders() {
    let orders = this.getCollection<any>(STORAGE_KEYS.ORDERS);
    if (orders.length === 0) {
        orders = [
            { 
              id: 'EL-8901', 
              customerId: 'u-client', 
              pickupLocation: 'Kinshasa', 
              deliveryLocation: 'Matadi', 
              cargoType: 'Poisson', 
              weight: 150, 
              status: 'LOADED', 
              price: 120, 
              createdAt: new Date().toISOString(), 
              assignedTruckId: 'T-01',
              depositCode: '1111'
            }
        ];
        this.saveCollection(STORAGE_KEYS.ORDERS, orders);
    }
    return orders;
  }

  static async createOrder(orderData: any) {
    const orders = await this.getOrders();
    const newOrder = { 
      ...orderData, 
      id: `EL-${Math.floor(1000 + Math.random() * 8999)}`, 
      createdAt: new Date().toISOString() 
    };
    orders.push(newOrder);
    this.saveCollection(STORAGE_KEYS.ORDERS, orders);
    return newOrder;
  }

  static async updateOrder(id: string, updates: any) {
    const orders = await this.getOrders();
    const index = orders.findIndex(o => o.id === id);
    if (index !== -1) {
      orders[index] = { ...orders[index], ...updates };
      this.saveCollection(STORAGE_KEYS.ORDERS, orders);
      return orders[index];
    }
    return null;
  }

  // --- TRUCKS ---
  static async getTrucks() {
    let trucks = this.getCollection<any>(STORAGE_KEYS.TRUCKS);
    if (trucks.length === 0) {
        trucks = [
            { id: 'T-01', name: 'Camion IVECO C-01', driverId: 'u-drv', status: 'IN_PROGRESS', progress: 45, batteryLevel: 88, currentLocation: 'RN1 Zone Kasangulu', startCode: '8899', destination: 'Matadi' },
            { id: 'T-02', name: 'Camion SCANIA C-02', driverId: null, status: 'IDLE', progress: 0, batteryLevel: 100, currentLocation: 'Garage Central', startCode: '7744', destination: 'Muanda' }
        ];
        this.saveCollection(STORAGE_KEYS.TRUCKS, trucks);
    }
    return trucks;
  }

  static async updateTruck(id: string, updates: any) {
    const trucks = await this.getTrucks();
    const index = trucks.findIndex(t => t.id === id);
    if (index !== -1) {
      trucks[index] = { ...trucks[index], ...updates };
      this.saveCollection(STORAGE_KEYS.TRUCKS, trucks);
      return trucks[index];
    }
    return null;
  }

  // --- MESSAGES ---
  static async getMessages() {
    return this.getCollection<any>(STORAGE_KEYS.MESSAGES);
  }

  static async sendMessage(msg: any) {
    const messages = await this.getMessages();
    const newMessage = { ...msg, id: `msg-${Date.now()}`, createdAt: new Date().toISOString() };
    messages.push(newMessage);
    this.saveCollection(STORAGE_KEYS.MESSAGES, messages);
    return newMessage;
  }

  // --- NOTIFICATIONS ---
  static async getNotifications(userId?: string) {
    const notifs = this.getCollection<any>(STORAGE_KEYS.NOTIFS);
    if (userId) return notifs.filter(n => n.userId === userId || n.userId === 'all');
    return notifs;
  }

  static async addNotification(notif: any) {
    const notifs = this.getCollection<any>(STORAGE_KEYS.NOTIFS);
    const newNotif = { 
      ...notif, 
      id: `notif-${Date.now()}`, 
      createdAt: new Date().toISOString(), 
      read: false 
    };
    notifs.push(newNotif);
    this.saveCollection(STORAGE_KEYS.NOTIFS, notifs);
    return newNotif;
  }
}