export enum AppScreen {
  WELCOME = 'WELCOME',
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  FORGOT_PASSWORD = 'FORGOT_PASSWORD',
  DASHBOARD = 'DASHBOARD',
  DRIVER_DASHBOARD = 'DRIVER_DASHBOARD',
  MANAGER_DASHBOARD = 'MANAGER_DASHBOARD',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  PROFILE = 'PROFILE'
}

export enum UserRole {
  CLIENT = 'CLIENT',
  DRIVER = 'DRIVER',
  MANAGER = 'MANAGER',
  ADMIN = 'ADMIN'
}

export enum DeliveryStatus {
  IDLE = 'IDLE',
  ASSIGNED = 'ASSIGNED',       // Admin has assigned, Driver hasn't started
  IN_PROGRESS = 'IN_PROGRESS', // Driver started
  DELAYED = 'DELAYED',         // Driver reported a problem
  COMPLETED = 'COMPLETED'
}

export enum TripProblem {
  TRAFFIC = 'Embouteillages monstres',
  ACCIDENT = 'Accident sur la route',
  BREAKDOWN = 'Panne du véhicule',
  OTHER = 'Autre problème'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface DeliveryItem {
  id: string;
  trackingId: string;
  status: DeliveryStatus;
  destination: string;
  eta: string;
}