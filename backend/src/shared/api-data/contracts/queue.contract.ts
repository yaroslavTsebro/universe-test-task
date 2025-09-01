export abstract class IQueueService<T> {
  abstract addTask(task: T): Promise<void>;
}

export abstract class IJobProcessor<T> {
  abstract processTask(task: T): Promise<void>;
}