/** Central registry of all backend route paths (no base URL here). */
export const ENDPOINTS = {
  health: '/health',
  campaigns: {
    list: '/campaigns',
    byId: (id: string) => `/campaigns/${id}`,
  },
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
    checkSlug: '/auth/signup/check-slug',
  },
  platform: {
    tenants: {
      list: '/platform/tenants',
      byId: (id: string) => `/platform/tenants/${id}`,
      subscription: (id: string) => `/platform/tenants/${id}/subscription`,
      billingDocuments: (id: string) =>
        `/platform/tenants/${id}/billing-documents`,
      billingDocumentDownload: (id: string, docId: string) =>
        `/platform/tenants/${id}/billing-documents/${docId}/download`,
      users: (id: string) => `/platform/tenants/${id}/users`,
      campaigns: (id: string) => `/platform/tenants/${id}/campaigns`,
      emailCampaigns: (id: string) => `/platform/tenants/${id}/email-campaigns`,
      mailboxes: (id: string) => `/platform/tenants/${id}/mailboxes`,
      invitations: (id: string) => `/platform/tenants/${id}/invitations`,
    },
  },
  roles: {
    list: '/roles',
    byId: (id: string) => `/roles/${id}`,
  },
  abacPolicies: {
    list: '/abac-policies',
    byId: (id: string) => `/abac-policies/${id}`,
    bulkAssign: '/abac-policies/bulk-assign',
  },
  permissions: {
    list: '/permissions',
  },
  users: {
    list: '/users',
    byId: (id: string) => `/users/${id}`,
    status: (id: string) => `/users/${id}/status`,
    abacPolicies: (id: string) => `/users/${id}/abac-policies`,
  },
  invitations: {
    list: '/invitations',
    byId: (id: string) => `/invitations/${id}`,
    validate: (token: string) => `/invitations/${token}/validate`,
    accept: (token: string) => `/invitations/${token}/accept`,
  },
  tablePreferences: {
    effective: (tableName: string) =>
      `/table-preferences/${tableName}/effective`,
    defaults: (tableName: string) => `/table-preferences/${tableName}/defaults`,
    user: (tableName: string) => `/table-preferences/${tableName}`,
  },
  mailboxes: {
    list: '/mailboxes',
    byId: (id: string) => `/mailboxes/${id}`,
    status: (id: string) => `/mailboxes/${id}/status`,
    oauthAvailability: '/mailboxes/oauth/availability',
  },
  emailCampaigns: {
    list: '/email-campaigns',
    byId: (id: string) => `/email-campaigns/${id}`,
    delete: (id: string) => `/email-campaigns/${id}`,
    progress: (id: string) => `/email-campaigns/${id}/progress`,
    recipients: (id: string) => `/email-campaigns/${id}/recipients`,
    recipient: (id: string, recipientId: string) =>
      `/email-campaigns/${id}/recipients/${recipientId}`,
    events: (id: string) => `/email-campaigns/${id}/events`,
    recipientEvents: (id: string, recipientId: string) =>
      `/email-campaigns/${id}/recipients/${recipientId}/events`,
    schedule: (id: string) => `/email-campaigns/${id}/schedule`,
    status: (id: string) => `/email-campaigns/${id}/status`,
    audienceRecipients: '/email-campaigns/recipients/audience',
    excludeRecipient: (id: string, recipientId: string) =>
      `/email-campaigns/${id}/recipients/${recipientId}/exclude`,
    includeRecipient: (id: string, recipientId: string) =>
      `/email-campaigns/${id}/recipients/${recipientId}/include`,
    pauseRecipient: (id: string, recipientId: string) =>
      `/email-campaigns/${id}/recipients/${recipientId}/pause`,
    stopRecipient: (id: string, recipientId: string) =>
      `/email-campaigns/${id}/recipients/${recipientId}/stop`,
    resumeRecipient: (id: string, recipientId: string) =>
      `/email-campaigns/${id}/recipients/${recipientId}/resume`,
    excludeRecipientGlobally: (id: string, recipientId: string) =>
      `/email-campaigns/${id}/recipients/${recipientId}/exclude-globally`,
    pause: (id: string) => `/email-campaigns/${id}/pause`,
    stop: (id: string) => `/email-campaigns/${id}/stop`,
    resume: (id: string) => `/email-campaigns/${id}/resume`,
    syncTracking: '/email-campaigns/sync-tracking',
    customFields: {
      list: '/email-campaigns/custom-fields',
      options: (id: string) => `/email-campaigns/custom-fields/${id}/options`,
    },
  },
  emailInbox: {
    replies: '/email-inbox/replies',
  },
  emailExcluded: {
    list: '/email-excluded',
    byId: (id: string) => `/email-excluded/${id}`,
  },
  emailConfig: {
    options: {
      list: '/email-config/options',
      byId: (id: string) => `/email-config/options/${id}`,
    },
  },
  emailTemplates: {
    list: '/email-templates',
    byId: (id: string) => `/email-templates/${id}`,
  },
  contactLists: {
    list: '/contact-lists',
    byId: (id: string) => `/contact-lists/${id}`,
    members: (id: string) => `/contact-lists/${id}/members`,
    importPreview: '/contact-lists/import/preview',
    import: '/contact-lists/import',
    appendImportPreview: (id: string) => `/contact-lists/${id}/import/preview`,
    appendImport: (id: string) => `/contact-lists/${id}/import`,
  },
  manualLists: {
    list: '/manual-lists',
    byId: (id: string) => `/manual-lists/${id}`,
    create: '/manual-lists',
    rows: (id: string) => `/manual-lists/${id}/rows`,
    appendImportPreview: (id: string) => `/manual-lists/${id}/import/preview`,
    appendImport: (id: string) => `/manual-lists/${id}/import`,
  },
  prospects: {
    list: '/prospects',
    search: '/prospects/search',
    fieldSchema: '/prospects/field-schema',
    pipelineSummary: '/prospects/pipeline/summary',
    followups: '/prospects/followups',
    byId: (id: string) => `/prospects/${id}`,
    engagements: (id: string) => `/prospects/${id}/engagements`,
    campaigns: (id: string) => `/prospects/${id}/campaigns`,
    deleteRequests: '/prospects/delete-requests',
    deleteRequestSummaryCount: '/prospects/delete-requests/summary-count',
    deleteRequestPendingCount: '/prospects/delete-requests/pending-count',
    deleteRequestApprove: (id: string) =>
      `/prospects/delete-requests/${id}/approve`,
    deleteRequestReject: (id: string) =>
      `/prospects/delete-requests/${id}/reject`,
    deleteRequestCancel: (id: string) =>
      `/prospects/delete-requests/${id}/cancel`,
    importPreview: '/prospects/import/preview',
    import: '/prospects/import',
    bant: (id: string) => `/prospects/${id}/bant`,
  },
  companies: {
    list: '/companies',
    fieldSchema: '/companies/field-schema',
    byId: (id: string) => `/companies/${id}`,
    importPreview: '/companies/import/preview',
    import: '/companies/import',
  },
  meetings: {
    list: '/meetings',
    summary: '/meetings/summary',
    calendar: '/meetings/calendar',
    cancel: (id: string) => `/meetings/${id}/cancel`,
  },
  calendarConnections: {
    list: '/calendar-connections',
    availability: '/calendar-connections/availability',
    disconnect: (provider: string) => `/calendar-connections/${provider}`,
  },
  companyConfig: {
    options: {
      list: '/company-config/options',
      byId: (id: string) => `/company-config/options/${id}`,
    },
  },
  locationSettings: {
    root: '/location-settings',
    test: '/location-settings/test',
  },
  bantSettings: {
    get: '/bant-settings',
    update: '/bant-settings',
  },
  location: {
    search: '/location/search',
    status: '/location/status',
  },
  analytics: {
    dashboards: '/analytics/dashboards',
    dashboard: (id: string) => `/analytics/dashboards/${id}`,
    widgets: (dashboardId: string) => `/analytics/dashboards/${dashboardId}/widgets`,
    widget: (dashboardId: string, widgetId: string) =>
      `/analytics/dashboards/${dashboardId}/widgets/${widgetId}`,
    query: '/analytics/query',
    filterOptions: '/analytics/filter-options',
    campaignCount: '/analytics/campaign-count',
  },
  auditLogs: {
    list: '/audit-logs',
    platformList: '/platform/audit-logs',
  },
  website: {
    properties: '/website/properties',
    property: (id: string) => `/website/properties/${id}`,
    onPageAudits: '/website/on-page/audits',
    onPageAudit: (id: string) => `/website/on-page/audits/${id}`,
    onPageAuditPages: (id: string) => `/website/on-page/audits/${id}/pages`,
    triggerOnPageAudit: '/website/on-page/audits/trigger',
    googleConnection: {
      availability: '/website/google-connection/availability',
      list: '/website/google-connections',
      byId: (connectionId: string) => `/website/google-connections/${connectionId}`,
      oauthStart: '/website/google-connections/oauth/start',
      property: (propertyId: string) =>
        `/website/properties/${propertyId}/google-connection`,
      propertyOAuthStart: (propertyId: string) =>
        `/website/properties/${propertyId}/google-connection/oauth/start`,
    },
    googleOAuthApps: {
      list: '/website/google-oauth-apps',
      connectReady: '/website/google-oauth-apps/connect-ready',
      byId: (id: string) => `/website/google-oauth-apps/${id}`,
    },
    googleProperties: {
      suggestions: '/website/google-properties/suggestions',
    },
    settings: {
      psi: '/website/settings/psi',
      psiTest: '/website/settings/psi/test',
      googleOAuth: '/website/settings/google-oauth',
    },
  },
} as const;
