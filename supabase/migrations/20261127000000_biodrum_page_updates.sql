update public.products
set minimum_capacity = 5,
    maximum_capacity = 10000,
    installation_type = 'Above ground, underground or on terrace'
where slug = 'biodrum-mbbr-stp';

update public.product_variants v
set model_name = 'PESPLBIO-' || v.capacity_kld::int::text
from public.products p
where v.product_id = p.id
  and p.slug = 'biodrum-mbbr-stp'
  and v.is_standard = true;
