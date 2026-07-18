import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ApiMessageService {
  getSuccessMessage(response: unknown, fallback: string) {
    if (typeof response === 'string' && response.trim()) {
      return response.trim();
    }

    const message = this.readTextValue(response, 'message') || this.readTextValue(response, 'detail');
    return message || fallback;
  }

  getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.') {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) {
        return (
          'The service could not be reached. Check that the backend is running and that CORS or the dev proxy is configured correctly.'
        );
      }

      if (error.status === 401) {
        return fallback;
      }

      if (
        typeof error.error === 'string' &&
        error.error.trim().startsWith('<')
      ) {
        return 'The app received HTML instead of JSON. Restart `ng serve` so the certificate proxy is active, then try again.';
      }

      if (
        error.error instanceof SyntaxError &&
        typeof error.message === 'string' &&
        error.message.includes("Unexpected token '<'")
      ) {
        return 'The app received HTML instead of JSON. Restart `ng serve` so the certificate proxy is active, then try again.';
      }

      const payload = error.error;

      if (typeof payload === 'string' && payload.trim()) {
        return payload;
      }

      const directMessage =
        this.readTextValue(payload, 'message') ||
        this.readTextValue(payload, 'error') ||
        this.readTextValue(payload, 'detail') ||
        this.readTextValue(payload, 'title');

      if (directMessage) {
        return directMessage;
      }

      const validationErrors =
        this.readArrayValue(payload, 'messages') ||
        this.readArrayValue(payload, 'errors') ||
        this.readArrayValue(payload, 'validationErrors') ||
        this.readArrayValue(payload, 'fieldErrors');

      if (Array.isArray(validationErrors) && validationErrors.length) {
        return validationErrors.map((item) => this.formatEntry(item)).join('\n');
      }

      if (payload && typeof payload === 'object' && Array.isArray((payload as Record<string, unknown>)['messages'])) {
        return ((payload as Record<string, unknown>)['messages'] as unknown[]).map((item) => this.formatEntry(item)).join('\n');
      }

      if (validationErrors && typeof validationErrors === 'object') {
        return Object.entries(validationErrors)
          .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`)
          .join('\n');
      }

      return error.message || fallback;
    }

    return fallback;
  }

  private readTextValue(value: unknown, key: string) {
    if (!value || typeof value !== 'object' || !(key in value)) {
      return '';
    }

    return String((value as Record<string, unknown>)[key] ?? '');
  }

  private readArrayValue(value: unknown, key: string) {
    if (!value || typeof value !== 'object' || !(key in value)) {
      return null;
    }

    const fieldValue = (value as Record<string, unknown>)[key];
    return Array.isArray(fieldValue) ? fieldValue : null;
  }

  private formatEntry(value: unknown) {
    if (typeof value === 'string') {
      return value;
    }

    if (!value || typeof value !== 'object') {
      return 'Validation error';
    }

    const entry = value as Record<string, unknown>;
    const field = entry['field'] || entry['name'] || entry['property'];
    const message = entry['message'] || entry['defaultMessage'] || entry['error'];

    if (field && message) {
      return `${field}: ${message}`;
    }

    return String(message || field || 'Validation error');
  }
}
