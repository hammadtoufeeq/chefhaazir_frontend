// Same lists as the backend (constants/grocery.js)
export const groceryCategories = ['Atta & Rice', 'Meat & Chicken', 'Vegetables', 'Fruits', 'Spices & Masala', 'Dairy & Eggs', 'Oil & Ghee', 'Daal & Pulses', 'Other']

// Delivery rule from the backend settings: free at Rs 500 and above, otherwise Rs 150
export const FREE_DELIVERY_FROM = 500
export const DELIVERY_FEE = 150

// A small emoji and tint per category, used on item cards and filter chips
export const categoryStyle = {
    'Atta & Rice': { emoji: '🌾', tint: 'bg-[#F6EBD3]' },
    'Meat & Chicken': { emoji: '🍗', tint: 'bg-[#F7DED6]' },
    'Vegetables': { emoji: '🧅', tint: 'bg-[#E3EEDC]' },
    'Fruits': { emoji: '🍋', tint: 'bg-[#F7F0CF]' },
    'Spices & Masala': { emoji: '🌶️', tint: 'bg-[#F9E1D3]' },
    'Dairy & Eggs': { emoji: '🥚', tint: 'bg-[#EEF0EC]' },
    'Oil & Ghee': { emoji: '🫙', tint: 'bg-[#F5E9C8]' },
    'Daal & Pulses': { emoji: '🫘', tint: 'bg-[#F1E2D2]' },
    'Other': { emoji: '🧂', tint: 'bg-[#ECE7DF]' }
}

// Real images for each category (Unsplash IDs)
export const categoryImage = {
    'Atta & Rice': 'https://images.unsplash.com/photo-1604719312566-8912e9227c6a?auto=format&fit=crop&q=80&w=800',
    'Meat & Chicken': 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&q=80&w=800',
    'Vegetables': 'https://images.unsplash.com/photo-1597362925123-77861d3fbac7?auto=format&fit=crop&q=80&w=800',
    'Fruits': 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&q=80&w=800',
    'Spices & Masala': 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&q=80&w=800',
    'Dairy & Eggs': 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&q=80&w=800',
    'Oil & Ghee': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=800',
    'Daal & Pulses': 'https://images.unsplash.com/photo-1515543904379-3d757afe72e4?auto=format&fit=crop&q=80&w=800',
    'Other': 'https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&q=80&w=800'
}