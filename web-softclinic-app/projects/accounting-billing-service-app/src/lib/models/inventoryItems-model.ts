export class inventoryItems {
    id: string;
    billId: string;
    itemId: string;
    itemName: string;
    batchId: string;
    batchNumber: string;
    expiryDate: any;
    expiryDateShow: string;
    quantity: number;
    rate: number;
    taxAmount: number = 0;
    totalAmount: number;
    searchType: String;
    filterSearchData: any;
    iseditmode: boolean;
    closingStockId: string;
    closingstockQuantity: number;
}