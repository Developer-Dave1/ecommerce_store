import type { Client } from 'pg';
import * as ProductModel from '../models/productModels';
import type { Product, ProductRow, ProductUpdate } from '../types/productTypes';

export function validNameLength(product_name: Product['product_name']): void {
  if (product_name.length > 50) {
    throw new Error(`Product name is too long. Maximum 50 characters.`);
  } else if (product_name.length < 3) {
    throw new Error(`Product name is too short. Minimum 3 characters.`);
  }
}

export async function createProduct(
  client: Pick<Client, 'query'>,
  product_name: Product['product_name'],
  price: ProductUpdate['price'],
  quantity: Product['quantity']
): Promise<ProductRow> {
  validNameLength(product_name);

  const doesNotExist = await ProductModel.productDoesntExist(client, product_name);
  if (!doesNotExist) {
    throw new Error(`A product with the name "${product_name}" already exists.`);
  }

  if (price <= 0 || quantity <= 0) {
    throw new Error(`Price and quantity values must be greater than 0.`);
  }

  return await ProductModel.addProduct(client, product_name, price, quantity);
}

export async function deleteProduct(
  client: Pick<Client, 'query'>,
  productID: Product['id']
): Promise<ProductRow | null> {
  const product = await ProductModel.getProductByID(client, productID);
  if (!product) {
    throw new Error(`Product with ID ${productID} does not exist.`);
  }
  return ProductModel.deleteProduct(client, productID);
}

export async function renameProduct(
  client: Pick<Client, 'query'>,
  productID: Product['id'],
  newName: Product['product_name']
): Promise<ProductRow | null | undefined> {
  const doesNotExist = await ProductModel.productDoesntExist(client, newName);
  if (!doesNotExist) {
    throw new Error(`A product with the name "${newName}" already exists.`);
  }

  validNameLength(newName);

  return await ProductModel.changeProductName(client, productID, newName);
}

export async function changePrice(
  client: Pick<Client, 'query'>,
  productID: Product['id'],
  newPrice: ProductUpdate['price']
): Promise<ProductRow | null | undefined> {
  if (newPrice <= 0) {
    throw new Error('New price must be greater than 0.');
  }

  const product = await ProductModel.getProductByID(client, productID);
  if (!product) {
    throw new Error(`Product with ID ${productID} does not exist.`);
  }

  return ProductModel.changePrice(client, productID, newPrice);
}

export async function changeQuantity(
  client: Pick<Client, 'query'>,
  productID: Product['id'],
  newQuantity: Product['quantity']
): Promise<ProductRow | null | undefined> {
  if (newQuantity < 0) {
    throw new Error(`The new quantity must be equal to or greater than 0.`);
  }

  const product = await ProductModel.getProductByID(client, productID);
  if (!product) {
    throw new Error(`Product with ID ${productID} does not exist.`);
  }

  return ProductModel.changeQuantity(client, productID, newQuantity);
}

export async function amountInStock(
  client: Pick<Client, 'query'>,
  productID: Product['id']
): Promise<number | null> {
  return await ProductModel.amountInStock(client, productID);
}

export async function getProductName(
  client: Pick<Client, 'query'>,
  productID: Product['id']
): Promise<string | null> {
  return await ProductModel.getProductName(client, productID);
}

export async function getAllProducts(client: Pick<Client, 'query'>): Promise<ProductRow[]> {
  return await ProductModel.getAllProducts(client);
}
