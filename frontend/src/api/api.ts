/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export interface RegisterDto {
  /**
   * User email address
   * @format email
   * @example "user@example.com"
   */
  email: string;
  /**
   * User password (minimum 6 characters)
   * @minLength 6
   * @example "password123"
   */
  password: string;
}

export interface LoginDto {
  /**
   * User email address
   * @format email
   * @example "user@example.com"
   */
  email: string;
  /**
   * User password
   * @example "password123"
   */
  password: string;
}

export interface CreateProjectDto {
  /**
   * GitHub repository path in format "owner/repository"
   * @pattern ^[\w.-]+/[\w.-]+$
   * @example "facebook/react"
   */
  repoPath: string;
}

export type QueryParamsType = Record<string | number, any>;
export type ResponseFormat = keyof Omit<Body, "body" | "bodyUsed">;

export interface FullRequestParams extends Omit<RequestInit, "body"> {
  /** set parameter to `true` for call `securityWorker` for this request */
  secure?: boolean;
  /** request path */
  path: string;
  /** content type of request body */
  type?: ContentType;
  /** query params */
  query?: QueryParamsType;
  /** format of response (i.e. response.json() -> format: "json") */
  format?: ResponseFormat;
  /** request body */
  body?: unknown;
  /** base url */
  baseUrl?: string;
  /** request cancellation token */
  cancelToken?: CancelToken;
}

export type RequestParams = Omit<
  FullRequestParams,
  "body" | "method" | "query" | "path"
>;

export interface ApiConfig<SecurityDataType = unknown> {
  baseUrl?: string;
  baseApiParams?: Omit<RequestParams, "baseUrl" | "cancelToken" | "signal">;
  securityWorker?: (
    securityData: SecurityDataType | null,
  ) => Promise<RequestParams | void> | RequestParams | void;
  customFetch?: typeof fetch;
}

export interface HttpResponse<D extends unknown, E extends unknown = unknown>
  extends Response {
  data: D;
  error: E;
}

type CancelToken = Symbol | string | number;

export enum ContentType {
  Json = "application/json",
  JsonApi = "application/vnd.api+json",
  FormData = "multipart/form-data",
  UrlEncoded = "application/x-www-form-urlencoded",
  Text = "text/plain",
}

export class HttpClient<SecurityDataType = unknown> {
  public baseUrl: string = "";
  private securityData: SecurityDataType | null = null;
  private securityWorker?: ApiConfig<SecurityDataType>["securityWorker"];
  private abortControllers = new Map<CancelToken, AbortController>();
  private customFetch = (...fetchParams: Parameters<typeof fetch>) =>
    fetch(...fetchParams);

  private baseApiParams: RequestParams = {
    credentials: "same-origin",
    headers: {},
    redirect: "follow",
    referrerPolicy: "no-referrer",
  };

  constructor(apiConfig: ApiConfig<SecurityDataType> = {}) {
    Object.assign(this, apiConfig);
  }

  public setSecurityData = (data: SecurityDataType | null) => {
    this.securityData = data;
  };

  protected encodeQueryParam(key: string, value: any) {
    const encodedKey = encodeURIComponent(key);
    return `${encodedKey}=${encodeURIComponent(typeof value === "number" ? value : `${value}`)}`;
  }

  protected addQueryParam(query: QueryParamsType, key: string) {
    return this.encodeQueryParam(key, query[key]);
  }

  protected addArrayQueryParam(query: QueryParamsType, key: string) {
    const value = query[key];
    return value.map((v: any) => this.encodeQueryParam(key, v)).join("&");
  }

  protected toQueryString(rawQuery?: QueryParamsType): string {
    const query = rawQuery || {};
    const keys = Object.keys(query).filter(
      (key) => "undefined" !== typeof query[key],
    );
    return keys
      .map((key) =>
        Array.isArray(query[key])
          ? this.addArrayQueryParam(query, key)
          : this.addQueryParam(query, key),
      )
      .join("&");
  }

  protected addQueryParams(rawQuery?: QueryParamsType): string {
    const queryString = this.toQueryString(rawQuery);
    return queryString ? `?${queryString}` : "";
  }

  private contentFormatters: Record<ContentType, (input: any) => any> = {
    [ContentType.Json]: (input: any) =>
      input !== null && (typeof input === "object" || typeof input === "string")
        ? JSON.stringify(input)
        : input,
    [ContentType.JsonApi]: (input: any) =>
      input !== null && (typeof input === "object" || typeof input === "string")
        ? JSON.stringify(input)
        : input,
    [ContentType.Text]: (input: any) =>
      input !== null && typeof input !== "string"
        ? JSON.stringify(input)
        : input,
    [ContentType.FormData]: (input: any) => {
      if (input instanceof FormData) {
        return input;
      }

      return Object.keys(input || {}).reduce((formData, key) => {
        const property = input[key];
        formData.append(
          key,
          property instanceof Blob
            ? property
            : typeof property === "object" && property !== null
              ? JSON.stringify(property)
              : `${property}`,
        );
        return formData;
      }, new FormData());
    },
    [ContentType.UrlEncoded]: (input: any) => this.toQueryString(input),
  };

  protected mergeRequestParams(
    params1: RequestParams,
    params2?: RequestParams,
  ): RequestParams {
    return {
      ...this.baseApiParams,
      ...params1,
      ...(params2 || {}),
      headers: {
        ...(this.baseApiParams.headers || {}),
        ...(params1.headers || {}),
        ...((params2 && params2.headers) || {}),
      },
    };
  }

  protected createAbortSignal = (
    cancelToken: CancelToken,
  ): AbortSignal | undefined => {
    if (this.abortControllers.has(cancelToken)) {
      const abortController = this.abortControllers.get(cancelToken);
      if (abortController) {
        return abortController.signal;
      }
      return void 0;
    }

    const abortController = new AbortController();
    this.abortControllers.set(cancelToken, abortController);
    return abortController.signal;
  };

  public abortRequest = (cancelToken: CancelToken) => {
    const abortController = this.abortControllers.get(cancelToken);

    if (abortController) {
      abortController.abort();
      this.abortControllers.delete(cancelToken);
    }
  };

  public request = async <T = any, E = any>({
    body,
    secure,
    path,
    type,
    query,
    format,
    baseUrl,
    cancelToken,
    ...params
  }: FullRequestParams): Promise<HttpResponse<T, E>> => {
    const secureParams =
      ((typeof secure === "boolean" ? secure : this.baseApiParams.secure) &&
        this.securityWorker &&
        (await this.securityWorker(this.securityData))) ||
      {};
    const requestParams = this.mergeRequestParams(params, secureParams);
    const queryString = query && this.toQueryString(query);
    const payloadFormatter = this.contentFormatters[type || ContentType.Json];
    const responseFormat = format || requestParams.format;

    return this.customFetch(
      `${baseUrl || this.baseUrl || ""}${path}${queryString ? `?${queryString}` : ""}`,
      {
        ...requestParams,
        headers: {
          ...(requestParams.headers || {}),
          ...(type && type !== ContentType.FormData
            ? { "Content-Type": type }
            : {}),
        },
        signal:
          (cancelToken
            ? this.createAbortSignal(cancelToken)
            : requestParams.signal) || null,
        body:
          typeof body === "undefined" || body === null
            ? null
            : payloadFormatter(body),
      },
    ).then(async (response) => {
      const r = response as HttpResponse<T, E>;
      r.data = null as unknown as T;
      r.error = null as unknown as E;

      const data = !responseFormat
        ? r
        : await response[responseFormat]()
            .then((data) => {
              if (r.ok) {
                r.data = data;
              } else {
                r.error = data;
              }
              return r;
            })
            .catch((e) => {
              r.error = e;
              return r;
            });

      if (cancelToken) {
        this.abortControllers.delete(cancelToken);
      }

      if (!response.ok) throw data;
      return data;
    });
  };
}

/**
 * @title GitHub Projects CRM API
 * @version 1.0
 * @contact
 *
 * API for managing GitHub repository projects with authentication and background data fetching
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  api = {
    /**
     * @description Create a new user account with email and password
     *
     * @tags auth
     * @name AuthControllerRegister
     * @summary Register a new user
     * @request POST:/api/auth/register
     */
    authControllerRegister: (data: RegisterDto, params: RequestParams = {}) =>
      this.request<
        {
          /** @example 201 */
          statusCode?: number;
          /** @example "User registered successfully" */
          message?: string;
          data?: {
            /** @example "uuid-string" */
            id?: string;
            /** @example "user@example.com" */
            email?: string;
            /** @format date-time */
            createdAt?: string;
          };
        },
        | {
            /** @example 400 */
            statusCode?: number;
            message?: string[];
            /** @example "Bad Request" */
            error?: string;
          }
        | {
            /** @example 409 */
            statusCode?: number;
            /** @example "User with this email already exists" */
            message?: string;
          }
      >({
        path: `/api/auth/register`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Authenticate user and return JWT token
     *
     * @tags auth
     * @name AuthControllerLogin
     * @summary Login user
     * @request POST:/api/auth/login
     */
    authControllerLogin: (data: LoginDto, params: RequestParams = {}) =>
      this.request<
        {
          /** @example 200 */
          statusCode?: number;
          /** @example "Login successful" */
          message?: string;
          data?: {
            user?: {
              /** @example "uuid-string" */
              id?: string;
              /** @example "user@example.com" */
              email?: string;
            };
            /** @example "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." */
            token?: string;
          };
        },
        {
          /** @example 401 */
          statusCode?: number;
          /** @example "Invalid credentials" */
          message?: string;
        }
      >({
        path: `/api/auth/login`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Add a new GitHub repository to track. Data will be fetched in background.
     *
     * @tags projects
     * @name ProjectsControllerCreate
     * @summary Add new GitHub project
     * @request POST:/api/projects
     * @secure
     */
    projectsControllerCreate: (
      data: CreateProjectDto,
      params: RequestParams = {},
    ) =>
      this.request<
        {
          /** @example 201 */
          statusCode?: number;
          /** @example "Project added successfully. GitHub data will be fetched in background." */
          message?: string;
          data?: {
            /** @example "uuid-string" */
            id?: string;
            /** @example "facebook" */
            owner?: string;
            /** @example "react" */
            name?: string;
            /** @example "https://github.com/facebook/react" */
            url?: string;
            /** @example "pending" */
            status?: "pending" | "fetching" | "success" | "failed";
            /** @example 0 */
            stars?: number;
            /** @example 0 */
            forks?: number;
            /** @example 0 */
            openIssues?: number;
            /** @format date-time */
            createdAt?: string;
          };
        },
        {
          /** @example 400 */
          statusCode?: number;
          message?: string[];
          /** @example "Bad Request" */
          error?: string;
        } | void
      >({
        path: `/api/projects`,
        method: "POST",
        body: data,
        secure: true,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * @description Retrieve all GitHub projects for the authenticated user
     *
     * @tags projects
     * @name ProjectsControllerFindAll
     * @summary Get all user projects
     * @request GET:/api/projects
     * @secure
     */
    projectsControllerFindAll: (params: RequestParams = {}) =>
      this.request<
        {
          /** @example 200 */
          statusCode?: number;
          data?: {
            /** @example "uuid-string" */
            id?: string;
            /** @example "facebook" */
            owner?: string;
            /** @example "react" */
            name?: string;
            /** @example "https://github.com/facebook/react" */
            url?: string;
            /** @example "success" */
            status?: "pending" | "fetching" | "success" | "failed";
            /** @example 42000 */
            stars?: number;
            /** @example 8500 */
            forks?: number;
            /** @example 120 */
            openIssues?: number;
            /** @example 1234567890 */
            githubCreatedAt?: number;
            /** @format date-time */
            lastFetchedAt?: string;
            /** @format date-time */
            createdAt?: string;
            /** @format date-time */
            updatedAt?: string;
          }[];
        },
        void
      >({
        path: `/api/projects`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Retrieve a specific project by its ID
     *
     * @tags projects
     * @name ProjectsControllerFindOne
     * @summary Get project by ID
     * @request GET:/api/projects/{id}
     * @secure
     */
    projectsControllerFindOne: (id: string, params: RequestParams = {}) =>
      this.request<
        {
          /** @example 200 */
          statusCode?: number;
          data?: {
            /** @example "uuid-string" */
            id?: string;
            /** @example "facebook" */
            owner?: string;
            /** @example "react" */
            name?: string;
            /** @example "https://github.com/facebook/react" */
            url?: string;
            /** @example "success" */
            status?: "pending" | "fetching" | "success" | "failed";
            /** @example 42000 */
            stars?: number;
            /** @example 8500 */
            forks?: number;
            /** @example 120 */
            openIssues?: number;
            /** @example 1234567890 */
            githubCreatedAt?: number;
            /** @format date-time */
            lastFetchedAt?: string;
            /** @format date-time */
            createdAt?: string;
            /** @format date-time */
            updatedAt?: string;
          };
        },
        void | {
          /** @example 404 */
          statusCode?: number;
          /** @example "Project not found" */
          message?: string;
        }
      >({
        path: `/api/projects/${id}`,
        method: "GET",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Remove a project from tracking
     *
     * @tags projects
     * @name ProjectsControllerRemove
     * @summary Delete project
     * @request DELETE:/api/projects/{id}
     * @secure
     */
    projectsControllerRemove: (id: string, params: RequestParams = {}) =>
      this.request<
        {
          /** @example 200 */
          statusCode?: number;
          /** @example "Project deleted successfully" */
          message?: string;
        },
        void
      >({
        path: `/api/projects/${id}`,
        method: "DELETE",
        secure: true,
        format: "json",
        ...params,
      }),

    /**
     * @description Trigger a refresh of project data from GitHub API
     *
     * @tags projects
     * @name ProjectsControllerRefresh
     * @summary Refresh project data
     * @request PUT:/api/projects/{id}/refresh
     * @secure
     */
    projectsControllerRefresh: (id: string, params: RequestParams = {}) =>
      this.request<
        {
          /** @example 200 */
          statusCode?: number;
          /** @example "Project refresh queued. Data will be updated shortly." */
          message?: string;
          data?: {
            /** @example "uuid-string" */
            id?: string;
            /** @example "pending" */
            status?: "pending" | "fetching" | "success" | "failed";
          };
        },
        void
      >({
        path: `/api/projects/${id}/refresh`,
        method: "PUT",
        secure: true,
        format: "json",
        ...params,
      }),
  };
}
