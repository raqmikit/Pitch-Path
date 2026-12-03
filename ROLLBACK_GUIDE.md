# Rollback
Keep original pitch-path.zip and database backups. Revert application to original archive if staging fails. Do not delete new Supabase records; export them and reconcile changes before switching back to Firebase. SQL migration is additive; do not drop history or RPC while new application uses them. Legacy cloud service is preserved for reference, not automatically activated.
