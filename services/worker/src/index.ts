/** Architecture only: no runner or queue is started in Task 001. */
export interface DurableJob {
  id: string;
  kind:
    | "validate_activity"
    | "resolve_battle"
    | "deliver_outbox"
    | "delete_private_data";
  entityId: string;
  attempts: number;
  availableAt: string;
}
export interface JobStore {
  lease(workerId: string, leaseSeconds: number): Promise<DurableJob | null>;
  complete(jobId: string, workerId: string): Promise<void>;
  retry(jobId: string, workerId: string, availableAt: string): Promise<void>;
}
