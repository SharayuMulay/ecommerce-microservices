import { useQuery } from '@tanstack/react-query'
import { orderApi } from '../services/api'
export const useOrders = (page = 0, size = 10) =>
  useQuery({ queryKey: ['orders', page, size], queryFn: () => orderApi.getMyOrders({ page, size }).then(r => r.data.data) })
export const useOrder = (id) =>
  useQuery({ queryKey: ['order', id], queryFn: () => orderApi.getById(id).then(r => r.data.data), enabled: !!id })
