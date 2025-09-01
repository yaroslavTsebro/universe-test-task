export abstract class IExternalApiService<TRequest, TResponse> {
  abstract fetchData(request: TRequest): Promise<TResponse>;
}