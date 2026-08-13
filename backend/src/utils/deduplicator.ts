/**
 * In-memory message deduplication store with TTL expiration.
 * Prevents processing duplicate Meta WhatsApp webhook notifications (e.g. retry dispatches).
 */
class MessageDeduplicator {
  private processedIds = new Map<string, number>();
  private readonly ttlMs: number;

  constructor(ttlMinutes = 15) {
    this.ttlMs = ttlMinutes * 60 * 1000;
  }

  public isDuplicate(messageId: string): boolean {
    if (!messageId) return false;
    this.cleanup();
    
    if (this.processedIds.has(messageId)) {
      return true;
    }
    
    this.processedIds.set(messageId, Date.now());
    return false;
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [id, timestamp] of this.processedIds.entries()) {
      if (now - timestamp > this.ttlMs) {
        this.processedIds.delete(id);
      }
    }
  }

  public clear(): void {
    this.processedIds.clear();
  }
}

export const messageDeduplicator = new MessageDeduplicator();
