# Worker foundation

src/index.ts defines the future durable lease contract. No queue or background processing is running. P06 must implement atomic lease acquisition, timeout recovery, bounded retries, idempotent completion and transactional outbox behavior. A worker must never accept client-owned validation status.
