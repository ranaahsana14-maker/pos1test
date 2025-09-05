import React, { createContext, useContext, useState, ReactNode } from "react";
import { POSState, CartItem, Product, Customer, Sale } from "@shared/pos-types";
import { useAuth } from "./AuthContext";

interface POSContextType extends POSState {
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartItemQuantity: (productId: string, quantity: number) => void;
  updateCartItemDiscount: (productId: string, discount: number) => void;
  clearCart: () => void;
  setSelectedCustomer: (customer: Customer | undefined) => void;
  setDiscount: (discount: number) => void;
  setTax: (tax: number) => void;
  setPaymentMethod: (method: "cash" | "card" | "digital") => void;
  setCashReceived: (amount: number) => void;
  getSubtotal: () => number;
  getTotalDiscount: () => number;
  getTaxAmount: () => number;
  getTotal: () => number;
  getChange: () => number;
  completeSale: () => Promise<Sale>;
}

const POSContext = createContext<POSContextType | undefined>(undefined);

export function POSProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [posState, setPosState] = useState<POSState>({
    cart: [],
    selectedCustomer: undefined,
    discount: 0,
    tax: 0.1, // 10% default tax
    paymentMethod: "cash",
    cashReceived: 0,
  });

  const addToCart = (product: Product, quantity: number = 1) => {
    setPosState((prev) => {
      const existingItem = prev.cart.find(
        (item) => item.product.id === product.id,
      );

      if (existingItem) {
        return {
          ...prev,
          cart: prev.cart.map((item) =>
            item.product.id === product.id
              ? {
                  ...item,
                  quantity: item.quantity + quantity,
                  subtotal:
                    (item.quantity + quantity) *
                    item.product.price *
                    (1 - item.discount / 100),
                }
              : item,
          ),
        };
      } else {
        const newItem: CartItem = {
          product,
          quantity,
          discount: 0,
          subtotal: quantity * product.price,
        };
        return {
          ...prev,
          cart: [...prev.cart, newItem],
        };
      }
    });
  };

  const removeFromCart = (productId: string) => {
    setPosState((prev) => ({
      ...prev,
      cart: prev.cart.filter((item) => item.product.id !== productId),
    }));
  };

  const updateCartItemQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setPosState((prev) => ({
      ...prev,
      cart: prev.cart.map((item) =>
        item.product.id === productId
          ? {
              ...item,
              quantity,
              subtotal:
                quantity * item.product.price * (1 - item.discount / 100),
            }
          : item,
      ),
    }));
  };

  const updateCartItemDiscount = (productId: string, discount: number) => {
    setPosState((prev) => ({
      ...prev,
      cart: prev.cart.map((item) =>
        item.product.id === productId
          ? {
              ...item,
              discount,
              subtotal:
                item.quantity * item.product.price * (1 - discount / 100),
            }
          : item,
      ),
    }));
  };

  const clearCart = () => {
    setPosState((prev) => ({
      ...prev,
      cart: [],
      selectedCustomer: undefined,
      discount: 0,
      paymentMethod: "cash",
      cashReceived: 0,
    }));
  };

  const setSelectedCustomer = (customer: Customer | undefined) => {
    setPosState((prev) => ({ ...prev, selectedCustomer: customer }));
  };

  const setDiscount = (discount: number) => {
    setPosState((prev) => ({ ...prev, discount }));
  };

  const setTax = (tax: number) => {
    setPosState((prev) => ({ ...prev, tax }));
  };

  const setPaymentMethod = (method: "cash" | "card" | "digital") => {
    setPosState((prev) => ({ ...prev, paymentMethod: method }));
  };

  const setCashReceived = (amount: number) => {
    setPosState((prev) => ({ ...prev, cashReceived: amount }));
  };

  const getSubtotal = () => {
    return posState.cart.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const getTotalDiscount = () => {
    const itemDiscounts = posState.cart.reduce((sum, item) => {
      return sum + (item.quantity * item.product.price * item.discount) / 100;
    }, 0);
    const globalDiscount = (getSubtotal() * posState.discount) / 100;
    return itemDiscounts + globalDiscount;
  };

  const getTaxAmount = () => {
    const subtotalAfterDiscount = getSubtotal() - getTotalDiscount();
    return subtotalAfterDiscount * posState.tax;
  };

  const getTotal = () => {
    return getSubtotal() - getTotalDiscount() + getTaxAmount();
  };

  const getChange = () => {
    if (posState.paymentMethod === "cash") {
      return Math.max(0, posState.cashReceived - getTotal());
    }
    return 0;
  };

  const completeSale = async (): Promise<Sale> => {
    if (!user) throw new Error("No authenticated user");

    const receiptNumber = `POS-${Date.now()}`;
    const sale: Sale = {
      id: `sale-${Date.now()}`,
      items: [...posState.cart],
      customer: posState.selectedCustomer,
      subtotal: getSubtotal(),
      discount: getTotalDiscount(),
      tax: getTaxAmount(),
      total: getTotal(),
      paymentMethod: posState.paymentMethod,
      cashReceived:
        posState.paymentMethod === "cash" ? posState.cashReceived : undefined,
      change: posState.paymentMethod === "cash" ? getChange() : undefined,
      cashierId: user.id,
      cashierName: user.name,
      timestamp: new Date(),
      status: "completed",
      receiptNumber,
    };

    // Save sale to localStorage (offline functionality)
    const existingSales = JSON.parse(localStorage.getItem("pos_sales") || "[]");
    existingSales.push(sale);
    localStorage.setItem("pos_sales", JSON.stringify(existingSales));

    // Update customer loyalty points if customer is selected
    if (posState.selectedCustomer) {
      const customers = JSON.parse(
        localStorage.getItem("pos_customers") || "[]",
      );
      const updatedCustomers = customers.map((c: Customer) =>
        c.id === posState.selectedCustomer!.id
          ? {
              ...c,
              loyaltyPoints: c.loyaltyPoints + Math.floor(sale.total / 10),
              totalPurchases: c.totalPurchases + sale.total,
              lastPurchase: new Date(),
            }
          : c,
      );
      localStorage.setItem("pos_customers", JSON.stringify(updatedCustomers));
    }

    // Update product stock
    const products = JSON.parse(localStorage.getItem("pos_products") || "[]");
    const updatedProducts = products.map((p: Product) => {
      const cartItem = posState.cart.find((item) => item.product.id === p.id);
      if (cartItem) {
        return {
          ...p,
          stock: p.stock - cartItem.quantity,
        };
      }
      return p;
    });
    localStorage.setItem("pos_products", JSON.stringify(updatedProducts));

    clearCart();
    return sale;
  };

  return (
    <POSContext.Provider
      value={{
        ...posState,
        addToCart,
        removeFromCart,
        updateCartItemQuantity,
        updateCartItemDiscount,
        clearCart,
        setSelectedCustomer,
        setDiscount,
        setTax,
        setPaymentMethod,
        setCashReceived,
        getSubtotal,
        getTotalDiscount,
        getTaxAmount,
        getTotal,
        getChange,
        completeSale,
      }}
    >
      {children}
    </POSContext.Provider>
  );
}

export function usePOS() {
  const context = useContext(POSContext);
  if (context === undefined) {
    throw new Error("usePOS must be used within a POSProvider");
  }
  return context;
}
