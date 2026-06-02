import { create } from 'zustand'

const useCartStore = create((set) => ({
  cartItems: [],
  isOpen: false,

  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

  openCart: () => set({ isOpen: true }),

  addToCart: (product) =>
    set((state) => {
      const key = `${product.id}-${product.color}-${product.size}`
      const existing = state.cartItems.find((item) => item.key === key)
      if (existing) {
        return {
          cartItems: state.cartItems.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + 1 } : item
          ),
        }
      }
      return {
        cartItems: [...state.cartItems, { ...product, key, quantity: 1 }],
      }
    }),

  removeFromCart: (key) =>
    set((state) => ({
      cartItems: state.cartItems.filter((item) => item.key !== key),
    })),

  updateQuantity: (key, quantity) =>
    set((state) => ({
      cartItems:
        quantity <= 0
          ? state.cartItems.filter((item) => item.key !== key)
          : state.cartItems.map((item) =>
              item.key === key ? { ...item, quantity } : item
            ),
    })),

  clearCart: () => set({ cartItems: [] }),
}))

export default useCartStore
