import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Users,
  DollarSign,
  Star,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Eye,
} from "lucide-react";
import { Customer, Sale } from "@shared/pos-types";
import { toast } from "@/hooks/use-toast";

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const savedCustomers = localStorage.getItem("pos_customers");
    const savedSales = localStorage.getItem("pos_sales");

    if (savedCustomers) {
      const parsed = (JSON.parse(savedCustomers) as any[]).map((c) => ({
        ...c,
        createdAt: c.createdAt ? new Date(c.createdAt) : new Date(),
        lastPurchase: c.lastPurchase ? new Date(c.lastPurchase) : undefined,
      }));
      setCustomers(parsed);
    }
    if (savedSales) {
      const parsedSales = (JSON.parse(savedSales) as any[]).map((s) => ({
        ...s,
        timestamp: s.timestamp ? new Date(s.timestamp) : new Date(),
      }));
      setSales(parsedSales);
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      customer.name.toLowerCase().includes(searchLower) ||
      customer.email?.toLowerCase().includes(searchLower) ||
      customer.phone?.includes(searchTerm)
    );
  });

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
    });
    setEditingCustomer(null);
  };

  const handleAddCustomer = () => {
    resetForm();
    setIsAddDialogOpen(true);
  };

  const handleEditCustomer = (customer: Customer) => {
    setFormData({
      name: customer.name,
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
    });
    setEditingCustomer(customer);
    setIsAddDialogOpen(true);
  };

  const handleSaveCustomer = () => {
    if (!formData.name) {
      toast({
        title: "Validation Error",
        description: "Customer name is required",
        variant: "destructive",
      });
      return;
    }

    const now = new Date();
    let updatedCustomers: Customer[];

    if (editingCustomer) {
      // Update existing customer
      updatedCustomers = customers.map((c) =>
        c.id === editingCustomer.id
          ? {
              ...c,
              name: formData.name,
              email: formData.email || undefined,
              phone: formData.phone || undefined,
              address: formData.address || undefined,
            }
          : c,
      );
      toast({
        title: "Customer Updated",
        description: `${formData.name} has been updated successfully`,
      });
    } else {
      // Add new customer
      const newCustomer: Customer = {
        id: `cust-${Date.now()}`,
        name: formData.name,
        email: formData.email || undefined,
        phone: formData.phone || undefined,
        address: formData.address || undefined,
        loyaltyPoints: 0,
        totalPurchases: 0,
        createdAt: now,
        isActive: true,
      };
      updatedCustomers = [...customers, newCustomer];
      toast({
        title: "Customer Added",
        description: `${formData.name} has been added successfully`,
      });
    }

    setCustomers(updatedCustomers);
    localStorage.setItem("pos_customers", JSON.stringify(updatedCustomers));
    setIsAddDialogOpen(false);
    resetForm();
  };

  const handleDeleteCustomer = (customer: Customer) => {
    const updatedCustomers = customers.filter((c) => c.id !== customer.id);
    setCustomers(updatedCustomers);
    localStorage.setItem("pos_customers", JSON.stringify(updatedCustomers));
    toast({
      title: "Customer Deleted",
      description: `${customer.name} has been deleted`,
    });
  };

  const getCustomerSales = (customerId: string) => {
    return sales.filter((sale) => sale.customer?.id === customerId);
  };

  const getLoyaltyTier = (points: number) => {
    if (points >= 500)
      return { name: "Platinum", color: "bg-purple-100 text-purple-800" };
    if (points >= 200)
      return { name: "Gold", color: "bg-yellow-100 text-yellow-800" };
    if (points >= 50)
      return { name: "Silver", color: "bg-gray-100 text-gray-800" };
    return { name: "Bronze", color: "bg-orange-100 text-orange-800" };
  };

  const totalCustomers = customers.length;
  const activeCustomers = customers.filter((c) => c.isActive).length;
  const totalLoyaltyPoints = customers.reduce(
    (sum, customer) => sum + customer.loyaltyPoints,
    0,
  );
  const totalCustomerValue = customers.reduce(
    (sum, customer) => sum + customer.totalPurchases,
    0,
  );

  return (
    <div className="p-6 space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-8 h-8 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Customers
                </p>
                <p className="text-2xl font-bold">{totalCustomers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="w-8 h-8 text-green-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Active Customers
                </p>
                <p className="text-2xl font-bold">{activeCustomers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="w-8 h-8 text-yellow-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Loyalty Points
                </p>
                <p className="text-2xl font-bold">{totalLoyaltyPoints}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="w-8 h-8 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Customer Value
                </p>
                <p className="text-2xl font-bold">
                  ${totalCustomerValue.toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search customers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full sm:w-80"
          />
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={handleAddCustomer}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingCustomer ? "Edit Customer" : "Add New Customer"}
              </DialogTitle>
              <DialogDescription>
                {editingCustomer
                  ? "Update customer information"
                  : "Enter the details for the new customer"}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div>
                <Label htmlFor="name">Customer Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Enter customer name"
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="Enter email address"
                />
              </div>

              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      address: e.target.value,
                    }))
                  }
                  placeholder="Enter address"
                  rows={3}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsAddDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={handleSaveCustomer}>
                {editingCustomer ? "Update" : "Add"} Customer
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customers ({filteredCustomers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Loyalty Points</TableHead>
                <TableHead>Total Purchases</TableHead>
                <TableHead>Last Purchase</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.map((customer) => {
                const loyaltyTier = getLoyaltyTier(customer.loyaltyPoints);
                const customerSales = getCustomerSales(customer.id);
                return (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{customer.name}</div>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge
                            variant="secondary"
                            className={loyaltyTier.color}
                          >
                            {loyaltyTier.name}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            Member since{" "}
                            {customer.createdAt.toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {customer.email && (
                          <div className="text-sm text-gray-600 flex items-center">
                            <Mail className="w-3 h-3 mr-1" />
                            {customer.email}
                          </div>
                        )}
                        {customer.phone && (
                          <div className="text-sm text-gray-600 flex items-center">
                            <Phone className="w-3 h-3 mr-1" />
                            {customer.phone}
                          </div>
                        )}
                        {customer.address && (
                          <div className="text-sm text-gray-600 flex items-center">
                            <MapPin className="w-3 h-3 mr-1" />
                            {customer.address.substring(0, 30)}...
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-500 mr-1" />
                        <span className="font-medium">
                          {customer.loyaltyPoints}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          ${customer.totalPurchases.toFixed(2)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {customerSales.length} orders
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {customer.lastPurchase ? (
                        <div className="text-sm">
                          <div>
                            {customer.lastPurchase.toLocaleDateString()}
                          </div>
                          <div className="text-gray-500">
                            {customer.lastPurchase.toLocaleDateString()}
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400">No purchases</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => setViewingCustomer(customer)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-2xl">
                            <DialogHeader>
                              <DialogTitle>Customer Details</DialogTitle>
                              <DialogDescription>
                                View customer information and purchase history
                              </DialogDescription>
                            </DialogHeader>

                            {viewingCustomer && (
                              <div className="space-y-6">
                                {/* Customer Info */}
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h4 className="font-medium text-sm text-gray-900 mb-2">
                                      Customer Information
                                    </h4>
                                    <div className="space-y-2">
                                      <div>
                                        <span className="text-sm font-medium">
                                          Name:
                                        </span>
                                        <span className="text-sm text-gray-600 ml-2">
                                          {viewingCustomer.name}
                                        </span>
                                      </div>
                                      {viewingCustomer.email && (
                                        <div>
                                          <span className="text-sm font-medium">
                                            Email:
                                          </span>
                                          <span className="text-sm text-gray-600 ml-2">
                                            {viewingCustomer.email}
                                          </span>
                                        </div>
                                      )}
                                      {viewingCustomer.phone && (
                                        <div>
                                          <span className="text-sm font-medium">
                                            Phone:
                                          </span>
                                          <span className="text-sm text-gray-600 ml-2">
                                            {viewingCustomer.phone}
                                          </span>
                                        </div>
                                      )}
                                      {viewingCustomer.address && (
                                        <div>
                                          <span className="text-sm font-medium">
                                            Address:
                                          </span>
                                          <span className="text-sm text-gray-600 ml-2">
                                            {viewingCustomer.address}
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div>
                                    <h4 className="font-medium text-sm text-gray-900 mb-2">
                                      Purchase Summary
                                    </h4>
                                    <div className="space-y-2">
                                      <div>
                                        <span className="text-sm font-medium">
                                          Loyalty Points:
                                        </span>
                                        <span className="text-sm text-gray-600 ml-2">
                                          {viewingCustomer.loyaltyPoints}
                                        </span>
                                      </div>
                                      <div>
                                        <span className="text-sm font-medium">
                                          Total Purchases:
                                        </span>
                                        <span className="text-sm text-gray-600 ml-2">
                                          $
                                          {viewingCustomer.totalPurchases.toFixed(
                                            2,
                                          )}
                                        </span>
                                      </div>
                                      <div>
                                        <span className="text-sm font-medium">
                                          Member Since:
                                        </span>
                                        <span className="text-sm text-gray-600 ml-2">
                                          {viewingCustomer.createdAt.toLocaleDateString()}
                                        </span>
                                      </div>
                                      <div>
                                        <span className="text-sm font-medium">
                                          Tier:
                                        </span>
                                        <Badge
                                          variant="secondary"
                                          className={`ml-2 ${getLoyaltyTier(viewingCustomer.loyaltyPoints).color}`}
                                        >
                                          {
                                            getLoyaltyTier(
                                              viewingCustomer.loyaltyPoints,
                                            ).name
                                          }
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Purchase History */}
                                <div>
                                  <h4 className="font-medium text-sm text-gray-900 mb-3">
                                    Recent Purchases
                                  </h4>
                                  <div className="max-h-60 overflow-y-auto">
                                    {getCustomerSales(viewingCustomer.id)
                                      .slice(0, 5)
                                      .map((sale) => (
                                        <div
                                          key={sale.id}
                                          className="border rounded-lg p-3 mb-2"
                                        >
                                          <div className="flex justify-between items-start">
                                            <div>
                                              <div className="font-medium text-sm">
                                                {sale.receiptNumber}
                                              </div>
                                              <div className="text-xs text-gray-500">
                                                {sale.timestamp.toLocaleDateString()}
                                              </div>
                                            </div>
                                            <div className="text-right">
                                              <div className="font-medium">
                                                ${sale.total.toFixed(2)}
                                              </div>
                                              <div className="text-xs text-gray-500">
                                                {sale.items.length} items
                                              </div>
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    {getCustomerSales(viewingCustomer.id)
                                      .length === 0 && (
                                      <p className="text-sm text-gray-500 text-center py-4">
                                        No purchase history
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>

                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleEditCustomer(customer)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="icon"
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Delete Customer
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete "{customer.name}
                                "? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteCustomer(customer)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {filteredCustomers.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No customers found</p>
              <p className="text-sm">
                Try adjusting your search or add a new customer
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
