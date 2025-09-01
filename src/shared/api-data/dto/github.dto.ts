export class GithubRepositoryRequest {
  owner: string;
  repo: string;
}

export class GithubRepositoryResponse {
  owner: string;
  name: string;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  created_at: string;
}