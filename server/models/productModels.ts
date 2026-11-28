import type { QueryClient } from '../types/dbTypes';
import type { Product, ProductUpdate } from '../../sharedTypes/productTypes';
import type { ProductRow } from '../types/modelTypes';

function describeError(error: unknown): string {
  return error instanceof Error ? `${error.name} - ${error.message}` : String(error);
}

export async function updateProduct(
  client: QueryClient,
  productID: Product['id'],
  values: ProductUpdate
): Promise<ProductRow | null> {
  try {
    const result = await client.query<ProductRow>(
      `UPDATE products
       SET product_name = $1, price = $2, quantity = $3, description = $4
       WHERE id = $5
       RETURNING *`,
      [values.product_name, values.price, values.quantity, values.description, productID]
    );

    return result.rows[0] || null;
  } catch (error) {
    console.error(`Error updating product ID ${productID}. ${describeError(error)}`);
    throw error;
  }
}

export async function addProduct(
  client: QueryClient,
  productName: Product['product_name'],
  price: ProductUpdate['price'],
  quantity: Product['quantity'],
  productType: Product['product_type'],
  description: Product['description']
): Promise<ProductRow> {
  try {
    const query = `INSERT INTO products (product_name, price, quantity, product_type, description)
      VALUES ($1, $2, $3, $4, $5) RETURNING *`;
    const params = [productName, price, quantity, productType, description];
    const result = await client.query<ProductRow>(query, params);
    console.log(`${productName} has been added into the system.`);
    return result.rows[0];
  } catch (error) {
    console.error(`Error adding product ${productName}. ${describeError(error)}`);
    throw error;
  }
}

export async function deleteProduct(
  client: QueryClient,
  productID: Product['id']
): Promise<ProductRow | null> {
  try {
    const nameQuery = await client.query<Pick<Product, 'product_name'>>(`SELECT product_name FROM products WHERE id = $1`, [productID]);
    const productName = nameQuery.rows[0]?.product_name;

    const result = await client.query<ProductRow>('DELETE FROM products WHERE id = $1 RETURNING *', [productID]);

    if (result.rowCount === 0) {
      console.warn(`Product ${productName} not found. Nothing deleted.`);
      return null;
    }
    console.log(`Product ${productName} was deleted.`);
    return result.rows[0];
  } catch (error) {
    console.error(`Error deleting product ID ${productID}. ${describeError(error)}`);
    throw error;
  }
}

export async function changeProductName(
  client: QueryClient,
  productID: Product['id'],
  newName: Product['product_name']
): Promise<ProductRow | null | undefined> {
  try {
    const nameQuery = await client.query<Pick<Product, 'product_name'>>(`SELECT product_name FROM products WHERE id = $1`, [productID]);
    if (nameQuery.rowCount === 0) {
      console.warn(`No product found with ID ${productID}`);
      return null;
    }

    const originalName = nameQuery.rows[0].product_name;

    const result = await client.query<ProductRow>(
      'UPDATE products SET product_name = $1 WHERE id = $2 RETURNING *',
      [newName, productID]
    );

    console.log(`"${originalName}" has been renamed to "${newName}".`);
    return result.rows[0];
  } catch (error) {
    console.error(`Error renaming product ID ${productID}. ${describeError(error)}`);
    throw error;
  }
}

export async function changePrice(
  client: QueryClient,
  productID: Product['id'],
  newPrice: ProductUpdate['price']
): Promise<ProductRow | null | undefined> {
  try {
    const productQuery = await client.query<Pick<Product, 'price' | 'product_name'>>(
      'SELECT price, product_name FROM products WHERE id = $1',
      [productID]
    );

    if (productQuery.rowCount === 0) {
      console.warn(`No product found with ID ${productID}`);
      return null;
    }

    const { price: oldPrice, product_name: productName } = productQuery.rows[0];

    const result = await client.query<ProductRow>(
      'UPDATE products SET price = $1 WHERE id = $2 RETURNING *',
      [newPrice, productID]
    );

    console.log(`${productName} price changed from ${oldPrice} to ${newPrice}.`);
    return result.rows[0];
  } catch (error) {
    console.error(`Error changing price for product ID ${productID}. ${describeError(error)}`);
    throw error;
  }
}

export async function changeQuantity(
  client: QueryClient,
  productID: Product['id'],
  newQuantity: Product['quantity']
): Promise<ProductRow | null | undefined> {
  try {
    const productQuery = await client.query<Pick<Product, 'product_name' | 'quantity'>>(
      'SELECT product_name, quantity FROM products WHERE id = $1',
      [productID]
    );

    if (productQuery.rowCount === 0) {
      console.warn(`No product found with ID ${productID}`);
      return null;
    }

    const oldQuantity = productQuery.rows[0].quantity;
    const productName = productQuery.rows[0].product_name;

    const result = await client.query<ProductRow>(
      'UPDATE products SET quantity = $1 WHERE id = $2 RETURNING *',
      [newQuantity, productID]
    );

    console.log(`Quantity of ${productName} changed from ${oldQuantity} to ${newQuantity}.`);
    return result.rows[0];
  } catch (error) {
    console.error(`Error changing quantity for product ID ${productID}. ${describeError(error)}`);
    throw error;
  }
}

export async function amountInStock(
  client: QueryClient,
  productID: Product['id']
): Promise<number | null> {
  try {
    const result = await client.query<Pick<Product, 'product_name' | 'quantity'>>(
      'SELECT product_name, quantity FROM products WHERE id = $1',
      [productID]
    );

    if (result.rowCount === 0) {
      console.warn(`No product found with ID ${productID}`);
      return null;
    }

    const productName = result.rows[0].product_name;
    const quantity = result.rows[0].quantity;

    console.log(`${productName} (ID ${productID}) has ${quantity} in stock.`);
    return quantity;
  } catch (error) {
    console.error(`Error retrieving stock for product ID ${productID}. ${describeError(error)}`);
    throw error;
  }
}

export async function getProductName(
  client: QueryClient,
  productID: Product['id']
): Promise<string | null> {
  try {
    const result = await client.query<Pick<Product, 'product_name'>>('SELECT product_name FROM products WHERE id = $1', [productID]);

    if (result.rowCount === 0) {
      console.warn(`No product found with ID ${productID}`);
      return null;
    }

    return result.rows[0].product_name;
  } catch (error) {
    console.error(`Error getting name for product ID ${productID}. ${describeError(error)}`);
    throw error;
  }
}

export async function isInStock(
  client: QueryClient,
  productID: Product['id']
): Promise<boolean | null> {
  try {
    const result = await client.query<Pick<Product, 'quantity'>>(
      'SELECT quantity FROM products WHERE id = $1',
      [productID]
    );

    if (result.rowCount === 0) {
      console.warn(`No product found with ID ${productID}`);
      return null;
    }

    return result.rows[0].quantity > 0;
  } catch (error) {
    console.log(`Error checking stock for product ID ${productID}. ${describeError(error)}`);
    throw error;
  }
}

export async function productsInStock(
  client: QueryClient
): Promise<string[]> {
  try {
    const result = await client.query<ProductRow>('SELECT * FROM products WHERE quantity > 0');

    if (result.rowCount === 0) {
      console.warn(`There are no products in stock.`);
      return [];
    }

    const names = result.rows.map(product => product.product_name);
    console.log(names);
    console.log(`Products in stock: ${names.join(', ')}`);
    return names;
  } catch (error) {
    console.error(`Error retrieving products in stock. ${describeError(error)}`);
    throw error;
  }
}

export async function getProductByID(
  client: QueryClient,
  productID: Product['id']
): Promise<ProductRow | null> {
  try {
    const result = await client.query<ProductRow>('SELECT * FROM products WHERE id = $1', [productID]);

    if (result.rowCount === 0) {
      console.warn(`No product found with ID ${productID}`);
      return null;
    }

    return result.rows[0];
  } catch (error) {
    console.error(`Error fetching product by ID ${productID}. ${describeError(error)}`);
    throw error;
  }
}

export async function getAllProducts(
  client: QueryClient
): Promise<ProductRow[]> {
  try {
    const result = await client.query<ProductRow>('SELECT * FROM products ORDER BY product_name ASC');

    if (result.rowCount === 0) {
      console.warn(`There are no products in the store.`);
      return [];
    }

    return result.rows;
  } catch (error) {
    console.error(`Error retrieving all products. ${describeError(error)}`);
    throw error;
  }
}

export async function productDoesntExist(
  client: QueryClient,
  product_name: Product['product_name']
): Promise<boolean> {
  try {
    const databaseQuery = await client.query<Pick<Product, 'id'>>('SELECT id FROM products WHERE product_name = $1', [product_name]);

    if (databaseQuery.rowCount === 0) {
      return true;
    } else {
      console.warn(`There is already a product with the name ${product_name}`);
      return false;
    }

  } catch (error) {
    console.error(`There was an error checking if ${product_name} exists in the system.`);
    console.error(`${describeError(error)}`);
    throw error;
  }
}

export async function getProductByType(
  client: QueryClient,
  product_type: Product['product_type']
): Promise<ProductRow[] | null> {
  try {
    const databaseQuery = await client.query<ProductRow>('SELECT * FROM products WHERE product_type = $1', [product_type]);
    if (databaseQuery.rowCount === 0) {
      console.warn(`There are no products for the product type ${product_type}`);
      return null;
    }

    return databaseQuery.rows;

  } catch (error) {
    console.error(`There was an error finding product type ${product_type} in the system.`);
    console.error(`${describeError(error)}`);
    throw error;
  }
}

export async function changeProductDescription(
  client: QueryClient,
  product_id: Product['id'],
  description: Product['description']
): Promise<true | null> {
  try {
    const databaseQuery = await client.query('UPDATE products SET description = $2 WHERE id = $1', [product_id, description]);
    if (databaseQuery.rowCount === 0) {
      console.warn(`There are no products with that id: ${product_id}`);
      return null;
    }

    return true;

  } catch (error) {
    console.error(`There was an error changing the product desription in the system.`);
    console.error(`${describeError(error)}`);
    throw error;
  }
}
