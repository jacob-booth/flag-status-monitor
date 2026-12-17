/**
 * API Utilities
 * @fileoverview Modern API client with retry logic, caching, and error handling
 */

import { API_CONFIG } from '../config/constants.js';

/**
 * Custom error class for API errors
 */
export class APIError extends Error {
  constructor(message, status, response) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.response = response;
  }
}

/**
 * Sleep utility for retry delays
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>}
 */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** In-memory response cache so status polls and hero stats do not re-hit the network. */
const memoryCache = new Map();

/**
 * @param {string} key
 * @param {number} ttlMs
 * @returns {any|undefined}
 */
function readMemoryCache(key, ttlMs) {
  const entry = memoryCache.get(key);
  if (!entry) return undefined;
  if (Date.now() - entry.at > ttlMs) {
    memoryCache.delete(key);
    return undefined;
  }
  return entry.data;
}

/**
 * @param {string} key
 * @param {any} data
 */
function writeMemoryCache(key, data) {
  memoryCache.set(key, { at: Date.now(), data });
}

/**
 * Clear cached API responses (useful after a manual refresh or tests).
 * @param {string} [endpoint]
 */
export function clearApiCache(endpoint) {
  if (endpoint) memoryCache.delete(endpoint);
  else memoryCache.clear();
}

/**
 * Retry wrapper for async functions
 * @param {Function} fn - Function to retry
 * @param {number} attempts - Number of retry attempts
 * @param {number} delay - Delay between retries in ms
 * @returns {Promise<any>}
 */
async function withRetry(fn, attempts = API_CONFIG.RETRY_ATTEMPTS, delay = API_CONFIG.RETRY_DELAY) {
  let lastError;

  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < attempts - 1) {
        await sleep(delay * Math.pow(2, i)); // Exponential backoff
      }
    }
  }

  throw lastError;
}

/**
 * Make HTTP request with modern fetch API
 * @param {string} endpoint - API endpoint
 * @param {Object} options - Fetch options
 * @param {boolean} [options.forceRefresh] - Bypass memory + HTTP caches
 * @param {number} [options.ttl] - Memory-cache TTL override
 * @returns {Promise<any>}
 */
async function makeRequest(endpoint, options = {}) {
  const { forceRefresh = false, ttl = API_CONFIG.CACHE_TTL.DEFAULT, ...fetchOptions } = options;
  const isGet = !fetchOptions.method || fetchOptions.method === 'GET';

  if (isGet && !forceRefresh) {
    const cached = readMemoryCache(endpoint, ttl);
    if (cached !== undefined) return cached;
  }

  // Only cache-bust on explicit refresh. Status JSON updates on a ~15 min
  // Actions cadence, so letting the browser/CDN reuse a fresh response is faster.
  const cacheBuster = isGet && forceRefresh ? `t=${Date.now()}` : '';
  const separator = endpoint.includes('?') ? '&' : '?';
  const url = `${API_CONFIG.BASE_URL}${endpoint}${cacheBuster ? separator + cacheBuster : ''}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

  try {
    const response = await fetch(url, {
      ...fetchOptions,
      cache: isGet ? (forceRefresh ? 'no-store' : 'default') : fetchOptions.cache,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...fetchOptions.headers
      }
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new APIError(
        errorData.message || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorData
      );
    }

    const data = await response.json();
    if (isGet) writeMemoryCache(endpoint, data);
    return data;
  } catch (error) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      throw new APIError('Request timeout', 408);
    }

    throw error;
  }
}

/**
 * Map HalfStaff.org widget response to app status format
 * @param {Object} data
 * @param {string} sourceUrl
 * @param {string} scope
 * @returns {Object}
 */
function mapHalfStaffResponse(data, sourceUrl, scope) {
  const isHalfStaff = data?.type && data.type !== 'none';
  const checkedAt = new Date().toISOString();
  return {
    status: isHalfStaff ? 'half-staff' : 'full-staff',
    last_updated: checkedAt,
    last_checked: checkedAt,
    source: 'HalfStaff.org',
    source_url: sourceUrl,
    reason: data?.title || data?.reason || (isHalfStaff ? '' : 'No active half-staff notices'),
    expires: data?.expires || null,
    verification: 'state-provider-signal',
    scope,
    confidence: {
      level: 'provider',
      label: 'State provider reported',
      summary:
        'State notices are reported directly by HalfStaff.org and are separate from federal status.'
    },
    checked_sources: [
      {
        name: 'halfstaff-org',
        result: isHalfStaff ? 'active-order' : 'clear',
        authoritative: false
      }
    ],
    upcoming_order: null,
    recent_order: null
  };
}

/**
 * API client with all endpoints
 */
export const api = {
  /**
   * Get current flag status
   * @param {{ forceRefresh?: boolean }} [options]
   * @returns {Promise<Object>}
   */
  async getStatus(options = {}) {
    return withRetry(() =>
      makeRequest(API_CONFIG.ENDPOINTS.STATUS, {
        ...options,
        ttl: API_CONFIG.CACHE_TTL.STATUS
      })
    );
  },

  /**
   * Get flag status for a specific state via HalfStaff.org
   * @param {string} state
   * @param {{ forceRefresh?: boolean }} [options]
   * @returns {Promise<Object>}
   */
  async getStatusForState(state, options = {}) {
    const cacheKey = `state:${state}`;
    if (!options.forceRefresh) {
      const cached = readMemoryCache(cacheKey, API_CONFIG.CACHE_TTL.STATUS);
      if (cached !== undefined) return cached;
    }

    const stateParam = state && state !== 'US' ? `?state=${encodeURIComponent(state)}` : '';
    const url = `https://halfstaff.org/wp-json/halfstaff/v1/widget${stateParam}`;
    const separator = url.includes('?') ? '&' : '?';
    const requestUrl = options.forceRefresh ? `${url}${separator}t=${Date.now()}` : url;

    const response = await fetch(requestUrl, {
      cache: options.forceRefresh ? 'no-store' : 'default',
      headers: {
        Accept: 'application/json'
      }
    });

    if (!response.ok) {
      throw new APIError(`HalfStaff API error: ${response.status}`, response.status);
    }

    const data = await response.json();
    const mapped = mapHalfStaffResponse(data, url, `state:${state}`);
    writeMemoryCache(cacheKey, mapped);
    return mapped;
  },

  /**
   * Get flag status history
   * @param {Object} params - Query parameters
   * @param {{ forceRefresh?: boolean }} [options]
   * @returns {Promise<Object>}
   */
  async getHistory(params = {}, options = {}) {
    const queryString = new URLSearchParams(params).toString();
    const endpoint = `${API_CONFIG.ENDPOINTS.HISTORY}${queryString ? `?${queryString}` : ''}`;
    return withRetry(() =>
      makeRequest(endpoint, {
        ...options,
        ttl: API_CONFIG.CACHE_TTL.HISTORY
      })
    );
  }
};
