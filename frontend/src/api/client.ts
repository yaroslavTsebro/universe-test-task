import { Api } from "./api";

export const api = new Api({
  baseUrl: "http://localhost:3000",
  securityWorker: (securityData) => {
    if (!securityData) return {};
    return {
      headers: {
        Authorization: `Bearer ${securityData}`,
      },
    };
  },
});

api.setSecurityData(localStorage.getItem("token"));