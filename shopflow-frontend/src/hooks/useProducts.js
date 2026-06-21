import { useQuery } from '@tanstack/react-query'
import { productApi } from '../services/api'
export const useProducts = (filters = {}) =>
  useQuery({ queryKey: ['products', filters], queryFn: () => productApi.getAll(filters).then(r => r.data.data), staleTime: 300000 })
export const useProduct = (id) =>
  useQuery({ queryKey: ['product', id], queryFn: () => productApi.getById(id).then(r => r.data.data), enabled: !!id })
