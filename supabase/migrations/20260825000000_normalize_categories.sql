begin;

update transactions
set category = case
  when kind = 'expense' and category in ('rent', 'electricity', 'water', 'phone', 'internet', 'utilities') then 'rent'
  when kind = 'expense' and category = 'clothing' then 'grooming'
  when kind = 'expense' and category in ('gift', 'gifting') then 'gifting'
  when kind = 'expense' and category = 'travel' then 'transport'
  when kind = 'income' and category = 'freelance' then 'other'
  when kind = 'income' and category = 'returns' then 'returns'
  when kind = 'income' and category = 'interest' then 'interest'
  when kind = 'investment' and category = 'sip' then 'mutual_funds'
  else category
end
where
  (kind = 'expense' and category in ('rent', 'electricity', 'water', 'phone', 'internet', 'utilities', 'clothing', 'gift', 'gifting', 'travel'))
  or (kind = 'income' and category in ('freelance', 'returns', 'interest'))
  or (kind = 'investment' and category = 'sip');

with normalized_budget_limits as (
  select
    id,
    user_id,
    month,
    category as original_category,
    case
      when category in ('rent', 'electricity', 'water', 'phone', 'internet', 'utilities') then 'rent'
      when category = 'clothing' then 'grooming'
      when category = 'gift' then 'gifting'
      when category = 'travel' then 'transport'
      when category = 'sip' then 'mutual_funds'
      else category
    end as normalized_category,
    limit_amount,
    created_at
  from budget_limits
),
affected_budget_groups as (
  select
    user_id,
    month,
    normalized_category,
    sum(limit_amount) as merged_limit_amount,
    count(*) as row_count,
    bool_or(normalized_category <> original_category) as has_category_change
  from normalized_budget_limits
  group by user_id, month, normalized_category
  having count(*) > 1 or bool_or(normalized_category <> original_category)
),
preferred_budget_limits as (
  select distinct on (n.user_id, n.month, n.normalized_category)
    n.id,
    n.user_id,
    n.month,
    n.normalized_category,
    a.merged_limit_amount
  from normalized_budget_limits n
  join affected_budget_groups a
    on a.user_id = n.user_id
    and a.month = n.month
    and a.normalized_category = n.normalized_category
  order by n.user_id, n.month, n.normalized_category, n.created_at desc, n.id desc
)
update budget_limits b
set limit_amount = p.merged_limit_amount
from preferred_budget_limits p
where b.id = p.id;

with normalized_budget_limits as (
  select
    id,
    user_id,
    month,
    case
      when category in ('rent', 'electricity', 'water', 'phone', 'internet', 'utilities') then 'rent'
      when category = 'clothing' then 'grooming'
      when category = 'gift' then 'gifting'
      when category = 'travel' then 'transport'
      when category = 'sip' then 'mutual_funds'
      else category
    end as normalized_category,
    created_at
  from budget_limits
),
affected_budget_groups as (
  select user_id, month, normalized_category
  from normalized_budget_limits
  group by user_id, month, normalized_category
  having count(*) > 1
),
preferred_budget_limits as (
  select distinct on (n.user_id, n.month, n.normalized_category)
    n.id
  from normalized_budget_limits n
  join affected_budget_groups a
    on a.user_id = n.user_id
    and a.month = n.month
    and a.normalized_category = n.normalized_category
  order by n.user_id, n.month, n.normalized_category, n.created_at desc, n.id desc
)
delete from budget_limits b
using normalized_budget_limits n
join affected_budget_groups a
  on a.user_id = n.user_id
  and a.month = n.month
  and a.normalized_category = n.normalized_category
left join preferred_budget_limits p
  on p.id = n.id
where b.id = n.id
  and p.id is null;

update budget_limits
set category = case
  when category in ('rent', 'electricity', 'water', 'phone', 'internet', 'utilities') then 'rent'
  when category = 'clothing' then 'grooming'
  when category = 'gift' then 'gifting'
  when category = 'travel' then 'transport'
  when category = 'sip' then 'mutual_funds'
  else category
end
where category in ('rent', 'electricity', 'water', 'phone', 'internet', 'utilities', 'clothing', 'gift', 'travel', 'sip');

-- Validation: review normalized transaction counts.
select kind, category, count(*) as row_count
from transactions
group by kind, category
order by kind, category;

-- Validation: this should return zero rows.
select kind, category, count(*) as row_count
from transactions
where
  (kind = 'expense' and category not in ('rent', 'food', 'snacks', 'transport', 'fuel', 'health', 'entertainment', 'grooming', 'gifting', 'misc'))
  or (kind = 'income' and category not in ('salary', 'gift', 'returns', 'interest', 'other'))
  or (kind = 'investment' and category not in ('mutual_funds', 'stocks', 'crypto', 'fd', 'rd', 'other'))
  or kind not in ('income', 'expense', 'investment')
group by kind, category
order by kind, category;

-- Validation: this should return zero rows.
select category, count(*) as row_count
from budget_limits
where category not in (
  'rent', 'food', 'snacks', 'transport', 'fuel', 'health', 'entertainment', 'grooming', 'gifting', 'misc',
  'salary', 'gift', 'returns', 'interest', 'other',
  'mutual_funds', 'stocks', 'crypto', 'fd', 'rd'
)
group by category
order by category;

commit;
