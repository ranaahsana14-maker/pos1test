import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
} from '@/components/ui/alert-dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Store,
  User,
  Shield,
  Palette,
  Database,
  FileText,
  Download,
  Upload,
  Trash2,
  Save,
  AlertTriangle,
  DollarSign,
  Printer,
  Bell,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface StoreSettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  taxRate: number;
  currency: string;
  receiptFooter: string;
}

interface SystemSettings {
  lowStockThreshold: number;
  autoBackup: boolean;
  printReceipts: boolean;
  requireCustomerInfo: boolean;
  enableLoyaltyProgram: boolean;
  defaultPaymentMethod: 'cash' | 'card' | 'digital';
}

export default function Settings() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('store');
  const [storeSettings, setStoreSettings] = useState<StoreSettings>({
    name: 'RetailPOS Store',
    address: '123 Main Street, City, State 12345',
    phone: '(555) 123-4567',
    email: 'store@retailpos.com',
    website: '',
    taxRate: 10,
    currency: 'USD',
    receiptFooter: 'Thank you for your business! Visit us again soon.',
  });
  const [systemSettings, setSystemSettings] = useState<SystemSettings>({
    lowStockThreshold: 10,
    autoBackup: true,
    printReceipts: true,
    requireCustomerInfo: false,
    enableLoyaltyProgram: true,
    defaultPaymentMethod: 'cash',
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    const savedStoreSettings = localStorage.getItem('pos_store_settings');
    const savedSystemSettings = localStorage.getItem('pos_system_settings');
    
    if (savedStoreSettings) {
      setStoreSettings(JSON.parse(savedStoreSettings));
    }
    if (savedSystemSettings) {
      setSystemSettings(JSON.parse(savedSystemSettings));
    }
  };

  const saveStoreSettings = () => {
    localStorage.setItem('pos_store_settings', JSON.stringify(storeSettings));
    toast({
      title: "Store Settings Saved",
      description: "Store information has been updated successfully",
    });
  };

  const saveSystemSettings = () => {
    localStorage.setItem('pos_system_settings', JSON.stringify(systemSettings));
    toast({
      title: "System Settings Saved",
      description: "System preferences have been updated successfully",
    });
  };

  const changePassword = () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      toast({
        title: "Validation Error",
        description: "Please fill in all password fields",
        variant: "destructive",
      });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({
        title: "Validation Error",
        description: "New passwords do not match",
        variant: "destructive",
      });
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      toast({
        title: "Validation Error",
        description: "Password must be at least 6 characters long",
        variant: "destructive",
      });
      return;
    }

    // In a real app, you'd validate current password and update in backend
    toast({
      title: "Password Changed",
      description: "Your password has been updated successfully",
    });
    
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    });
  };

  const exportData = () => {
    const data = {
      products: JSON.parse(localStorage.getItem('pos_products') || '[]'),
      customers: JSON.parse(localStorage.getItem('pos_customers') || '[]'),
      sales: JSON.parse(localStorage.getItem('pos_sales') || '[]'),
      categories: JSON.parse(localStorage.getItem('pos_categories') || '[]'),
      brands: JSON.parse(localStorage.getItem('pos_brands') || '[]'),
      storeSettings,
      systemSettings,
      exportDate: new Date().toISOString(),
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = window.URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pos-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Data Exported",
      description: "All POS data has been exported successfully",
    });
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        // Restore data
        if (data.products) localStorage.setItem('pos_products', JSON.stringify(data.products));
        if (data.customers) localStorage.setItem('pos_customers', JSON.stringify(data.customers));
        if (data.sales) localStorage.setItem('pos_sales', JSON.stringify(data.sales));
        if (data.categories) localStorage.setItem('pos_categories', JSON.stringify(data.categories));
        if (data.brands) localStorage.setItem('pos_brands', JSON.stringify(data.brands));
        if (data.storeSettings) {
          setStoreSettings(data.storeSettings);
          localStorage.setItem('pos_store_settings', JSON.stringify(data.storeSettings));
        }
        if (data.systemSettings) {
          setSystemSettings(data.systemSettings);
          localStorage.setItem('pos_system_settings', JSON.stringify(data.systemSettings));
        }

        toast({
          title: "Data Imported",
          description: "All POS data has been restored successfully",
        });
      } catch (error) {
        toast({
          title: "Import Error",
          description: "Failed to import data. Please check the file format.",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  const clearAllData = () => {
    localStorage.removeItem('pos_products');
    localStorage.removeItem('pos_customers');
    localStorage.removeItem('pos_sales');
    localStorage.removeItem('pos_categories');
    localStorage.removeItem('pos_brands');
    localStorage.removeItem('pos_store_settings');
    localStorage.removeItem('pos_system_settings');
    
    // Reload demo data
    window.location.reload();
    
    toast({
      title: "Data Cleared",
      description: "All POS data has been cleared and demo data restored",
    });
  };

  const getDataStats = () => {
    const products = JSON.parse(localStorage.getItem('pos_products') || '[]');
    const customers = JSON.parse(localStorage.getItem('pos_customers') || '[]');
    const sales = JSON.parse(localStorage.getItem('pos_sales') || '[]');
    
    return {
      products: products.length,
      customers: customers.length,
      sales: sales.length,
      totalValue: sales.reduce((sum: number, sale: any) => sum + (sale.total || 0), 0),
    };
  };

  const stats = getDataStats();

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-gray-600">Manage your POS system configuration and preferences</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="store" className="flex items-center space-x-2">
            <Store className="w-4 h-4" />
            <span>Store</span>
          </TabsTrigger>
          <TabsTrigger value="system" className="flex items-center space-x-2">
            <Shield className="w-4 h-4" />
            <span>System</span>
          </TabsTrigger>
          <TabsTrigger value="account" className="flex items-center space-x-2">
            <User className="w-4 h-4" />
            <span>Account</span>
          </TabsTrigger>
          <TabsTrigger value="data" className="flex items-center space-x-2">
            <Database className="w-4 h-4" />
            <span>Data</span>
          </TabsTrigger>
          <TabsTrigger value="about" className="flex items-center space-x-2">
            <FileText className="w-4 h-4" />
            <span>About</span>
          </TabsTrigger>
        </TabsList>

        {/* Store Settings */}
        <TabsContent value="store" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Store className="w-5 h-5" />
                <span>Store Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="storeName">Store Name</Label>
                  <Input
                    id="storeName"
                    value={storeSettings.name}
                    onChange={(e) => setStoreSettings(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="storePhone">Phone Number</Label>
                  <Input
                    id="storePhone"
                    value={storeSettings.phone}
                    onChange={(e) => setStoreSettings(prev => ({ ...prev, phone: e.target.value }))}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="storeAddress">Address</Label>
                <Textarea
                  id="storeAddress"
                  value={storeSettings.address}
                  onChange={(e) => setStoreSettings(prev => ({ ...prev, address: e.target.value }))}
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="storeEmail">Email</Label>
                  <Input
                    id="storeEmail"
                    type="email"
                    value={storeSettings.email}
                    onChange={(e) => setStoreSettings(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="storeWebsite">Website (Optional)</Label>
                  <Input
                    id="storeWebsite"
                    value={storeSettings.website}
                    onChange={(e) => setStoreSettings(prev => ({ ...prev, website: e.target.value }))}
                    placeholder="https://example.com"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5" />
                <span>Financial Settings</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="taxRate">Tax Rate (%)</Label>
                  <Input
                    id="taxRate"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={storeSettings.taxRate}
                    onChange={(e) => setStoreSettings(prev => ({ ...prev, taxRate: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <Label htmlFor="currency">Currency</Label>
                  <Select value={storeSettings.currency} onValueChange={(value) => setStoreSettings(prev => ({ ...prev, currency: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USD">USD ($)</SelectItem>
                      <SelectItem value="EUR">EUR (€)</SelectItem>
                      <SelectItem value="GBP">GBP (£)</SelectItem>
                      <SelectItem value="CAD">CAD (C$)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="receiptFooter">Receipt Footer Message</Label>
                <Textarea
                  id="receiptFooter"
                  value={storeSettings.receiptFooter}
                  onChange={(e) => setStoreSettings(prev => ({ ...prev, receiptFooter: e.target.value }))}
                  rows={2}
                />
              </div>
              
              <Button onClick={saveStoreSettings} className="bg-blue-600 hover:bg-blue-700">
                <Save className="w-4 h-4 mr-2" />
                Save Store Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Settings */}
        <TabsContent value="system" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="w-5 h-5" />
                <span>System Preferences</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="lowStockThreshold">Low Stock Alert Threshold</Label>
                  <Input
                    id="lowStockThreshold"
                    type="number"
                    min="1"
                    value={systemSettings.lowStockThreshold}
                    onChange={(e) => setSystemSettings(prev => ({ ...prev, lowStockThreshold: parseInt(e.target.value) || 10 }))}
                  />
                  <p className="text-sm text-gray-500 mt-1">Alert when stock falls below this number</p>
                </div>
                <div>
                  <Label htmlFor="defaultPayment">Default Payment Method</Label>
                  <Select 
                    value={systemSettings.defaultPaymentMethod} 
                    onValueChange={(value: any) => setSystemSettings(prev => ({ ...prev, defaultPaymentMethod: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="card">Card</SelectItem>
                      <SelectItem value="digital">Digital Wallet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Auto Backup</Label>
                    <p className="text-sm text-gray-500">Automatically backup data daily</p>
                  </div>
                  <Switch
                    checked={systemSettings.autoBackup}
                    onCheckedChange={(checked) => setSystemSettings(prev => ({ ...prev, autoBackup: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Print Receipts</Label>
                    <p className="text-sm text-gray-500">Automatically print receipts after sales</p>
                  </div>
                  <Switch
                    checked={systemSettings.printReceipts}
                    onCheckedChange={(checked) => setSystemSettings(prev => ({ ...prev, printReceipts: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Require Customer Info</Label>
                    <p className="text-sm text-gray-500">Make customer selection mandatory for sales</p>
                  </div>
                  <Switch
                    checked={systemSettings.requireCustomerInfo}
                    onCheckedChange={(checked) => setSystemSettings(prev => ({ ...prev, requireCustomerInfo: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Enable Loyalty Program</Label>
                    <p className="text-sm text-gray-500">Allow customers to earn and redeem loyalty points</p>
                  </div>
                  <Switch
                    checked={systemSettings.enableLoyaltyProgram}
                    onCheckedChange={(checked) => setSystemSettings(prev => ({ ...prev, enableLoyaltyProgram: checked }))}
                  />
                </div>
              </div>

              <Button onClick={saveSystemSettings} className="bg-green-600 hover:bg-green-700">
                <Save className="w-4 h-4 mr-2" />
                Save System Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Account Settings */}
        <TabsContent value="account" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="w-5 h-5" />
                <span>Account Information</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Username</Label>
                  <Input value={user?.username} disabled />
                </div>
                <div>
                  <Label>Full Name</Label>
                  <Input value={user?.name} disabled />
                </div>
              </div>
              <div>
                <Label>Role</Label>
                <div className="mt-1">
                  <Badge variant="secondary" className={
                    user?.role === 'admin' ? 'bg-red-100 text-red-800' :
                    user?.role === 'manager' ? 'bg-blue-100 text-blue-800' :
                    'bg-green-100 text-green-800'
                  }>
                    {user?.role?.toUpperCase()}
                  </Badge>
                </div>
              </div>
              <div>
                <Label>Email</Label>
                <Input value={user?.email || 'No email set'} disabled />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="currentPassword">Current Password</Label>
                <Input
                  id="currentPassword"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="newPassword">New Password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                />
              </div>
              <Button onClick={changePassword} className="bg-purple-600 hover:bg-purple-700">
                <Save className="w-4 h-4 mr-2" />
                Change Password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Management */}
        <TabsContent value="data" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="w-5 h-5" />
                <span>Data Overview</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">{stats.products}</div>
                  <div className="text-sm text-gray-500">Products</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.customers}</div>
                  <div className="text-sm text-gray-500">Customers</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">{stats.sales}</div>
                  <div className="text-sm text-gray-500">Sales</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">${stats.totalValue.toFixed(2)}</div>
                  <div className="text-sm text-gray-500">Total Value</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Backup & Restore</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-4">
                <Button onClick={exportData} className="bg-blue-600 hover:bg-blue-700">
                  <Download className="w-4 h-4 mr-2" />
                  Export Data
                </Button>
                <div>
                  <input
                    type="file"
                    accept=".json"
                    onChange={importData}
                    style={{ display: 'none' }}
                    id="import-file"
                  />
                  <Button 
                    onClick={() => document.getElementById('import-file')?.click()}
                    variant="outline"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Import Data
                  </Button>
                </div>
              </div>
              <p className="text-sm text-gray-500">
                Export creates a complete backup of all your POS data. Import will restore from a backup file.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2 text-red-600">
                <AlertTriangle className="w-5 h-5" />
                <span>Danger Zone</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="border border-red-200 rounded-lg p-4">
                <h3 className="font-medium text-red-800 mb-2">Clear All Data</h3>
                <p className="text-sm text-red-600 mb-4">
                  This will permanently delete all products, customers, sales, and settings. Demo data will be restored.
                </p>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Clear All Data
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete all your POS data including:
                        products, customers, sales history, and settings. Demo data will be restored.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={clearAllData} className="bg-red-600 hover:bg-red-700">
                        Yes, clear all data
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* About */}
        <TabsContent value="about" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <FileText className="w-5 h-5" />
                <span>About RetailPOS</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-medium">Version</h3>
                <p className="text-gray-600">1.0.0</p>
              </div>
              <div>
                <h3 className="font-medium">Features</h3>
                <ul className="text-gray-600 space-y-1 mt-2">
                  <li>• Complete Point of Sale system</li>
                  <li>• Product and inventory management</li>
                  <li>• Customer management with loyalty program</li>
                  <li>• Sales reporting and analytics</li>
                  <li>• Receipt generation and printing</li>
                  <li>• Offline functionality</li>
                  <li>• Data backup and restore</li>
                  <li>• Multi-user role management</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium">Technology</h3>
                <p className="text-gray-600">Built with React, TypeScript, and modern web technologies for reliability and performance.</p>
              </div>
              <div>
                <h3 className="font-medium">Support</h3>
                <p className="text-gray-600">For support and documentation, please contact your system administrator.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
