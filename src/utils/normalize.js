export const normalizeList = (value) => {
  if (Array.isArray(value)) {
    return value
  }

  if (value && Array.isArray(value.data)) {
    return value.data
  }

  return []
}

export const normalizeProduct = (product) => {
  if (!product) return product

  return {
    ...product,
    product_images: normalizeList(product.product_images),
  }
}

export const normalizeCart = (cart) => {
  if (!cart) return cart

  return {
    ...cart,
    items: normalizeList(cart.items).map((item) => ({
      ...item,
      product: normalizeProduct(item.product),
    })),
  }
}

export const normalizeWishlist = (wishlist) => {
  if (!wishlist) return wishlist

  return {
    ...wishlist,
    items: normalizeList(wishlist.items).map((item) => ({
      ...item,
      product: normalizeProduct(item.product),
    })),
  }
}

export const normalizeOrder = (order) => {
  if (!order) return order

  return {
    ...order,
    items: normalizeList(order.items).map((item) => ({
      ...item,
      product: normalizeProduct(item.product),
    })),
  }
}
