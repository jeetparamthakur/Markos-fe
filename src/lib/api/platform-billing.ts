export const SUBSCRIPTION_STATUSES = [
  'trial',
  'active',
  'past_due',
  'cancelled',
] as const;

export type SubscriptionStatus = (typeof SUBSCRIPTION_STATUSES)[number];

export const BILLING_CYCLES = [
  'monthly',
  'quarterly',
  'annual',
  'custom',
] as const;

export type BillingCycle = (typeof BILLING_CYCLES)[number];

export const BILLING_DOCUMENT_TYPES = [
  'invoice',
  'contract',
  'receipt',
  'other',
] as const;

export type BillingDocumentType = (typeof BILLING_DOCUMENT_TYPES)[number];

export interface BillingDocumentSummary {
  id: string;
  documentType: BillingDocumentType;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  invoiceNumber: string | null;
  invoiceDate: string | null;
  amountCents: number | null;
  uploadedByEmail: string;
  createdAt: string;
}

export interface TenantSubscriptionResponse {
  organizationId: string;
  planName: string | null;
  status: SubscriptionStatus;
  billingCycle: BillingCycle | null;
  amountCents: number | null;
  currency: string;
  contractStart: string | null;
  contractEnd: string | null;
  notes: string | null;
  updatedAt: string;
  documents: BillingDocumentSummary[];
}

export interface UpdateTenantSubscriptionInput {
  planName?: string | null;
  status?: SubscriptionStatus;
  billingCycle?: BillingCycle | null;
  amountCents?: number | null;
  currency?: string;
  contractStart?: string | null;
  contractEnd?: string | null;
  notes?: string | null;
}

export interface UploadBillingDocumentInput {
  file: File;
  documentType?: BillingDocumentType;
  invoiceNumber?: string | null;
  invoiceDate?: string | null;
  amountCents?: number | null;
}

async function parseErrorMessage(response: Response): Promise<string> {
  let message = `Request failed: ${response.status}`;

  try {
    const body = (await response.json()) as { message?: string | string[] };

    if (typeof body.message === 'string') {
      message = body.message;
    } else if (Array.isArray(body.message)) {
      message = body.message.join(', ');
    }
  } catch {
    // keep default message
  }

  return message;
}

export async function getTenantSubscription(
  tenantId: string,
): Promise<TenantSubscriptionResponse> {
  const response = await fetch(`/api/platform/tenants/${tenantId}/subscription`, {
    credentials: 'include',
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  return response.json() as Promise<TenantSubscriptionResponse>;
}

export async function updateTenantSubscription(
  tenantId: string,
  input: UpdateTenantSubscriptionInput,
): Promise<TenantSubscriptionResponse> {
  const response = await fetch(`/api/platform/tenants/${tenantId}/subscription`, {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  return response.json() as Promise<TenantSubscriptionResponse>;
}

export async function uploadBillingDocument(
  tenantId: string,
  input: UploadBillingDocumentInput,
): Promise<BillingDocumentSummary> {
  const formData = new FormData();
  formData.append('file', input.file);

  if (input.documentType) {
    formData.append('documentType', input.documentType);
  }

  if (input.invoiceNumber) {
    formData.append('invoiceNumber', input.invoiceNumber);
  }

  if (input.invoiceDate) {
    formData.append('invoiceDate', input.invoiceDate);
  }

  if (input.amountCents != null) {
    formData.append('amountCents', String(input.amountCents));
  }

  const response = await fetch(
    `/api/platform/tenants/${tenantId}/billing-documents`,
    {
      method: 'POST',
      credentials: 'include',
      body: formData,
    },
  );

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  return response.json() as Promise<BillingDocumentSummary>;
}

export async function deleteBillingDocument(
  tenantId: string,
  documentId: string,
): Promise<TenantSubscriptionResponse> {
  const response = await fetch(
    `/api/platform/tenants/${tenantId}/billing-documents/${documentId}`,
    {
      method: 'DELETE',
      credentials: 'include',
    },
  );

  if (!response.ok) {
    throw new Error(await parseErrorMessage(response));
  }

  return response.json() as Promise<TenantSubscriptionResponse>;
}

export function getBillingDocumentDownloadUrl(
  tenantId: string,
  documentId: string,
): string {
  return `/api/platform/tenants/${tenantId}/billing-documents/${documentId}/download`;
}

export function formatBillingAmount(
  amountCents: number | null,
  currency: string,
): string {
  if (amountCents == null) {
    return '—';
  }

  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amountCents / 100);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const SUBSCRIPTION_STATUS_LABELS: Record<SubscriptionStatus, string> = {
  trial: 'Trial',
  active: 'Active',
  past_due: 'Past due',
  cancelled: 'Cancelled',
};

export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  annual: 'Annual',
  custom: 'Custom',
};

export const BILLING_DOCUMENT_TYPE_LABELS: Record<BillingDocumentType, string> =
  {
    invoice: 'Invoice',
    contract: 'Contract',
    receipt: 'Receipt',
    other: 'Other',
  };
