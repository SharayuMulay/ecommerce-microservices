const CFG = {
  PENDING:              ['bg-yellow-100 text-yellow-700',  'Pending'            ],
  INVENTORY_CHECKING:   ['bg-blue-100 text-blue-700',      'Checking Inventory' ],
  INVENTORY_RESERVED:   ['bg-blue-100 text-blue-700',      'Inventory Reserved' ],
  PAYMENT_PROCESSING:   ['bg-purple-100 text-purple-700',  'Payment Processing' ],
  PAYMENT_COMPLETED:    ['bg-purple-100 text-purple-700',  'Payment Done'       ],
  CONFIRMED:            ['bg-green-100 text-green-700',    'Confirmed'          ],
  SHIPPED:              ['bg-indigo-100 text-indigo-700',  'Shipped'            ],
  DELIVERED:            ['bg-green-100 text-green-700',    'Delivered'          ],
  CANCELLED:            ['bg-red-100 text-red-700',        'Cancelled'          ],
  REFUNDED:             ['bg-gray-100 text-gray-700',      'Refunded'           ],
}
export default function OrderStatusBadge({ status }) {
  const [cls, label] = CFG[status] || ['bg-gray-100 text-gray-700', status]
  return <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${cls}`}>{label}</span>
}
