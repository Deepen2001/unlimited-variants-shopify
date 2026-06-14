import { Router } from 'express';
import { shopify } from '../shopify.server.js';

const router = Router();

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { session } = req;
    
    const query = `
      query getAllProducts {
        products {
          edges {
            node {
              id
              title
              description
              vendor
              productType
              createdAt
              variants {
                edges {
                  node {
                    id
                    title
                    price
                    sku
                  }
                }
              }
              options {
                name
                values
              }
              images {
                edges {
                  node {
                    url
                  }
                }
              }
            }
          }
        }
      }
    `;
    
    const response = await shopify.api.graphql({
      session,
      query: query,
    });
    
    const { data, errors } = response.body;
    
    if (errors) {
      return res.status(500).json({
        error: 'GraphQL errors',
        errors: errors,
      });
    }
    
    const products = data.products.edges.map((edge) => edge.node);
    
    res.json({
      success: true,
      products: products,
      count: products.length,
    });
    
  } catch (error) {
    console.error('Error fetching products:', error.message);
    res.status(500).json({
      error: error.message,
    });
  }
});

export default router;