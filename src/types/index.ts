export type UserRole = 'admin' | 'sales_girl' | 'customer';

export interface JwtPayload {
  id: number;
  email: string;
  role: UserRole;
}

export interface AuthenticatedRequest {
  user: JwtPayload;
}

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  stock_quantity: number;
  image_url?: string;
  image_public_id?: string;
}

export interface OrderItemInput {
  product_id: number;
  quantity: number;
  price: number;
}

export interface PhysicalSaleItemInput {
  product_id: number;
  quantity: number;
  price: number;
}
