import { ResponseError } from '../errors/responce-error';

export interface FetchInterceptor {
  intercept(url: string, options: RequestInit): Promise<InterceptOptions>;
}

export interface InterceptOptions {
  url: string;
  options: RequestInit;
}

export interface FetchOptions<BodyType = unknown> {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  params?: { [key: string]: string | number | boolean };
  body?: BodyType;
  headers?: HeadersInit; // or { [key: string]: string };
  responseType?: 'json' | 'text' | 'blob' | 'none';
  controller?: AbortController;
  timeout?: number;
  useCache?: boolean;
  error?: ResponseError | unknown;
}

export interface FetchParams {
  [key: string]: string | number | boolean;
}

export interface FetchResult<T> {
  data?: T;
  error?: ResponseError | unknown;
}
