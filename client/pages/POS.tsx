import React, { useState, useEffect } from "react";
import { usePOS } from "@/contexts/POSContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Search,
  Scan,
  Minus,
  Plus,
  Trash2,
  User,
  CreditCard,
  Banknote,
  Smartphone,
  ShoppingCart,
  Receipt,
  DollarSign,
} from "lucide-react";
import { Product, Customer, Sale } from "@shared/pos-types";
import { toast } from "@/hooks/use-toast";
import ReceiptComponent from "@/components/Receipt";

export default function POS() {
  const {
    cart,
    selectedCustomer,
    paymentMethod,
    cashReceived,
    addToCart,
    removeFromCart,
    updateCartItemQuantity,
    updateCartItemDiscount,
    setSelectedCustomer,
    setPaymentMethod,
    setCashReceived,
    getSubtotal,
    getTotalDiscount,
    getTaxAmount,
    getTotal,
    getChange,
    completeSale,
    clearCart,
  } = usePOS();

  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [barcode, setBarcode] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [receiptDialogOpen, setReceiptDialogOpen] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  useEffect(() => {
    loadProducts();
    loadCustomers();
  }, []);

  const loadProducts = () => {
    const savedProducts = localStorage.getItem("pos_products");
    if (savedProducts) {
      setProducts(JSON.parse(savedProducts));
    }
  };

  const loadCustomers = () => {
    const savedCustomers = localStorage.getItem("pos_customers");
    if (savedCustomers) {
      setCustomers(JSON.parse(savedCustomers));
    }
  };

  const categories = ["all", ...new Set(products.map((p) => p.category))];

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.barcode?.includes(searchTerm);
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesCategory && product.isActive;
  });

  const handleBarcodeSearch = () => {
    if (!barcode.trim()) return;

    const product = products.find((p) => p.barcode === barcode.trim());
    if (product) {
      addToCart(product);
      setBarcode("");
      toast({
        title: "Product Added",
        description: `${product.name} added to cart`,
      });
    } else {
      toast({
        title: "Product Not Found",
        description: "No product found with this barcode",
        variant: "destructive",
      });
    }
  };

  const handleCompleteSale = async () => {
    try {
      if (cart.length === 0) {
        toast({
          title: "Empty Cart",
          description: "Please add items to cart before completing sale",
          variant: "destructive",
        });
        return;
      }

      if (paymentMethod === "cash" && cashReceived < getTotal()) {
        toast({
          title: "Insufficient Cash",
          description: "Cash received is less than total amount",
          variant: "destructive",
        });
        return;
      }

      const sale = await completeSale();
      setLastSale(sale);
      toast({
        title: "Sale Completed",
        description: `Receipt #${sale.receiptNumber} - Total: $${sale.total.toFixed(2)}`,
      });
      setPaymentDialogOpen(false);
      setReceiptDialogOpen(true);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to complete sale",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-50">
      {/* Product Selection Panel */}
      <div className="flex-1 flex flex-col">
        {/* Search and Filters */}
        <div className="p-4 bg-white border-b border-gray-200">
          <div className="flex space-x-4 mb-4">
            <div className="flex-1">
              <Label htmlFor="search" className="sr-only">
                Search products
              </Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  id="search"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select
              value={selectedCategory}
              onValueChange={setSelectedCategory}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category === "all" ? "All Categories" : category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Barcode Scanner */}
          <div className="flex space-x-2">
            <div className="flex-1">
              <div className="relative">
                <Scan className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Scan or enter barcode..."
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleBarcodeSearch()}
                  className="pl-10"
                />
              </div>
            </div>
            <Button onClick={handleBarcodeSearch} variant="outline">
              Add
            </Button>
          </div>
        </div>

        {/* Product Grid */}
        <ScrollArea className="flex-1 p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredProducts.map((product) => (
              <Card
                key={product.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => addToCart(product)}
              >
                <CardContent className="p-4">
                  <div className="aspect-square bg-gray-100 rounded-lg mb-3 flex items-center justify-center">
                    <div className="text-2xl">📦</div>
                  </div>
                  <h3 className="font-medium text-sm mb-1 line-clamp-2">
                    {product.name}
                  </h3>
                  <p className="text-lg font-bold text-blue-600">
                    ${product.price.toFixed(2)}
                  </p>
                  <p className="text-xs text-gray-500">
                    Stock: {product.stock}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Shopping Cart Panel */}
      <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center">
              <ShoppingCart className="w-5 h-5 mr-2" />
              Cart ({cart.length})
            </h2>
            {cart.length > 0 && (
              <Button variant="outline" size="sm" onClick={clearCart}>
                Clear
              </Button>
            )}
          </div>

          {/* Customer Selection */}
          <div className="mb-4">
            <Label className="text-sm font-medium text-gray-700">
              Customer (Optional)
            </Label>
            <Select
              value={selectedCustomer?.id ?? "none"}
              onValueChange={(value) => {
                if (value === "none") {
                  setSelectedCustomer(undefined);
                } else {
                  const customer = customers.find((c) => c.id === value);
                  setSelectedCustomer(customer);
                }
              }}
            >
              <SelectTrigger className="w-full mt-1">
                <SelectValue placeholder="Select customer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No Customer</SelectItem>
                {customers.map((customer) => (
                  <SelectItem key={customer.id} value={customer.id}>
                    <div className="flex items-center justify-between w-full">
                      <span>{customer.name}</span>
                      <Badge variant="secondary" className="ml-2">
                        {customer.loyaltyPoints} pts
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Cart Items */}
        <ScrollArea className="flex-1 p-4">
          {cart.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Cart is empty</p>
              <p className="text-sm">Add products to get started</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <Card key={item.product.id} className="p-3">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-medium text-sm flex-1 pr-2">
                      {item.product.name}
                    </h4>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-red-500 hover:text-red-700"
                      onClick={() => removeFromCart(item.product.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>

                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() =>
                          updateCartItemQuantity(
                            item.product.id,
                            item.quantity - 1,
                          )
                        }
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-8 text-center text-sm">
                        {item.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() =>
                          updateCartItemQuantity(
                            item.product.id,
                            item.quantity + 1,
                          )
                        }
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    <span className="font-medium">
                      ${item.subtotal.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex items-center text-xs text-gray-500">
                    <span>${item.product.price.toFixed(2)} each</span>
                    {item.discount > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {item.discount}% off
                      </Badge>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Cart Summary and Checkout */}
        {cart.length > 0 && (
          <div className="border-t border-gray-200 p-4 space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>${getSubtotal().toFixed(2)}</span>
              </div>
              {getTotalDiscount() > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>Discount:</span>
                  <span>-${getTotalDiscount().toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span>Tax:</span>
                <span>${getTaxAmount().toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold">
                <span>Total:</span>
                <span>${getTotal().toFixed(2)}</span>
              </div>
            </div>

            <Dialog
              open={paymentDialogOpen}
              onOpenChange={setPaymentDialogOpen}
            >
              <DialogTrigger asChild>
                <Button className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800">
                  <Receipt className="w-4 h-4 mr-2" />
                  Checkout
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Complete Payment</DialogTitle>
                  <DialogDescription>
                    Total Amount:{" "}
                    <span className="font-bold">${getTotal().toFixed(2)}</span>
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-medium">
                      Payment Method
                    </Label>
                    <Select
                      value={paymentMethod}
                      onValueChange={(value: any) => setPaymentMethod(value)}
                    >
                      <SelectTrigger className="w-full mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cash">
                          <div className="flex items-center">
                            <Banknote className="w-4 h-4 mr-2" />
                            Cash
                          </div>
                        </SelectItem>
                        <SelectItem value="card">
                          <div className="flex items-center">
                            <CreditCard className="w-4 h-4 mr-2" />
                            Card
                          </div>
                        </SelectItem>
                        <SelectItem value="digital">
                          <div className="flex items-center">
                            <Smartphone className="w-4 h-4 mr-2" />
                            Digital Wallet
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {paymentMethod === "cash" && (
                    <div>
                      <Label
                        htmlFor="cashReceived"
                        className="text-sm font-medium"
                      >
                        Cash Received
                      </Label>
                      <Input
                        id="cashReceived"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={cashReceived || ""}
                        onChange={(e) =>
                          setCashReceived(parseFloat(e.target.value) || 0)
                        }
                        className="mt-1"
                      />
                      {cashReceived > getTotal() && (
                        <p className="text-sm text-green-600 mt-1">
                          Change: ${getChange().toFixed(2)}
                        </p>
                      )}
                    </div>
                  )}

                  <Button
                    onClick={handleCompleteSale}
                    className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800"
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    Complete Sale
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        )}
      </div>

      {/* Receipt Dialog */}
      <Dialog open={receiptDialogOpen} onOpenChange={setReceiptDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Sale Complete!</DialogTitle>
            <DialogDescription>
              Your receipt is ready. You can print or download it below.
            </DialogDescription>
          </DialogHeader>

          {lastSale && (
            <ReceiptComponent
              sale={lastSale}
              onPrint={() => {
                toast({
                  title: "Receipt Printed",
                  description: "Receipt has been sent to printer",
                });
              }}
            />
          )}

          <div className="flex justify-end">
            <Button onClick={() => setReceiptDialogOpen(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
