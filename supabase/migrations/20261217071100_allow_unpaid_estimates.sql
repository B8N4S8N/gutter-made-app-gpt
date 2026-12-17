alter table public.gm_documents drop constraint gm_documents_check, add constraint gm_payment_invoice_only check(offline_method is null or (offline_method in ('Cash','Check') and kind='Invoice'));
