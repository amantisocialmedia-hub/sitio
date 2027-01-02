-- Solo pedidos con enlace identificado. Una fila por pedido antes de agrupar.
select c.code, o.payment_method, o.currency,
  count(*) filter (where o.status='paid') as ventas,
  coalesce(sum(o.total) filter (where o.status='paid'),0) as cobrado,
  count(*) filter (where o.status='pending') as pendientes,
  count(*) filter (where o.status='refunded') as reembolsados
from public.order_campaigns c join public.orders o on o.id=c.order_id
where o.payment_method in ('paypal','spei')
group by c.code,o.payment_method,o.currency order by cobrado desc;
