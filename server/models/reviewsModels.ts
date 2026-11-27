import type { QueryClient } from '../types/dbTypes';
import type { Review } from '../../sharedTypes/reviewTypes';
import type { ReviewRow } from '../types/modelTypes';

export async function getProductReviews(
  client: QueryClient,
  productID: NonNullable<Review['product_id']>
): Promise<ReviewRow[]> {
  try {
    const databaseQuery = await client.query<ReviewRow>(
      'SELECT * FROM reviews WHERE product_id = $1 ORDER BY created_at DESC;',
      [productID]
    );

    if (databaseQuery.rowCount === 0) {
      console.warn(`There are no reviews for product ID ${productID}.`);
    }
    return databaseQuery.rows;
  } catch (error) {
    console.error('There was an error getting product reviews from the DB.');
    console.error(error instanceof Error ? `${error.name} - ${error.message}` : error);
    throw error;
  }
}

export async function postReview(
  client: QueryClient,
  productID: NonNullable<Review['product_id']>,
  userID: NonNullable<Review['user_id']>,
  comment: Review['comment'],
  username: Review['username']
): Promise<true> {
  try {
    await client.query(
      'INSERT INTO reviews (product_id, user_id, comment, username) VALUES ($1, $2, $3, $4)',
      [productID, userID, comment, username]
    );
    console.log('comment added to database');

    return true;
  } catch (error) {
    console.error('There was an error adding the review to the database.');
    console.error(error instanceof Error ? `${error.name} - ${error.message}` : error);
    throw error;
  }
}

export async function deleteReview(
  client: QueryClient,
  user_id: NonNullable<Review['user_id']>,
  product_id: NonNullable<Review['product_id']>
): Promise<void> {
  try {
    const databaseQuery = await client.query(
      'DELETE FROM reviews WHERE user_id = $1 AND product_id =$2',
      [user_id, product_id]
    );

    if (databaseQuery.rowCount === 0) {
      console.warn(`No review found for user ${user_id} and product ${product_id}.`);
    } else {
      console.log(`Review for user ${user_id} and product ${product_id} has been deleted.`);
    }
  } catch (error) {
    const detail = error instanceof Error ? `${error.name} -  ${error.message}` : String(error);
    console.error(`There was an error deleting the review. ${detail}`);
    throw error;
  }
}

export async function getReviewsFromUserForSpecificProduct(
  client: QueryClient,
  user_id: NonNullable<Review['user_id']>,
  productID: NonNullable<Review['product_id']>
): Promise<ReviewRow[]> {
  try {
    const databaseQuery = await client.query<ReviewRow>(
      'SELECT * FROM reviews WHERE user_id = $1 AND product_id = $2 ORDER BY created_at DESC;',
      [user_id, productID]
    );

    return databaseQuery.rows;
  } catch (error) {
    console.error('There was an error retrieving reviews for the specified user and the specified product.');
    throw error;
  }
}
