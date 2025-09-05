import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Printer, Download } from "lucide-react";
import { Sale } from "@shared/pos-types";

interface ReceiptProps {
  sale: Sale;
  onPrint?: () => void;
}

export default function Receipt({ sale, onPrint }: ReceiptProps) {
  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Receipt - ${sale.receiptNumber}</title>
            <style>
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { font-family: 'Courier New', monospace; font-size: 12px; line-height: 1.4; }
              .receipt { width: 80mm; margin: 0 auto; padding: 10px; }
              .header { text-align: center; margin-bottom: 20px; }
              .store-name { font-size: 16px; font-weight: bold; }
              .store-info { font-size: 10px; margin-top: 5px; }
              .receipt-info { margin: 15px 0; }
              .items { margin: 15px 0; }
              .item { display: flex; justify-content: space-between; margin: 2px 0; }
              .item-name { flex: 1; }
              .item-qty { width: 30px; text-align: center; }
              .item-price { width: 60px; text-align: right; }
              .totals { margin: 15px 0; }
              .total-line { display: flex; justify-content: space-between; margin: 2px 0; }
              .total-line.final { font-weight: bold; border-top: 1px solid #000; padding-top: 5px; }
              .footer { text-align: center; margin-top: 20px; font-size: 10px; }
              .separator { border-top: 1px dashed #000; margin: 10px 0; }
              @media print {
                .no-print { display: none; }
                .receipt { width: auto; }
              }
            </style>
          </head>
          <body>
            <div class="receipt">
              ${generateReceiptHTML(sale)}
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
    onPrint?.();
  };

  const downloadReceipt = () => {
    const receiptHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt - ${sale.receiptNumber}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Courier New', monospace; font-size: 12px; line-height: 1.4; padding: 20px; }
            .receipt { width: 80mm; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 20px; }
            .store-name { font-size: 16px; font-weight: bold; }
            .store-info { font-size: 10px; margin-top: 5px; }
            .receipt-info { margin: 15px 0; }
            .items { margin: 15px 0; }
            .item { display: flex; justify-content: space-between; margin: 2px 0; }
            .item-name { flex: 1; }
            .item-qty { width: 30px; text-align: center; }
            .item-price { width: 60px; text-align: right; }
            .totals { margin: 15px 0; }
            .total-line { display: flex; justify-content: space-between; margin: 2px 0; }
            .total-line.final { font-weight: bold; border-top: 1px solid #000; padding-top: 5px; }
            .footer { text-align: center; margin-top: 20px; font-size: 10px; }
            .separator { border-top: 1px dashed #000; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="receipt">
            ${generateReceiptHTML(sale)}
          </div>
        </body>
      </html>
    `;

    const blob = new Blob([receiptHTML], { type: "text/html" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${sale.receiptNumber}.html`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const generateReceiptHTML = (sale: Sale) => {
    return `
      <div class="header">
        <div class="store-name">RetailPOS Store</div>
        <div class="store-info">
          123 Main Street<br>
          City, State 12345<br>
          Phone: (555) 123-4567
        </div>
      </div>
      
      <div class="separator"></div>
      
      <div class="receipt-info">
        <div><strong>Receipt #:</strong> ${sale.receiptNumber}</div>
        <div><strong>Date:</strong> ${new Date(sale.timestamp).toLocaleDateString()}</div>
        <div><strong>Time:</strong> ${new Date(sale.timestamp).toLocaleTimeString()}</div>
        <div><strong>Cashier:</strong> ${sale.cashierName}</div>
        ${sale.customer ? `<div><strong>Customer:</strong> ${sale.customer.name}</div>` : ""}
      </div>
      
      <div class="separator"></div>
      
      <div class="items">
        <div class="item" style="font-weight: bold;">
          <div class="item-name">Item</div>
          <div class="item-qty">Qty</div>
          <div class="item-price">Price</div>
        </div>
        ${sale.items
          .map(
            (item) => `
          <div class="item">
            <div class="item-name">${item.product.name}</div>
            <div class="item-qty">${item.quantity}</div>
            <div class="item-price">$${item.subtotal.toFixed(2)}</div>
          </div>
          ${
            item.discount > 0
              ? `
            <div class="item">
              <div class="item-name">  Discount (${item.discount}%)</div>
              <div class="item-qty"></div>
              <div class="item-price">-$${((item.quantity * item.product.price * item.discount) / 100).toFixed(2)}</div>
            </div>
          `
              : ""
          }
        `,
          )
          .join("")}
      </div>
      
      <div class="separator"></div>
      
      <div class="totals">
        <div class="total-line">
          <span>Subtotal:</span>
          <span>$${sale.subtotal.toFixed(2)}</span>
        </div>
        ${
          sale.discount > 0
            ? `
          <div class="total-line">
            <span>Discount:</span>
            <span>-$${sale.discount.toFixed(2)}</span>
          </div>
        `
            : ""
        }
        <div class="total-line">
          <span>Tax:</span>
          <span>$${sale.tax.toFixed(2)}</span>
        </div>
        <div class="total-line final">
          <span>TOTAL:</span>
          <span>$${sale.total.toFixed(2)}</span>
        </div>
        ${
          sale.paymentMethod === "cash" && sale.cashReceived
            ? `
          <div class="total-line">
            <span>Cash Received:</span>
            <span>$${sale.cashReceived.toFixed(2)}</span>
          </div>
          <div class="total-line">
            <span>Change:</span>
            <span>$${(sale.change || 0).toFixed(2)}</span>
          </div>
        `
            : ""
        }
      </div>
      
      <div class="separator"></div>
      
      <div class="footer">
        <div>Payment Method: ${sale.paymentMethod.toUpperCase()}</div>
        <div style="margin-top: 10px;">Thank you for your business!</div>
        <div>Visit us again soon</div>
        ${
          sale.customer
            ? `
          <div style="margin-top: 10px;">
            Loyalty Points Earned: ${Math.floor(sale.total / 10)}<br>
            Total Points: ${sale.customer.loyaltyPoints + Math.floor(sale.total / 10)}
          </div>
        `
            : ""
        }
      </div>
    `;
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardContent className="p-6">
        {/* Receipt Preview */}
        <div className="font-mono text-sm space-y-4">
          <div className="text-center">
            <h2 className="text-lg font-bold">RetailPOS Store</h2>
            <div className="text-xs text-gray-600">
              123 Main Street
              <br />
              City, State 12345
              <br />
              Phone: (555) 123-4567
            </div>
          </div>

          <Separator />

          <div className="space-y-1">
            <div className="flex justify-between">
              <span className="font-semibold">Receipt #:</span>
              <span>{sale.receiptNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold">Date:</span>
              <span>{new Date(sale.timestamp).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold">Time:</span>
              <span>{new Date(sale.timestamp).toLocaleTimeString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-semibold">Cashier:</span>
              <span>{sale.cashierName}</span>
            </div>
            {sale.customer && (
              <div className="flex justify-between">
                <span className="font-semibold">Customer:</span>
                <span>{sale.customer.name}</span>
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between font-semibold">
              <span>Item</span>
              <span>Qty</span>
              <span>Price</span>
            </div>
            {sale.items.map((item, index) => (
              <div key={index} className="space-y-1">
                <div className="flex justify-between">
                  <span className="flex-1 truncate">{item.product.name}</span>
                  <span className="w-12 text-center">{item.quantity}</span>
                  <span className="w-16 text-right">
                    ${item.subtotal.toFixed(2)}
                  </span>
                </div>
                {item.discount > 0 && (
                  <div className="flex justify-between text-sm text-gray-600">
                    <span className="flex-1 pl-4">
                      Discount ({item.discount}%)
                    </span>
                    <span className="w-12"></span>
                    <span className="w-16 text-right">
                      -$
                      {(
                        (item.quantity * item.product.price * item.discount) /
                        100
                      ).toFixed(2)}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          <Separator />

          <div className="space-y-1">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>${sale.subtotal.toFixed(2)}</span>
            </div>
            {sale.discount > 0 && (
              <div className="flex justify-between">
                <span>Discount:</span>
                <span>-${sale.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Tax:</span>
              <span>${sale.tax.toFixed(2)}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-bold text-lg">
              <span>TOTAL:</span>
              <span>${sale.total.toFixed(2)}</span>
            </div>
            {sale.paymentMethod === "cash" && sale.cashReceived && (
              <>
                <div className="flex justify-between">
                  <span>Cash Received:</span>
                  <span>${sale.cashReceived.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Change:</span>
                  <span>${(sale.change || 0).toFixed(2)}</span>
                </div>
              </>
            )}
          </div>

          <Separator />

          <div className="text-center text-xs text-gray-600 space-y-2">
            <div>Payment Method: {sale.paymentMethod.toUpperCase()}</div>
            <div>Thank you for your business!</div>
            <div>Visit us again soon</div>
            {sale.customer && (
              <div className="mt-2">
                Loyalty Points Earned: {Math.floor(sale.total / 10)}
                <br />
                Total Points:{" "}
                {sale.customer.loyaltyPoints + Math.floor(sale.total / 10)}
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-6">
          <Button onClick={handlePrint} className="flex-1">
            <Printer className="w-4 h-4 mr-2" />
            Print Receipt
          </Button>
          <Button
            onClick={downloadReceipt}
            variant="outline"
            className="flex-1"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
