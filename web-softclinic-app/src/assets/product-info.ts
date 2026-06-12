import productInfoJson from "./productInfo.json";

export interface ProductInfoData {
  ProductName: string;
  ProductVersion: string;
  DisplayName: string;
}

/** Single place for product metadata; avoids JSON + bundler edge cases in components. */
export const productInfo: ProductInfoData = productInfoJson as ProductInfoData;
