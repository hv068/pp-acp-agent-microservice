class WebhookStore {
  private urls = new Map<number, string>();

  set(jobId: number, url: string) {
    this.urls.set(jobId, url);
  }

  get(jobId: number) {
    return this.urls.get(jobId);
  }

  remove(jobId: number) {
    this.urls.delete(jobId);
  }
}

export const webhook = new WebhookStore();
