import { Injectable } from '@angular/core';
import { sha512 } from 'js-sha512';
import { handleError, ResponseError } from '../errors/responce-error';
import { FetchInterceptorService } from './fetchInterceptor.service';
import { FetchOptions, FetchParams, FetchResult } from './fetch.model';

@Injectable({
  providedIn: 'root',
})
export class FetchClient {
  private readonly cache = new Map<string, Response>();

  constructor(private readonly interceptorService: FetchInterceptorService) {}

  private readonly buildQueryParams = (params: FetchParams): string => {
    return Object.keys(params)
      .map(
        (key) =>
          `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`,
      )
      .join('&');
  };

  private async saveCachedResponse(
    key: string,
    responce: Response,
  ): Promise<void> {
    this.cache.set(key, responce);
  }

  /**
   * Asynchronously fetches data from a specified URL with given options.
   *
   * @template T - The expected response type.
   * @template BodyType - The type of the request body.
   * @param {string} url - The URL to fetch data from.
   * @param {FetchOptions<BodyType>} [options={}] - The options for the fetch request.
   * @param {string} [options.method='GET'] - The HTTP method to use.
   * @param {Record<string, any>} [options.params] - The query parameters to include in the URL.
   * @param {BodyType} [options.body] - The body of the request.
   * @param {Record<string, string>} [options.headers] - The headers to include in the request.
   * @param {'json' | 'text' | 'blob' | 'none'} [options.responseType='json']
   * - The expected response type.
   * @param {AbortController} [options.controller=new AbortController()]
   * - The AbortController to use for the request.
   * @param {number} [options.timeout=5000] - The timeout duration in milliseconds.
   * @param {boolean} [options.useCache] - Whether to use cached responses.
   * @returns {Promise<FetchResult<T>>} A promise that resolves to the fetch result.
   */
  async fetch<T, BodyType = unknown>(
    url: string,
    options: FetchOptions<BodyType> = {},
  ): Promise<FetchResult<T>> {
    const {
      method = 'GET',
      params,
      body,
      headers,
      responseType = 'json',
      controller = new AbortController(),
      timeout = 5000,
      useCache,
    } = options;
    const { signal } = controller;
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      let fullUrl = url;

      if (params) {
        const queryString = this.buildQueryParams(params);
        fullUrl = `${url}?${queryString}`;
      }

      const fetchOptions: RequestInit = {
        method,
        headers: new Headers(headers),
        body: method !== 'GET' ? JSON.stringify(body) : undefined,
        signal,
      };

      if (body) {
        const hasContentType = Object.entries(options.headers || {}).some(
          ([key]) => key.toLowerCase() === 'content-type',
        );
        if (!hasContentType) {
          (fetchOptions.headers as Headers).append(
            'Content-Type',
            'application/json',
          );
        }
      }

      const intercept = await this.interceptorService.intercept(
        fullUrl,
        fetchOptions,
      );

      let cachedResponse: Response | undefined;
      let cacheKey: string | undefined;
      if (useCache) {
        cacheKey = sha512(intercept.url).toString();
        cachedResponse = this.cache.get(cacheKey);
      }

      const response =
        cachedResponse || (await fetch(intercept.url, intercept.options));

      clearTimeout(timeoutId);

      if (!response.ok) {
        let errorData: unknown | undefined;
        try {
          errorData = await response.json();
        } catch {
          errorData = await response.text();
        }
        let message: string | undefined;
        if (errorData && typeof errorData === 'object' && errorData !== null) {
          message =
            'message' in errorData
              ? (errorData as { message: string }).message
              : undefined;
        }
        if (!message) message = `Error: ${response.statusText}`;
        return {
          error: new ResponseError(
            message,
            response.statusText,
            response.status,
            undefined,
            errorData,
          ),
        };
      }

      if (cacheKey && response.ok)
        this.saveCachedResponse(cacheKey, response.clone());

      if (responseType === 'json') {
        return { data: (await response.json()) as T };
      }
      if (responseType === 'text') {
        return { data: (await response.text()) as T };
      }
      if (responseType === 'blob') {
        return { data: (await response.blob()) as T };
      }
      if (responseType === 'none') {
        return { data: undefined };
      }
      throw new Error(`Unsupported response type: ${responseType}`);
    } catch (error) {
      return { error: handleError(error) };
    }
  }
}
