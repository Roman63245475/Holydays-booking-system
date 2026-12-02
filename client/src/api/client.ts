import {CalendarClient, DayOffClient, LoginClient, RequestClient, RuleSetClient, TimeClient, TransferClient, UserClient} from "./Api";

// Keep the isolated E2E stack on its own API port so it can run beside local dev.
const apiPort = window.location.port === "3001" ? "5233" : "5232";
const baseUrl = `${window.location.protocol}//${window.location.hostname}:${apiPort}`;

// credentials: "include" sends the session cookie with every request
const http = {
  fetch: (url: RequestInfo, init?: RequestInit) => fetch(url, { ...init, credentials: "include" }),
};

export const loginApi = new LoginClient(baseUrl, http);
export const userApi = new UserClient(baseUrl, http);
export const timeApi = new TimeClient(baseUrl, http);
export const ruleSetApi = new RuleSetClient(baseUrl, http);
export const dayOffApi = new DayOffClient(baseUrl, http);
export const requestApi = new RequestClient(baseUrl, http);
export const calendarApi = new CalendarClient(baseUrl, http);
export const transferApi = new TransferClient(baseUrl, http);
