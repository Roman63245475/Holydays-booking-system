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

export enum CancellationInitiator {
  Employee = 1,
  Employer = 2,
}

export enum RequestStatus {
  Accepted = 0,
  Rejected = 1,
  Pending = 2,
  Cancelled = 3,
  Withdrawn = 4,
}

export enum Role {
  User = 1,
  Accountant = 2,
  Admin = 3,
}

export enum HolidayType {
  FerieEfterFerieloven = 1,
  FerieUge = 2,
}

export enum TypeOfHolidayDay {
  Danish = 1,
  Company = 2,
}

export interface CalendarMonthView {
  /** @format int32 */
  year?: number;
  /** @format int32 */
  month?: number;
  /** @format date */
  today?: string;
  /** @format int32 */
  employee_count?: number;
  days_off?: CalendarDayOffView[];
  holidays?: CalendarHolidayView[];
}

export interface CalendarDayOffView {
  /** @format date */
  date?: string;
  name?: string;
  type?: TypeOfHolidayDay;
}

export interface CalendarHolidayView {
  /** @format guid */
  request_id?: string;
  /** @format guid */
  user_id?: string;
  user_name?: string;
  start_date?: string;
  end_date?: string;
  holiday_type?: HolidayType;
  status?: string;
  is_mine?: boolean;
}

export interface DayOff {
  /** @format guid */
  id?: string;
  name?: string;
  /** @format date */
  date?: string;
  holiday_type?: TypeOfHolidayDay;
}

export interface CompanyDayOffDTO {
  name?: string;
  /** @format date */
  date?: string;
}

export interface ClientUser {
  /** @format guid */
  id?: string;
  name?: string;
  email?: string;
  /** @format date */
  start_date?: string;
  role?: Role;
  /** @format date */
  end_date?: string | null;
}

export interface LoginUserDTO {
  email?: string;
  password?: string;
}

export interface HolidayRequest {
  /** @format guid */
  id?: string;
  /** @format guid */
  user_id?: string;
  startDate?: string;
  endDate?: string;
  /** @format decimal */
  hours?: number;
  /** @format guid */
  account_id?: string;
  /** @format date-time */
  created_at?: string;
  requestStatus?: RequestStatus;
  is_main_holiday?: boolean;
  /** @format date-time */
  updated_at?: string | null;
  /** @format date-time */
  decided_at?: string | null;
  /** @format guid */
  replaces_request_id?: string | null;
}

export interface RequestDTO {
  /** @format guid */
  user_id?: string;
  startDate?: string;
  endDate?: string;
  /** @format decimal */
  hours?: number;
  /** @format date-time */
  created_at?: string;
  /** @format guid */
  account_id?: string;
  requestStatus?: RequestStatus;
}

export interface RequestPreview {
  /** @format decimal */
  hours?: number;
  /** @format decimal */
  holiday_days?: number;
  is_main_holiday?: boolean;
  short_block?: boolean;
  error?: string | null;
}

export interface OngoingHolidayRequest {
  /** @format guid */
  id?: string;
  startDate?: string;
  endDate?: string;
  /** @format decimal */
  hours?: number;
  /** @format date-time */
  createdAt?: string;
  holidayKind?: string;
  requestStatus?: RequestStatus;
  isMainHoliday?: boolean;
  hasPendingCancellation?: boolean;
  started?: boolean;
}

export interface HolidayRequestUser {
  /** @format guid */
  id?: string;
  name?: string;
  startDate?: string;
  endDate?: string;
  /** @format decimal */
  hours?: number;
  isMainHoliday?: boolean;
  status?: RequestStatus;
  holidayType?: HolidayType;
  isShortBlock?: boolean;
  /** @format guid */
  userId?: string;
}

export interface EditRequestDTO {
  startDate?: string;
  endDate?: string;
}

export interface HolidayCancellationRequest {
  /** @format guid */
  id?: string;
  /** @format guid */
  holiday_request_id?: string;
  /** @format guid */
  user_id?: string;
  reason?: string | null;
  status?: RequestStatus;
  /** @format date-time */
  created_at?: string;
  /** @format date-time */
  decided_at?: string | null;
  initiated_by?: CancellationInitiator;
  /** @format guid */
  decided_by?: string | null;
}

export interface CancelRequestDTO {
  reason?: string | null;
}

export interface CancellationRequestView {
  /** @format guid */
  id?: string;
  /** @format guid */
  holidayRequestId?: string;
  name?: string;
  startDate?: string;
  endDate?: string;
  /** @format decimal */
  hours?: number;
  holidayType?: HolidayType;
  reason?: string | null;
  /** @format date-time */
  createdAt?: string;
}

export interface ApprovedHolidayView {
  /** @format guid */
  id?: string;
  name?: string;
  startDate?: string;
  endDate?: string;
  /** @format decimal */
  hours?: number;
  holidayType?: HolidayType;
  isMainHoliday?: boolean;
  started?: boolean;
  hasPendingCancellation?: boolean;
  pendingCancellationReason?: string | null;
}

export interface EmployerCancelResult {
  employeeRequestApproved?: boolean;
}

export interface EmployerCancelDTO {
  reason?: string | null;
  confirmed?: boolean;
}

export interface EmployerRescheduleDTO {
  startDate?: string;
  endDate?: string;
  reason?: string | null;
  confirmed?: boolean;
}

export interface CancelledHolidayView {
  /** @format guid */
  id?: string;
  startDate?: string;
  endDate?: string;
  /** @format decimal */
  hours?: number;
  holidayKind?: string;
  reason?: string | null;
  /** @format date-time */
  cancelledAt?: string;
  movedToStartDate?: string | null;
  movedToEndDate?: string | null;
  /** @format decimal */
  movedToHours?: number | null;
}

export interface HolidayHistoryView {
  /** @format guid */
  id?: string;
  start_date?: string;
  end_date?: string;
  /** @format decimal */
  hours?: number;
  holiday_type?: HolidayType;
  is_main_holiday?: boolean;
  status?: RequestStatus;
  /** @format date-time */
  created_at?: string;
  /** @format date-time */
  decided_at?: string | null;
  note?: string | null;
}

export interface RuleSetDTO {
  /** @format date */
  effective_from?: string;
  preset?: string | null;
  /** @format decimal */
  weeks1to5_month_rate?: number;
  /** @format int32 */
  weeks1to5_earning_start_month?: number;
  /** @format int32 */
  weeks1to5_earning_end_month?: number;
  /** @format int32 */
  weeks1to5_usage_start_month?: number;
  /** @format int32 */
  weeks1to5_usage_start_year_offset?: number;
  /** @format int32 */
  weeks1to5_usage_end_month?: number;
  /** @format int32 */
  weeks1to5_usage_end_year_offset?: number;
  week6_enabled?: boolean;
  /** @format decimal */
  week6_hours_per_month?: number;
  /** @format int32 */
  week6_earning_start_month?: number;
  /** @format int32 */
  week6_earning_end_month?: number;
  /** @format int32 */
  week6_usage_start_month?: number;
  /** @format int32 */
  week6_usage_start_year_offset?: number;
  /** @format int32 */
  week6_usage_end_month?: number;
  /** @format int32 */
  week6_usage_end_year_offset?: number;
  /** @format int32 */
  main_holiday_length_days?: number;
  /** @format int32 */
  main_holiday_start_month?: number;
  /** @format int32 */
  main_holiday_end_month?: number;
  /** @format int32 */
  main_holiday_notice_months?: number;
  /** @format int32 */
  other_holiday_notice_months?: number;
  standard_week?: ScheduleDTO;
  transfer_allowed?: boolean;
  /** @format int32 */
  transfer_max_days?: number;
  /** @format int32 */
  transfer_weeks1to5_deadline_month?: number;
  /** @format int32 */
  transfer_weeks1to5_deadline_day?: number;
  /** @format int32 */
  transfer_week6_deadline_month?: number;
  /** @format int32 */
  transfer_week6_deadline_day?: number;
  /** @format int32 */
  max_holiday_debt_days?: number;
  /** @format int32 */
  non_negative_balance_month?: number;
  /** @format int32 */
  non_negative_balance_day?: number;
}

export interface ScheduleDTO {
  /** @format time */
  monday_start?: string | null;
  /** @format time */
  monday_end?: string | null;
  /** @format time */
  tuesday_start?: string | null;
  /** @format time */
  tuesday_end?: string | null;
  /** @format time */
  wednesday_start?: string | null;
  /** @format time */
  wednesday_end?: string | null;
  /** @format time */
  thursday_start?: string | null;
  /** @format time */
  thursday_end?: string | null;
  /** @format time */
  friday_start?: string | null;
  /** @format time */
  friday_end?: string | null;
}

export interface RuleSetPresetDTO {
  key?: string;
  name?: string;
  description?: string;
  rules?: RuleSetDTO;
}

export interface HolidayTransferRequest {
  /** @format guid */
  id?: string;
  /** @format guid */
  user_id?: string;
  /** @format guid */
  from_account_id?: string;
  /** @format guid */
  to_account_id?: string;
  holiday_type?: HolidayType;
  /** @format decimal */
  hours?: number;
  /** @format date */
  deadline?: string;
  comment?: string | null;
  status?: RequestStatus;
  /** @format date-time */
  created_at?: string;
  /** @format date-time */
  decided_at?: string | null;
  /** @format guid */
  decided_by?: string | null;
  note?: string | null;
}

export interface TransferDTO {
  /** @format guid */
  account_id?: string;
  /** @format decimal */
  hours?: number;
  comment?: string | null;
}

export interface TransferRequestView {
  /** @format guid */
  id?: string;
  /** @format guid */
  user_id?: string;
  name?: string;
  holiday_type?: HolidayType;
  /** @format date */
  earning_period_start?: string;
  /** @format date */
  earning_period_end?: string;
  /** @format date */
  usage_period_end?: string;
  /** @format date */
  to_usage_period_end?: string;
  /** @format decimal */
  hours?: number;
  /** @format decimal */
  day_hours?: number;
  /** @format date */
  deadline?: string;
  comment?: string | null;
  status?: RequestStatus;
  /** @format date-time */
  created_at?: string;
  /** @format date-time */
  decided_at?: string | null;
  note?: string | null;
  /** @format decimal */
  max_hours_now?: number;
  can_approve?: boolean;
  not_approvable_reason?: string | null;
}

export interface DeclineTransferDTO {
  note?: string | null;
}

export interface EmployeeBalanceRow {
  /** @format guid */
  user_id?: string;
  name?: string;
  /** @format date */
  end_date?: string | null;
  account?: HolidayAccountView;
}

export interface HolidayAccountView {
  /** @format guid */
  id?: string;
  holiday_type?: HolidayType;
  active?: boolean;
  /** @format date */
  earning_period_start?: string;
  /** @format date */
  earning_period_end?: string;
  /** @format date */
  usage_period_start?: string;
  /** @format date */
  usage_period_end?: string;
  /** @format decimal */
  earned_holiday_hours?: number;
  /** @format decimal */
  used_holiday_hours?: number;
  /** @format decimal */
  converted_holiday_hours?: number;
  /** @format decimal */
  transferred_holiday_hours?: number;
  /** @format decimal */
  available_holiday_hours?: number;
  usable?: boolean;
  /** @format decimal */
  day_hours?: number;
  /** @format decimal */
  pending_hours?: number;
  /** @format decimal */
  unplanned_hours?: number;
  /** @format int32 */
  days_until_expiry?: number;
  flag?: string;
  /** @format decimal */
  settlement_hours?: number;
  can_transfer?: boolean;
  /** @format decimal */
  transfer_max_hours?: number;
  /** @format date */
  transfer_deadline?: string | null;
  transfer_unavailable_reason?: string | null;
  /** @format guid */
  pending_transfer_id?: string | null;
  /** @format decimal */
  pending_transfer_hours?: number;
}

export interface UpdateUserDTO {
  name?: string;
  email?: string;
  password?: string | null;
  role?: Role;
  schedule?: ScheduleDTO | null;
}

export interface LeavingResult {
  /** @format int32 */
  cancelled_holidays?: number;
  /** @format int32 */
  declined_requests?: number;
  /** @format int32 */
  declined_transfers?: number;
}

export interface SetEndDateDTO {
  end_date?: string | null;
}

export interface CreateUserDTO {
  name?: string;
  email?: string;
  password?: string;
  role?: Role;
  schedule?: ScheduleDTO;
}

export interface UserDetailsDTO {
  /** @format guid */
  id?: string;
  name?: string;
  email?: string;
  role?: Role;
  /** @format date */
  start_date?: string;
  /** @format date */
  end_date?: string | null;
  /** @format decimal */
  weekly_hours?: number;
  schedule?: ScheduleDTO | null;
  page?: UserViewPage;
}

export interface UserViewPage {
  name?: string;
  email?: string;
  accounts?: HolidayAccountView[];
  /** @format int32 */
  main_holiday_year?: number;
  /** @format date */
  main_holiday_window_start?: string;
  /** @format date */
  main_holiday_window_end?: string;
  /** @format int32 */
  main_holiday_length_days?: number;
  /** @format int32 */
  main_holiday_notice_months?: number;
  main_holiday_status?: string;
  /** @format date */
  end_date?: string | null;
}

export interface ProjectedBalanceView {
  /** @format date */
  date?: string;
  /** @format date */
  today?: string;
  /** @format decimal */
  day_hours?: number;
  /** @format decimal */
  law_hours?: number;
  /** @format decimal */
  agreed_hours?: number;
  /** @format decimal */
  debt_hours?: number;
  accounts?: ProjectedAccountView[];
}

export interface ProjectedAccountView {
  /** @format guid */
  id?: string | null;
  holiday_type?: HolidayType;
  /** @format date */
  earning_period_start?: string;
  /** @format date */
  earning_period_end?: string;
  /** @format date */
  usage_period_start?: string;
  /** @format date */
  usage_period_end?: string;
  /** @format decimal */
  available_now?: number;
  /** @format decimal */
  pending_hours?: number;
  /** @format decimal */
  future_accrual?: number;
  /** @format decimal */
  projected_hours?: number;
  state?: string;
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
  public baseUrl: string = "http://localhost:5232";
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
  }: FullRequestParams): Promise<T> => {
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

      const responseToParse = responseFormat ? response.clone() : response;
      const data = !responseFormat
        ? r
        : await responseToParse[responseFormat]()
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
      return data.data;
    });
  };
}

/**
 * @title Holidays booking API
 * @version 1.0.0
 * @baseUrl http://localhost:5232
 */
export class Api<
  SecurityDataType extends unknown,
> extends HttpClient<SecurityDataType> {
  calendar = {
    /**
     * No description
     *
     * @tags Calendar
     * @name GetMonth
     * @request GET:/calendar
     */
    get_month: (
      query?: {
        /** @format int32 */
        year?: number;
        /** @format int32 */
        month?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<CalendarMonthView, any>({
        path: `/calendar`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),
  };
  dayOff = {
    /**
     * No description
     *
     * @tags DayOff
     * @name GetDaysOff
     * @request GET:/get_days_off
     */
    get_days_off: (
      query?: {
        /** @format int32 */
        year?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<DayOff[], any>({
        path: `/get_days_off`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags DayOff
     * @name AddCompanyDaysOff
     * @request POST:/add_company_days_off
     */
    add_company_days_off: (
      data: CompanyDayOffDTO,
      params: RequestParams = {},
    ) =>
      this.request<DayOff, any>({
        path: `/add_company_days_off`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags DayOff
     * @name AddDanishHolidays
     * @request POST:/add_danish_holidays
     */
    add_danish_holidays: (
      query?: {
        /** @format int32 */
        year?: number;
      },
      params: RequestParams = {},
    ) =>
      this.request<DayOff[], any>({
        path: `/add_danish_holidays`,
        method: "POST",
        query: query,
        format: "json",
        ...params,
      }),
  };
  login = {
    /**
     * No description
     *
     * @tags Login
     * @name Login
     * @request POST:/login
     */
    login: (data: LoginUserDTO, params: RequestParams = {}) =>
      this.request<ClientUser, any>({
        path: `/login`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Login
     * @name Logout
     * @request POST:/logout
     */
    logout: (params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/logout`,
        method: "POST",
        ...params,
      }),
  };
  requests = {
    /**
     * No description
     *
     * @tags Request
     * @name Create
     * @request POST:/request/create
     */
    create: (data: RequestDTO, params: RequestParams = {}) =>
      this.request<HolidayRequest, any>({
        path: `/request/create`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name PreviewRequest
     * @request POST:/request/preview
     */
    previewRequest: (data: RequestDTO, params: RequestParams = {}) =>
      this.request<RequestPreview, any>({
        path: `/request/preview`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name GetOngoingRequests
     * @request GET:/request/ongoing
     */
    getOngoingRequests: (params: RequestParams = {}) =>
      this.request<OngoingHolidayRequest[], any>({
        path: `/request/ongoing`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name GetRequests
     * @request GET:/requests/getRequests
     */
    getRequests: (params: RequestParams = {}) =>
      this.request<HolidayRequestUser[], any>({
        path: `/requests/getRequests`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name DeclineRequest
     * @request POST:/requests/declineRequest/{id}
     */
    declineRequest: (id: string, params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/requests/declineRequest/${id}`,
        method: "POST",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name AcceptRequest
     * @request POST:/requests/acceptRequest/{id}
     */
    acceptRequest: (id: string, params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/requests/acceptRequest/${id}`,
        method: "POST",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name EditRequest
     * @request PUT:/request/{id}/edit
     */
    editRequest: (
      id: string,
      data: EditRequestDTO,
      params: RequestParams = {},
    ) =>
      this.request<HolidayRequest, any>({
        path: `/request/${id}/edit`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name WithdrawRequest
     * @request POST:/request/{id}/withdraw
     */
    withdrawRequest: (id: string, params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/request/${id}/withdraw`,
        method: "POST",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name GetApprovedRequests
     * @request GET:/request/approved
     */
    getApprovedRequests: (params: RequestParams = {}) =>
      this.request<OngoingHolidayRequest[], any>({
        path: `/request/approved`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name CancelApprovedRequest
     * @request POST:/request/{id}/cancel
     */
    cancelApprovedRequest: (
      id: string,
      data: CancelRequestDTO,
      params: RequestParams = {},
    ) =>
      this.request<HolidayCancellationRequest, any>({
        path: `/request/${id}/cancel`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name GetCancellationRequests
     * @request GET:/requests/getCancellationRequests
     */
    getCancellationRequests: (params: RequestParams = {}) =>
      this.request<CancellationRequestView[], any>({
        path: `/requests/getCancellationRequests`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name AcceptCancellation
     * @request POST:/requests/acceptCancellation/{id}
     */
    acceptCancellation: (id: string, params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/requests/acceptCancellation/${id}`,
        method: "POST",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name DeclineCancellation
     * @request POST:/requests/declineCancellation/{id}
     */
    declineCancellation: (id: string, params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/requests/declineCancellation/${id}`,
        method: "POST",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name GetAllApprovedRequests
     * @request GET:/requests/getApprovedRequests
     */
    getAllApprovedRequests: (params: RequestParams = {}) =>
      this.request<ApprovedHolidayView[], any>({
        path: `/requests/getApprovedRequests`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name EmployerCancel
     * @request POST:/requests/employerCancel/{id}
     */
    employerCancel: (
      id: string,
      data: EmployerCancelDTO,
      params: RequestParams = {},
    ) =>
      this.request<EmployerCancelResult, any>({
        path: `/requests/employerCancel/${id}`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name EmployerReschedule
     * @request POST:/requests/employerReschedule/{id}
     */
    employerReschedule: (
      id: string,
      data: EmployerRescheduleDTO,
      params: RequestParams = {},
    ) =>
      this.request<HolidayRequest, any>({
        path: `/requests/employerReschedule/${id}`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name GetChangedByEmployer
     * @request GET:/request/changedByEmployer
     */
    getChangedByEmployer: (params: RequestParams = {}) =>
      this.request<CancelledHolidayView[], any>({
        path: `/request/changedByEmployer`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name GetHistory
     * @request GET:/request/history
     */
    getHistory: (params: RequestParams = {}) =>
      this.request<HolidayHistoryView[], any>({
        path: `/request/history`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Request
     * @name GetUserHistory
     * @request GET:/requests/history/{userId}
     */
    getUserHistory: (userId: string, params: RequestParams = {}) =>
      this.request<HolidayHistoryView[], any>({
        path: `/requests/history/${userId}`,
        method: "GET",
        format: "json",
        ...params,
      }),
  };
  ruleSet = {
    /**
     * No description
     *
     * @tags RuleSet
     * @name GetParameters
     * @request GET:/get_parameters
     */
    get_parameters: (params: RequestParams = {}) =>
      this.request<RuleSetDTO, any>({
        path: `/get_parameters`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags RuleSet
     * @name GetPresets
     * @request GET:/get_presets
     */
    get_presets: (params: RequestParams = {}) =>
      this.request<RuleSetPresetDTO[], any>({
        path: `/get_presets`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags RuleSet
     * @name SetParameters
     * @request POST:/set_parameters
     */
    set_parameters: (data: RuleSetDTO, params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/set_parameters`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        ...params,
      }),
  };
  time = {
    /**
     * No description
     *
     * @tags Time
     * @name NextMonth
     * @request POST:/next_month
     */
    next_month: (params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/next_month`,
        method: "POST",
        ...params,
      }),
  };
  transfer = {
    /**
     * No description
     *
     * @tags Transfer
     * @name CreateTransfer
     * @request POST:/transfer/create
     */
    createTransfer: (data: TransferDTO, params: RequestParams = {}) =>
      this.request<HolidayTransferRequest, any>({
        path: `/transfer/create`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Transfer
     * @name WithdrawTransfer
     * @request POST:/transfer/{id}/withdraw
     */
    withdrawTransfer: (id: string, params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/transfer/${id}/withdraw`,
        method: "POST",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Transfer
     * @name GetMyTransfers
     * @request GET:/transfer/mine
     */
    getMyTransfers: (params: RequestParams = {}) =>
      this.request<TransferRequestView[], any>({
        path: `/transfer/mine`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Transfer
     * @name GetPendingTransfers
     * @request GET:/transfers/pending
     */
    getPendingTransfers: (params: RequestParams = {}) =>
      this.request<TransferRequestView[], any>({
        path: `/transfers/pending`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Transfer
     * @name AcceptTransfer
     * @request POST:/transfers/accept/{id}
     */
    acceptTransfer: (id: string, params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/transfers/accept/${id}`,
        method: "POST",
        ...params,
      }),

    /**
     * No description
     *
     * @tags Transfer
     * @name DeclineTransfer
     * @request POST:/transfers/decline/{id}
     */
    declineTransfer: (
      id: string,
      data: DeclineTransferDTO,
      params: RequestParams = {},
    ) =>
      this.request<Blob, any>({
        path: `/transfers/decline/${id}`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags Transfer
     * @name GetBalanceOverview
     * @request GET:/balances/overview
     */
    getBalanceOverview: (params: RequestParams = {}) =>
      this.request<EmployeeBalanceRow[], any>({
        path: `/balances/overview`,
        method: "GET",
        format: "json",
        ...params,
      }),
  };
  user = {
    /**
     * No description
     *
     * @tags User
     * @name GetUserSchedule
     * @request GET:/get_user_schedule/{id}
     */
    get_user_schedule: (id: string, params: RequestParams = {}) =>
      this.request<ScheduleDTO, any>({
        path: `/get_user_schedule/${id}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags User
     * @name UpdateUser
     * @request PUT:/update_user/{id}
     */
    update_user: (
      id: string,
      data: UpdateUserDTO,
      params: RequestParams = {},
    ) =>
      this.request<Blob, any>({
        path: `/update_user/${id}`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags User
     * @name SetEndDate
     * @request PUT:/set_end_date/{id}
     */
    set_end_date: (
      id: string,
      data: SetEndDateDTO,
      params: RequestParams = {},
    ) =>
      this.request<LeavingResult, any>({
        path: `/set_end_date/${id}`,
        method: "PUT",
        body: data,
        type: ContentType.Json,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags User
     * @name DeleteUser
     * @request DELETE:/delete_user/{id}
     */
    delete_user: (id: string, params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/delete_user/${id}`,
        method: "DELETE",
        ...params,
      }),

    /**
     * No description
     *
     * @tags User
     * @name Create
     * @request POST:/create
     */
    create: (data: CreateUserDTO, params: RequestParams = {}) =>
      this.request<Blob, any>({
        path: `/create`,
        method: "POST",
        body: data,
        type: ContentType.Json,
        ...params,
      }),

    /**
     * No description
     *
     * @tags User
     * @name GetAllUsers
     * @request GET:/get_all_users
     */
    get_all_users: (params: RequestParams = {}) =>
      this.request<ClientUser[], any>({
        path: `/get_all_users`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags User
     * @name GetUserDetails
     * @request GET:/user_details/{id}
     */
    get_user_details: (id: string, params: RequestParams = {}) =>
      this.request<UserDetailsDTO, any>({
        path: `/user_details/${id}`,
        method: "GET",
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags User
     * @name ProjectedBalance
     * @request GET:/projected_balance
     */
    projected_balance: (
      query?: {
        date?: string;
      },
      params: RequestParams = {},
    ) =>
      this.request<ProjectedBalanceView, any>({
        path: `/projected_balance`,
        method: "GET",
        query: query,
        format: "json",
        ...params,
      }),

    /**
     * No description
     *
     * @tags User
     * @name Me
     * @request GET:/me
     */
    me: (params: RequestParams = {}) =>
      this.request<UserViewPage, any>({
        path: `/me`,
        method: "GET",
        format: "json",
        ...params,
      }),
  };
}
